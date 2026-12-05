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
const COIN_PER_DONE = 1;
const COIN_PERFECT_DAY = 5;
const REWARD_REST_COST = 20;
const REWARD_SHIELD_COST = 30;
const SMART_MIN_SAMPLES = 4;
const SMART_MIN_SHIFT = 20;
const SMART_MAX_SHIFT = 180;
function smartState() {
  const s = state.smart = state.smart || {};
  if (typeof s.coins !== "number") s.coins = 0;
  if (typeof s.shields !== "number") s.shields = 0;
  if (!s.doneTimes || typeof s.doneTimes !== "object") s.doneTimes = {};
  if (!s.shieldDays || typeof s.shieldDays !== "object") s.shieldDays = {};
  if (!s.suggest || typeof s.suggest !== "object") s.suggest = {};
  if (typeof s.learnTimes !== "boolean") s.learnTimes = true;
  if (typeof s.coachDay !== "string") s.coachDay = "";
  if (typeof s.celebrateSound !== "boolean") s.celebrateSound = true;
  return s;
}
function coinsAdd(n, why) {
  const s = smartState();
  s.coins = Math.max(0, (s.coins || 0) + n);
  if (n > 0 && why) toast("+" + n + " 🪙 " + why, "success");
  renderCoins();
  return s.coins;
}
function renderCoins() {
  const el = document.getElementById("coinsVal");
  if (el) el.textContent = String(smartState().coins || 0);
  const sh = document.getElementById("shieldsVal");
  if (sh) sh.textContent = String(smartState().shields || 0);
}
function shieldDays() {
  return smartState().shieldDays;
}
function autoApplyShield() {
  const s = smartState();
  if (!s.shields) return;
  const today = todayStr();
  const y = /* @__PURE__ */ new Date();
  y.setDate(y.getDate() - 1);
  const yd = todayStr(y);
  const y2 = /* @__PURE__ */ new Date();
  y2.setDate(y2.getDate() - 2);
  const yd2 = todayStr(y2);
  const done = new Set(state.history.map((h) => h.date));
  if (s.shieldDays[yd] || (state.restDays || {})[yd]) return;
  if (done.has(yd)) return;
  if (!done.has(yd2)) return;
  s.shieldDays[yd] = true;
  s.shields -= 1;
  save();
  toast("استخدمنا درع سلسلة عشان اليوم اللي فات 🛡️", "info");
}
function openRewardsModal() {
  renderRewards();
  bindRewardButtons();
  openModal("rewardsModal");
}
function renderRewards() {
  const s = smartState();
  ["rewardsBody", "rewardsBodyModal"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = rewardsHtml(s);
  });
}
function rewardsHtml(s) {
  return `
    <div class="reward-balance">🪙 <b>${s.coins}</b> عملة · 🛡️ <b>${s.shields}</b> درع</div>
    <div class="reward-card">
      <div class="rw-ico">🌙</div>
      <div class="rw-main">
        <div class="rw-title">يوم راحة إضافي</div>
        <div class="rw-sub">يفتح يوم راحة زيادة الشهر ده والسلسلة متتكسرش</div>
      </div>
      <button class="btn sm primary" data-buy="rest" ${s.coins < REWARD_REST_COST ? "disabled" : ""}>${REWARD_REST_COST} 🪙</button>
    </div>
    <div class="reward-card">
      <div class="rw-ico">🛡️</div>
      <div class="rw-main">
        <div class="rw-title">درع السلسلة</div>
        <div class="rw-sub">لو غِبت يوم، الدرع بيحمي سلسلتك مرة واحدة</div>
      </div>
      <button class="btn sm primary" data-buy="shield" ${s.coins < REWARD_SHIELD_COST ? "disabled" : ""}>${REWARD_SHIELD_COST} 🪙</button>
    </div>
    <div class="set-desc">بتكسب ${COIN_PER_DONE} عملة على كل عادة تخلصها، و${COIN_PERFECT_DAY} عملات لما تخلص كل عادات اليوم.</div>`;
}
function bindRewardButtons() {
  document.querySelectorAll("[data-buy]").forEach((b) => {
    if (b.dataset.bound) return;
    b.dataset.bound = "1";
    b.addEventListener("click", () => buyReward(b.dataset.buy));
  });
}
function buyReward(kind) {
  const s = smartState();
  if (kind === "rest") {
    if (s.coins < REWARD_REST_COST) {
      toast("محتاج " + REWARD_REST_COST + " عملة", "error");
      return;
    }
    s.coins -= REWARD_REST_COST;
    if (typeof extraRestCredit === "function") extraRestCredit(1);
    if (typeof isRestDay === "function" && !isRestDay(todayStr()) && typeof toggleRestDay === "function") {
      toggleRestDay(todayStr());
      toast("اتفتح يوم راحة للنهاردة 🌙", "success");
    } else {
      toast("اتضاف يوم راحة زيادة ✓", "success");
    }
  } else if (kind === "shield") {
    if (s.coins < REWARD_SHIELD_COST) {
      toast("محتاج " + REWARD_SHIELD_COST + " عملة", "error");
      return;
    }
    s.coins -= REWARD_SHIELD_COST;
    s.shields += 1;
    toast("معاك درع سلسلة جديد 🛡️", "success");
  }
  save();
  renderRewards();
  bindRewardButtons();
  renderCoins();
  renderAll();
}
const DAY_FULL = ["الأحد", "الاتنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
function coachData() {
  const today = todayStr();
  const active = state.reminders.filter((r) => r.enabled !== false);
  const doneToday = active.filter((r) => r.done && r.done[today]).length;
  const hist = state.history || [];
  const byDay = {};
  hist.forEach((h) => {
    if (h.date) byDay[h.date] = (byDay[h.date] || 0) + 1;
  });
  const dow = [0, 0, 0, 0, 0, 0, 0];
  const dowCount = [0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < 28; i++) {
    const d = /* @__PURE__ */ new Date();
    d.setDate(d.getDate() - i);
    const ds = todayStr(d);
    dowCount[d.getDay()] += 1;
    if (byDay[ds]) dow[d.getDay()] += 1;
  }
  let best = -1, bestRate = -1, worst = -1, worstRate = 2;
  for (let i = 0; i < 7; i++) {
    if (!dowCount[i]) continue;
    const rate = dow[i] / dowCount[i];
    if (rate > bestRate) {
      bestRate = rate;
      best = i;
    }
    if (rate < worstRate) {
      worstRate = rate;
      worst = i;
    }
  }
  const miss = {};
  const total = {};
  hist.forEach((h) => {
    const m = /^r_(.+)_\d{4}-\d{2}-\d{2}$/.exec(h.key || "");
    if (m) total[m[1]] = (total[m[1]] || 0) + 1;
  });
  active.forEach((r) => {
    const days = Object.keys(r.done || {}).length;
    miss[r.id] = { title: r.title || catOf(r.categoryId).name, done: days };
  });
  let weakest = null;
  active.forEach((r) => {
    const done = miss[r.id] && miss[r.id].done || 0;
    if (!weakest || done < weakest.done) weakest = { id: r.id, title: miss[r.id] ? miss[r.id].title : "", done };
  });
  const hours = [0, 0, 0, 0];
  hist.forEach((h) => {
    if (!h.at) return;
    const hr = new Date(h.at).getHours();
    hours[Math.min(3, Math.floor(hr / 6))] += 1;
  });
  let bestHour = -1, bestHourN = 0;
  hours.forEach((n, i) => {
    if (n > bestHourN) {
      bestHourN = n;
      bestHour = i * 6;
    }
  });
  const name = (state.settings.displayName || "").trim();
  return {
    active: active.length,
    doneToday,
    streak: state.stats.currentStreak || 0,
    points: state.stats.totalPoints || 0,
    coins: smartState().coins || 0,
    bestDay: best,
    worstDay: worst,
    worstRate,
    weakest,
    bestHour: bestHourN ? bestHour : -1,
    todayDow: (/* @__PURE__ */ new Date()).getDay(),
    name
  };
}
function coachMessage() {
  const d = coachData();
  const hi = d.name ? "يا " + d.name : "يا بطل";
  const lines = [];
  let title = "💡 نصيحة النهاردة";
  if (!d.active) {
    title = "🚀 نبدأ منين؟";
    lines.push("مفيش تنبيهات لسه. أضف عادة واحدة صغيرة على الأقل، وأنا هبدأ أتابعك وأقولك إيه اللي محتاج تركيز.");
    return { title, lines };
  }
  if (d.doneToday === 0) {
    if (d.streak === 0) lines.push("لسه مفيش سلسلة النهاردة. ابدأ بأسهل عادة عندك، وأول ما تخلصها السلسلة هتولّع 🔥");
    else lines.push("سلسلتك " + d.streak + " يوم، محتاجة خطوة واحدة النهاردة عشان تكمّل.");
  } else if (d.doneToday >= d.active) {
    lines.push("خلصت كل عادات النهاردة 👏 خُد لحظة فخر، وبكرة نبدأ من جديد.");
  } else {
    lines.push("خلصت " + d.doneToday + " من " + d.active + ". فاضل " + (d.active - d.doneToday) + "، وأقربهم ممكن تخلصه دلوقتي.");
  }
  if (d.weakest && d.weakest.title) {
    const pct = d.active ? Math.round(d.weakest.done / Math.max(1, d.active) * 100) : 0;
    lines.push("أضعف عادة عندك دلوقتي: «" + d.weakest.title + "». جرّب تخليها أول حاجة في يومك.");
  }
  if (d.todayDow === d.worstDay && d.worstDay >= 0) {
    lines.push("النهاردة " + DAY_FULL[d.todayDow] + "، وهو أضعف يوم في أسبوعك. خلّي الخطة خفيفة: عادة واحدة وبس.");
  } else if (d.todayDow === d.bestDay && d.bestDay >= 0) {
    lines.push("النهاردة " + DAY_FULL[d.todayDow] + "، وهو أقوى يوم عندك. استغل الطاقة دي في أصعب عادة.");
  }
  if (d.bestHour >= 0) {
    const part = d.bestHour < 6 ? "الفجر" : d.bestHour < 12 ? "الصبح" : d.bestHour < 18 ? "بعد الضهر" : "بالليل";
    lines.push("أكتر وقت بتخلص فيه عاداتك هو " + part + ". حافظ على الميعاد ده.");
  }
  if (d.coins >= REWARD_REST_COST) lines.push("معاك " + d.coins + " عملة 🪙، تقدر تشتري بيهم يوم راحة أو درع للسلسلة.");
  return { title: title + " · " + hi, lines: lines.slice(0, 4) };
}
function renderCoach() {
  const box = document.getElementById("coachCard");
  if (!box) return;
  const msg = coachMessage();
  const d = coachData();
  const pct = d.active ? Math.round(d.doneToday / d.active * 100) : 0;
  box.innerHTML = `
    <div class="coach-head">
      <div class="coach-title">${esc(msg.title)}</div>
      <div class="coach-ring" title="إنجاز النهاردة">${pct}%</div>
    </div>
    <ul class="coach-lines">${msg.lines.map((l) => "<li>" + esc(l) + "</li>").join("")}</ul>
    <div class="coach-foot">
      <button class="btn sm" id="coachRewardsBtn">🎁 مكافآتي (${smartState().coins} 🪙)</button>
      <button class="btn sm ghost" id="coachRefreshBtn">اقتراح تاني</button>
    </div>`;
  const rb = document.getElementById("coachRewardsBtn");
  if (rb) rb.addEventListener("click", openRewardsModal);
  const rf = document.getElementById("coachRefreshBtn");
  if (rf) rf.addEventListener("click", () => {
    box.classList.add("fade");
    setTimeout(() => {
      renderCoach();
      box.classList.remove("fade");
    }, 160);
  });
}
function timeToMin(t) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(t || "");
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}
function minToTime(m) {
  const h = Math.floor(m / 60) % 24;
  const mm = m % 60;
  return String(h).padStart(2, "0") + ":" + String(mm).padStart(2, "0");
}
function recordDoneTime(r) {
  const s = smartState();
  const now = /* @__PURE__ */ new Date();
  const mins = now.getHours() * 60 + now.getMinutes();
  const arr = (s.doneTimes[r.id] || []).filter((x) => x && x.d !== todayStr());
  arr.push({ d: todayStr(), at: mins });
  s.doneTimes[r.id] = arr.slice(-14);
}
function smartTimeSuggestion(r) {
  const s = smartState();
  const arr = (s.doneTimes[r.id] || []).slice(-6);
  if (arr.length < SMART_MIN_SAMPLES) return null;
  const vals = arr.map((x) => x.at).sort((a, b) => a - b);
  const median = vals[Math.floor(vals.length / 2)];
  const sched = timeToMin(r.time);
  if (sched === null) return null;
  const diff = median - sched;
  if (Math.abs(diff) < SMART_MIN_SHIFT || Math.abs(diff) > SMART_MAX_SHIFT) return null;
  return { time: minToTime(median), diff };
}
function learnReminderTimes(interactive) {
  const s = smartState();
  if (!s.learnTimes) return;
  let changed = 0;
  state.reminders.forEach((r) => {
    if (r.enabled === false || r.repeat === "once") return;
    const sug = smartTimeSuggestion(r);
    if (!sug) return;
    const old = r.time;
    r.time = sug.time;
    s.suggest[r.id] = { from: old, to: sug.time, at: Date.now() };
    changed += 1;
    if (interactive) toast("ظبطنا ميعاد «" + (r.title || catOf(r.categoryId).name) + "» على " + fmtTime12(sug.time) + " زي ما بتخلصه عادةً", "info");
  });
  if (changed) {
    save();
    renderAll();
    scheduleTriggers();
    if (typeof nativeSyncSoon === "function") nativeSyncSoon();
  }
}
function celebrate(big) {
  const s = smartState();
  try {
    if (s.celebrateSound) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        const ctx = new AC();
        const notes = big ? [523.25, 659.25, 783.99, 1046.5] : [659.25, 880];
        notes.forEach((f, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = "sine";
          o.frequency.value = f;
          const t0 = ctx.currentTime + i * 0.09;
          g.gain.setValueAtTime(1e-4, t0);
          g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.02);
          g.gain.exponentialRampToValueAtTime(1e-4, t0 + 0.42);
          o.connect(g);
          g.connect(ctx.destination);
          o.start(t0);
          o.stop(t0 + 0.45);
        });
        setTimeout(() => {
          try {
            ctx.close();
          } catch (e) {
          }
        }, 1400);
      }
    }
  } catch (e) {
  }
  try {
    if (navigator.vibrate) navigator.vibrate(big ? [18, 40, 18, 40, 24] : 18);
  } catch (e) {
  }
  confetti(big ? 130 : 60);
}
function confetti(count) {
  try {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  } catch (e) {
  }
  const cv = document.createElement("canvas");
  cv.className = "confetti-canvas";
  cv.width = window.innerWidth;
  cv.height = window.innerHeight;
  document.body.appendChild(cv);
  const ctx = cv.getContext("2d");
  const colors = ["#10b981", "#059669", "#f59e0b", "#6366f1", "#ef4444", "#0ea5e9"];
  const parts = [];
  for (let i = 0; i < count; i++) {
    parts.push({
      x: cv.width * (0.15 + Math.random() * 0.7),
      y: -20 - Math.random() * 120,
      vx: (Math.random() - 0.5) * 2.6,
      vy: 2 + Math.random() * 3.4,
      r: 3 + Math.random() * 4,
      a: Math.random() * Math.PI,
      va: (Math.random() - 0.5) * 0.22,
      c: colors[Math.floor(Math.random() * colors.length)]
    });
  }
  let frames = 0;
  const maxFrames = 110;
  function tick() {
    frames += 1;
    ctx.clearRect(0, 0, cv.width, cv.height);
    parts.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.035;
      p.a += p.va;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.a);
      ctx.fillStyle = p.c;
      ctx.globalAlpha = Math.max(0, 1 - frames / maxFrames);
      ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
      ctx.restore();
    });
    if (frames < maxFrames) requestAnimationFrame(tick);
    else cv.remove();
  }
  requestAnimationFrame(tick);
}
function sendNudge(fid, name) {
  return __async(this, null, function* () {
    if (!fb.ready || !fb.user) {
      toast("سجّل دخولك الأول", "error");
      return;
    }
    try {
      const ref = fb.db.collection("friendships").doc(fid);
      const snap = yield ref.get();
      const d = snap.data() || {};
      const list = (d.nudges || []).slice(-19);
      list.push({
        id: "nd_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
        from: fb.user.uid,
        fromName: state.settings.displayName || fb.user.displayName || "صاحبك",
        at: Date.now(),
        seenBy: []
      });
      yield ref.update({ nudges: list });
      toast("وصلت تشجيعتك لـ " + (name || "صاحبك") + " 💪", "success");
      celebrate(false);
    } catch (e) {
      toast("تعذّر إرسال التشجيع — جرّب تاني", "error");
    }
  });
}
function refreshNudges() {
  return __async(this, null, function* () {
    if (!fb.ready || !fb.user) return;
    try {
      const docs = yield loadFriendDocs();
      for (const doc of docs) {
        const nudges = (doc.data.nudges || []).filter((n) => n.from !== fb.user.uid && !(n.seenBy || []).includes(fb.user.uid));
        if (!nudges.length) continue;
        const last = nudges[nudges.length - 1];
        toast("💪 " + (last.fromName || "صاحبك") + " بيشجعك تكمّل عاداتك", "success");
        const all = (doc.data.nudges || []).map((n) => Object.assign({}, n, { seenBy: Array.from(new Set((n.seenBy || []).concat(fb.user.uid))) }));
        try {
          yield fb.db.collection("friendships").doc(doc.id).update({ nudges: all });
        } catch (e) {
        }
      }
    } catch (e) {
    }
  });
}
function renderNudgeBox() {
  return __async(this, null, function* () {
    const box = document.getElementById("nudgeBox");
    if (!box) return;
    if (!fb.ready || !fb.user) {
      box.innerHTML = `<div class="empty"><span class="big">💪</span>سجّل دخولك عشان تشجع أصحابك</div>`;
      return;
    }
    const docs = yield loadFriendDocs();
    if (!docs.length) {
      box.innerHTML = `<div class="empty"><span class="big">💪</span>ضيف صديق الأول من فوق</div>`;
      return;
    }
    const names = yield Promise.all(docs.map((doc) => __async(this, null, function* () {
      let nm = "";
      try {
        const u = yield fb.db.collection("users").doc(doc.otherUid).get();
        const ud = u.data() || {};
        nm = ud.displayName || ud.name || "";
      } catch (e) {
      }
      return { fid: doc.id, uid: doc.otherUid, name: nm || "صديقك" };
    })));
    box.innerHTML = names.map((f) => `
    <div class="item">
      <span class="cat-ico" style="background:var(--soft)">🙂</span>
      <div class="item-main"><div class="item-title">${esc(f.name)}</div><div class="item-sub">ابعتله تشجيع سريع</div></div>
      <button class="btn sm primary" data-nudge="${f.fid}" data-name="${esc(f.name)}">شجعني 💪</button>
    </div>`).join("");
    box.querySelectorAll("[data-nudge]").forEach((b) => b.addEventListener("click", () => sendNudge(b.dataset.nudge, b.dataset.name)));
  });
}
function renderSmart() {
  renderCoins();
  renderCoach();
  if (document.getElementById("rewardsBody")) {
    renderRewards();
    bindRewardButtons();
  }
}
document.addEventListener("DOMContentLoaded", () => {
  const s = document.getElementById("smartTimesSwitch");
  if (s) s.addEventListener("click", () => {
    const st = smartState();
    st.learnTimes = !st.learnTimes;
    s.classList.toggle("on", st.learnTimes);
    save();
    toast(st.learnTimes ? "التطبيق هيظبط مواعيد التنبيهات على وقتك الفعلي" : "المواعيد هتفضل زي ما ظبطتها", "info");
  });
  const cs = document.getElementById("celebrateSwitch");
  if (cs) cs.addEventListener("click", () => {
    const st = smartState();
    st.celebrateSound = !st.celebrateSound;
    cs.classList.toggle("on", st.celebrateSound);
    save();
  });
  setTimeout(() => {
    renderSmart();
  }, 400);
});
