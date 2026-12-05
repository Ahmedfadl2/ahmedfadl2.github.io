var __async = (__this, __arguments, generator) => {
  return new Promise((resolve, reject) => {
    var fulfilled = (value) => {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    };
    var rejected = (value) => {
      try {
        step(generator.throw(value));
      } catch (e) {
        reject(e);
      }
    };
    var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
    step((generator = generator.apply(__this, __arguments)).next());
  });
};
let friendChallengeTarget = null;
function fcId() {
  return "fc_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}
function fcDays(ch) {
  const start = /* @__PURE__ */ new Date((ch.start || todayStr()) + "T00:00:00");
  const out = [];
  for (let i = 0; i < (ch.days || 7); i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    out.push(todayStr(d));
  }
  return out;
}
function fcProgress(ch, uid) {
  const logs = ch.logs && ch.logs[uid] || {};
  const days = fcDays(ch);
  const done = days.filter((d) => logs[d]).length;
  const passed = days.filter((d) => d <= todayStr()).length;
  return { done, total: days.length, passed, pct: Math.round(done / Math.max(1, days.length) * 100) };
}
function fcLeader(ch, otherUid) {
  const me = fcProgress(ch, fb.user.uid);
  const them = fcProgress(ch, otherUid);
  if (me.done === them.done) return { text: "متساويين 🤝", cls: "" };
  if (me.done > them.done) return { text: "إنت متقدّم 🔥", cls: "up" };
  return { text: "صاحبك متقدّم", cls: "down" };
}
function loadFriendDocs() {
  return __async(this, null, function* () {
    if (!fb.ready || !fb.user) return [];
    try {
      const snap = yield fb.db.collection("friendships").where("users", "array-contains", fb.user.uid).get();
      const out = [];
      snap.docs.forEach((doc) => {
        const d = doc.data() || {};
        if (d.status !== "accepted") return;
        const other = (d.users || []).find((u) => u !== fb.user.uid) || "";
        out.push({ id: doc.id, data: d, otherUid: other });
      });
      return out;
    } catch (e) {
      return [];
    }
  });
}
function createFriendChallenge(fid, habit, days, friendName) {
  return __async(this, null, function* () {
    const text = String(habit || "").trim().slice(0, 40);
    if (!text) {
      toast("اختار العادة اللي هتتحدى فيها", "error");
      return false;
    }
    if (!fb.ready || !fb.user) {
      toast("سجّل دخولك الأول", "error");
      return false;
    }
    try {
      const ref = fb.db.collection("friendships").doc(fid);
      const snap = yield ref.get();
      const d = snap.data() || {};
      const list = (d.challenges || []).filter((c) => !(c.start && fcDays(c).slice(-1)[0] < todayStr())).slice(-9);
      const ch = {
        id: fcId(),
        by: fb.user.uid,
        byName: state.settings.displayName || fb.user.displayName || "صديقك",
        habit: text,
        days: Number(days) || 7,
        start: todayStr(),
        logs: { [fb.user.uid]: { [todayStr()]: 1 } },
        at: Date.now()
      };
      list.push(ch);
      yield ref.update({ challenges: list });
      closeModal("friendChallengeModal");
      toast("التحدي بدأ مع " + (friendName || "صديقك") + " ✓", "success");
      renderFriendChallenges();
      return true;
    } catch (e) {
      toast("تعذّر إنشاء التحدي — جرّب تاني", "error");
      return false;
    }
  });
}
function toggleMyChallengeDay(fid, chId) {
  return __async(this, null, function* () {
    if (!fb.ready || !fb.user) {
      toast("سجّل دخولك الأول", "error");
      return;
    }
    try {
      const ref = fb.db.collection("friendships").doc(fid);
      const snap = yield ref.get();
      const d = snap.data() || {};
      const list = (d.challenges || []).map((c) => {
        if (c.id !== chId) return c;
        const logs = Object.assign({}, c.logs || {});
        const mine = Object.assign({}, logs[fb.user.uid] || {});
        const t = todayStr();
        if (mine[t]) delete mine[t];
        else mine[t] = 1;
        logs[fb.user.uid] = mine;
        return Object.assign({}, c, { logs });
      });
      yield ref.update({ challenges: list });
      renderFriendChallenges();
    } catch (e) {
      toast("تعذّر تسجيل اليوم", "error");
    }
  });
}
function openFriendChallengeModal(fid, name) {
  friendChallengeTarget = { id: fid, name: name || "" };
  const t = document.getElementById("fcTo");
  if (t) t.textContent = "تحدي مع " + (name || "صديقك");
  const sel = document.getElementById("fcHabit");
  if (sel) {
    const titles = Array.from(new Set(state.reminders.map((r) => r.title || catOf(r.categoryId).name)));
    sel.innerHTML = titles.length ? titles.map((x) => `<option value="${esc(x)}">${esc(x)}</option>`).join("") : '<option value="">اكتب اسم العادة تحت</option>';
  }
  const free = document.getElementById("fcHabitText");
  if (free) free.value = "";
  const days = document.getElementById("fcDays");
  if (days) days.value = "7";
  openModal("friendChallengeModal");
}
function renderFriendChallenges() {
  return __async(this, null, function* () {
    const box = document.getElementById("friendChallengesBox");
    if (!box) return;
    if (!fb.ready || !fb.user) {
      box.innerHTML = `<div class="empty"><span class="big">🤝</span>${fb.ready ? "سجّل دخولك لتتحدى صديق" : "اربط Firebase من الإعدادات"}</div>`;
      return;
    }
    const docs = yield loadFriendDocs();
    const nameMap = {};
    try {
      const lf = yield loadFriends();
      (lf.friends || []).forEach((f) => {
        nameMap[f.friendshipId] = f.displayName;
      });
    } catch (e) {
    }
    const cards = [];
    docs.forEach((doc) => {
      (doc.data.challenges || []).forEach((ch) => {
        const days = fcDays(ch);
        if (!days.length || days[days.length - 1] < todayStr()) return;
        const mine = fcProgress(ch, fb.user.uid);
        const theirs = fcProgress(ch, doc.otherUid);
        const lead = fcLeader(ch, doc.otherUid);
        const loggedToday = !!(ch.logs && ch.logs[fb.user.uid] && ch.logs[fb.user.uid][todayStr()]);
        const friendName = nameMap[doc.id] || "صديقك";
        cards.push(`
        <div class="fc-card">
          <div class="fc-head">
            <div class="fc-habit">${esc(ch.habit)}</div>
            <div class="fc-badge">${ch.days} يوم</div>
          </div>
          <div class="fc-vs">
            <div class="fc-side">
              <div class="fc-row"><span>إنت</span><b>${mine.done}/${mine.total}</b></div>
              <div class="fc-bar"><i style="width:${mine.pct}%"></i></div>
            </div>
            <div class="fc-side">
              <div class="fc-row"><span>${esc(friendName)}</span><b>${theirs.done}/${theirs.total}</b></div>
              <div class="fc-bar them"><i style="width:${theirs.pct}%"></i></div>
            </div>
          </div>
          <div class="fc-foot">
            <span class="fc-lead ${lead.cls}">${esc(lead.text)}</span>
            <div class="fc-actions">
              <button class="btn sm ${loggedToday ? "ghost" : "primary"}" data-fclog="${doc.id}|${ch.id}">${loggedToday ? "إلغاء النهاردة" : "سجّل النهاردة"}</button>
              <button class="btn sm ghost" data-fccheer="${doc.id}" data-name="${esc(friendName)}">💌</button>
            </div>
          </div>
        </div>`);
      });
    });
    if (!cards.length) {
      const hasFriends = docs.length > 0;
      box.innerHTML = `<div class="empty"><span class="big">🤝</span>لسه مفيش تحديات مع الأصدقاء<br>
      <span style="font-size:11px">اختار عادة ومدة، وصاحبك يشوف مين أكتر التزامًا</span><br>
      ${hasFriends ? `<button class="btn sm primary" style="margin-top:10px" data-fcnew="${docs[0].id}" data-name="${esc(nameMap[docs[0].id] || "صديقك")}">ابدأ تحدي</button>` : `<button class="btn sm" style="margin-top:10px" data-fcaddfriend>ضيف صديق الأول</button>`}
    </div>`;
    } else {
      box.innerHTML = cards.join("");
    }
  });
}
