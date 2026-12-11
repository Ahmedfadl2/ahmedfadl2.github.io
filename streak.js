/* ==========================================================
   إنذار السلسلة + منقذ السلسلة
   السلسلة بتتحسب لكل عادة من history، والدرع بيحمي اليوم.
   ========================================================== */

const STREAK_RISK_DEFAULTS = { enabled: true, time: "20:30", minStreak: 2 };

function streakRiskSetting() {
  const s = state.settings.streakRisk = Object.assign({}, STREAK_RISK_DEFAULTS, state.settings.streakRisk || {});
  if (!/^\d{1,2}:\d{2}$/.test(s.time || "")) s.time = STREAK_RISK_DEFAULTS.time;
  const n = Number(s.minStreak);
  s.minStreak = Number.isFinite(n) && n >= 2 ? Math.min(30, Math.round(n)) : 2;
  return s;
}

/* العادات المستحقة النهاردة اللي سلسلتها هتتكسر لو اليوم خلص */
function streakRiskList(ds) {
  const day = ds || todayStr();
  const cfg = streakRiskSetting();
  if (!cfg.enabled) return [];
  const shielded = (state.smart && state.smart.shieldDays) || {};
  if (shielded[day] || (state.restDays || {})[day]) return [];
  const out = [];
  (state.reminders || []).forEach((r) => {
    if (r.enabled === false) return;
    if (typeof habitDueOn === "function" && !habitDueOn(r, day)) return;
    if (r.done && r.done[day]) return;
    const set = typeof habitSet === "function" ? habitSet(r.id) : null;
    if (!set || !set.size) return;
    const cur = typeof achCurrentRun === "function" ? achCurrentRun(set) : 0;
    if (cur >= cfg.minStreak) {
      const cat = catOf(r.categoryId);
      out.push({ id: r.id, title: r.title || cat.name, icon: cat.icon, cur });
    }
  });
  out.sort((a, b) => b.cur - a.cur);
  return out;
}

function streakRiskBody(list) {
  const top = list.slice(0, 2).map((x) => `${x.title} (${x.cur} يوم)`).join(" و");
  const more = list.length > 2 ? ` و${list.length - 2} غيرها` : "";
  return `${top}${more} على وشك تكسر — فاضل وقت تخلّصها`;
}

/* إشعار مجدول لليوم الحالي بس: بكرة بيتحسب لما التطبيق يفتح أو أي عادة تتعلم */
function streakRiskOccurrences(horizon) {
  const cfg = streakRiskSetting();
  const out = [];
  if (!cfg.enabled) return out;
  const list = streakRiskList(todayStr());
  if (!list.length) return out;
  const [h, m] = (cfg.time || "20:30").split(":").map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  if (d.getTime() <= Date.now() + 2000) return out;
  out.push({
    when: d.getTime(),
    title: "🔥 سلسلتك في خطر",
    body: streakRiskBody(list),
    channel: typeof generalChannelId === "function" ? generalChannelId() : "habits",
    risk: true
  });
  return out;
}

/* مسار الويب: نفس المنطق لكن أثناء فتح التطبيق */
function checkStreakRiskWeb(nowMin, today) {
  const cfg = streakRiskSetting();
  if (!cfg.enabled) return false;
  const [h, m] = (cfg.time || "20:30").split(":").map(Number);
  if (nowMin < h * 60 + m) return false;
  const key = "risk_" + today;
  if (state.fired[key]) return false;
  const list = streakRiskList(today);
  if (!list.length) return false;
  state.fired[key] = Date.now();
  state.stats.lastFiredNoAch = today;
  if (typeof notify === "function") notify("🔥 سلسلتك في خطر", streakRiskBody(list), key);
  save();
  return true;
}

/* منقذ السلسلة: درع يحمي النهاردة */
function useStreakShield() {
  const s = smartState();
  const today = todayStr();
  if (s.shieldDays[today]) {
    toast("النهاردة محمي بالدرع بالفعل 🛡️", "info");
    return false;
  }
  if (!s.shields) {
    toast("مفيش درع عندك — تقدر تشتريه بـ30 عملة من «مكافآتي»", "error");
    return false;
  }
  s.shieldDays[today] = true;
  s.shields -= 1;
  save();
  recomputeStats();
  if (isNative()) nativeSync(false);
  toast("اتفعّل درع السلسلة النهاردة 🛡️", "success");
  if (typeof renderAll === "function") renderAll();
  return true;
}

function streakRiskCardHtml() {
  const cfg = streakRiskSetting();
  if (!cfg.enabled) return "";
  const list = streakRiskList();
  if (!list.length) return "";
  const shields = (typeof smartState === "function") ? (smartState().shields || 0) : 0;
  const first = list[0];
  const more = list.length > 1 ? `<span class="rk-more">و${list.length - 1} عادة كمان</span>` : "";
  return `
    <div class="risk-card glass" id="streakRiskCard">
      <div class="rk-top">
        <span class="rk-badge">🔥 سلسلة في خطر</span>
        <span class="rk-time">${list.length > 1 ? list.length + " عادات" : "عادة واحدة"}</span>
      </div>
      <div class="rk-title">${esc(first.title)} · ${first.cur} يوم</div>
      <div class="rk-sub">لو اليوم خلص من غيرها السلسلة هتبدأ من أول وجديد ${more}</div>
      <div class="rk-actions">
        <button class="btn primary sm" data-risk-check="${esc(first.id)}">خلّصها دلوقتي</button>
        <button class="btn ghost sm" data-risk-shield="1" ${shields ? "" : "disabled"}>🛡️ درع (${shields})</button>
      </div>
    </div>`;
}

function bindStreakRisk(box) {
  if (!box) return;
  const card = box.querySelector("#streakRiskCard");
  if (!card) return;
  const done = card.querySelector("[data-risk-check]");
  if (done) done.addEventListener("click", () => {
    toggleReminderDone(done.dataset.riskCheck);
  });
  const sh = card.querySelector("[data-risk-shield]");
  if (sh) sh.addEventListener("click", () => useStreakShield());
}
