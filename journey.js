/* ==========================================================
   الرحلة: المستويات + الإنجازات + XP
   كل الحساب من history و stats، من غير أي حقل مكرر.
   ========================================================== */

/* ---------- تعريف الإنجازات ----------
   cur(m) بترجع الرقم الحالي للتقدم، وneed هو الهدف.
   الـ id لازم يفضل ثابت: الإنجاز المفتوح بيتسجل باسمه. */
const ACHIEVEMENTS = [
  { id: "first_step",   icon: "🌱", name: "البداية",        desc: "أول إنجاز ليك",              need: 1,    xp: 20,  cur: (m) => m.count },
  { id: "streak_3",     icon: "🔥", name: "٣ أيام",          desc: "٣ أيام متواصلة",             need: 3,    xp: 20,  cur: (m) => m.longest },
  { id: "streak_7",     icon: "💪", name: "أسبوع",          desc: "٧ أيام متواصلة",             need: 7,    xp: 40,  cur: (m) => m.longest },
  { id: "streak_14",    icon: "⏳", name: "أسبوعين",         desc: "١٤ يوم متواصل",              need: 14,   xp: 60,  cur: (m) => m.longest },
  { id: "streak_30",    icon: "⭐", name: "شهر",            desc: "٣٠ يوم متواصل",              need: 30,   xp: 80,  cur: (m) => m.longest },
  { id: "streak_50",    icon: "🏅", name: "نصف قرن",        desc: "٥٠ يوم متواصل",              need: 50,   xp: 100, cur: (m) => m.longest },
  { id: "streak_100",   icon: "💎", name: "١٠٠ يوم",        desc: "١٠٠ يوم متواصلين",           need: 100,  xp: 150, cur: (m) => m.longest },

  { id: "points_100",   icon: "🎯", name: "١٠٠ نقطة",       desc: "جمعت ١٠٠ نقطة",              need: 100,  xp: 20,  cur: (m) => m.points },
  { id: "points_500",   icon: "👑", name: "٥٠٠ نقطة",       desc: "جمعت ٥٠٠ نقطة",              need: 500,  xp: 50,  cur: (m) => m.points },
  { id: "points_1000",  icon: "🏆", name: "ألف نقطة",       desc: "جمعت ١٠٠٠ نقطة",             need: 1000, xp: 100, cur: (m) => m.points },

  { id: "challenge_1",  icon: "🎖️", name: "بطل",            desc: "أول تحدي كامل",              need: 1,    xp: 30,  cur: (m) => m.challenges },
  { id: "challenge_5",  icon: "🥇", name: "محترف",          desc: "٥ تحديات كاملة",             need: 5,    xp: 80,  cur: (m) => m.challenges },

  { id: "fajr_7",       icon: "🌅", name: "فجر",            desc: "٧ صلوات فجر",                need: 7,    xp: 40,  cur: (m) => m.cat("fajr") },
  { id: "quran_10",     icon: "📖", name: "قارئ",           desc: "١٠ مرات قرآن",               need: 10,   xp: 40,  cur: (m) => m.cat("quran") },
  { id: "athlete",      icon: "🏋️", name: "رياضي",          desc: "١٠ تمارين",                  need: 10,   xp: 40,  cur: (m) => m.cat("exercise") },

  { id: "done_100",     icon: "✅", name: "مئة إنجاز",      desc: "١٠٠ عادة خلصتها",            need: 100,  xp: 50,  cur: (m) => m.count },
  { id: "done_250",     icon: "🌟", name: "٢٥٠ إنجاز",      desc: "٢٥٠ عادة خلصتها",            need: 250,  xp: 80,  cur: (m) => m.count },
  { id: "done_500",     icon: "🚀", name: "٥٠٠ إنجاز",      desc: "٥٠٠ عادة خلصتها",            need: 500,  xp: 120, cur: (m) => m.count },
  { id: "done_1000",    icon: "💫", name: "ألف إنجاز",      desc: "١٠٠٠ عادة خلصتها",           need: 1000, xp: 200, cur: (m) => m.count },

  { id: "five_in_day",  icon: "✋", name: "يوم شغّال",       desc: "٥ عادات في يوم واحد",        need: 5,    xp: 30,  cur: (m) => m.maxPerDay },
  { id: "ten_in_day",   icon: "⚡", name: "يوم كامل",        desc: "١٠ عادات في يوم واحد",       need: 10,   xp: 60,  cur: (m) => m.maxPerDay },

  { id: "perfect_week", icon: "🌈", name: "أسبوع كامل",     desc: "٧ أيام من غير ولا عادة ناقصة", need: 1,   xp: 60,  cur: (m) => m.perfectWeeks },
  { id: "perfect_x4",   icon: "🍀", name: "شهر مثالي",      desc: "٤ أسابيع كاملة",             need: 4,    xp: 120, cur: (m) => m.perfectWeeks },
  { id: "first_month",  icon: "📅", name: "شهرك الأول",     desc: "٣٠ يوم فيهم إنجاز",          need: 30,   xp: 80,  cur: (m) => m.days },

  { id: "habit_30",     icon: "🧠", name: "اتكونت",         desc: "عادة واحدة ٣٠ يوم ورا بعض",  need: 30,   xp: 100, cur: (m) => m.habitBest },
  { id: "habit_30_x3",  icon: "🏛️", name: "بناء روتين",     desc: "٣ عادات كل واحدة ٣٠ يوم",    need: 3,    xp: 200, cur: (m) => m.habits30 },

  { id: "comeback",     icon: "🔁", name: "الرجوع",         desc: "رجعت بعد غياب أسبوع",        need: 1,    xp: 40,  cur: (m) => m.comeback }
];

const ACH_BY_ID = {};
ACHIEVEMENTS.forEach((a) => { ACH_BY_ID[a.id] = a; });

/* ---------- الحالة والتخزين ---------- */
function achState() {
  if (!state.achievements || typeof state.achievements !== "object") state.achievements = {};
  // نقل الشارات القديمة مرة واحدة: بتفضل مفتوحة، ومن غير XP رجعي
  const old = state.badges;
  if (old && typeof old === "object") {
    Object.keys(old).forEach((id) => {
      if (!state.achievements[id] && ACH_BY_ID[id]) {
        const at = old[id] && old[id].unlockedAt ? old[id].unlockedAt : Date.now();
        state.achievements[id] = { at, xp: 0, legacy: true };
      }
    });
  }
  return state.achievements;
}
function achUnlockedCount() {
  const a = achState();
  return ACHIEVEMENTS.filter((x) => a[x.id]).length;
}
function achXpTotal() {
  const a = achState();
  let sum = 0;
  Object.keys(a).forEach((id) => { sum += Number(a[id] && a[id].xp) || 0; });
  return sum;
}

/* ---------- حساب المقاييس مرة واحدة ---------- */
function achDayCounts(hist) {
  const out = {};
  hist.forEach((h) => { if (h.date) out[h.date] = (out[h.date] || 0) + 1; });
  return out;
}
function achHabitSets(hist) {
  const by = {};
  hist.forEach((h) => {
    const m = /^r_(.+)_(\d{4}-\d{2}-\d{2})$/.exec(String(h.key || ""));
    if (!m) return;
    if (!by[m[1]]) by[m[1]] = new Set();
    by[m[1]].add(m[2]);
  });
  return by;
}
function achBestRun(set) {
  const days = Array.from(set).sort();
  let best = 0, run = 0, prev = null;
  days.forEach((d) => {
    if (prev && Math.round((new Date(d + "T00:00:00") - new Date(prev + "T00:00:00")) / 864e5) === 1) run += 1;
    else run = 1;
    prev = d;
    if (run > best) best = run;
  });
  return best;
}
function achCurrentRun(set) {
  const rest = state.restDays || {};
  const sh = (state.smart && state.smart.shieldDays) || {};
  let d = new Date(todayStr() + "T00:00:00");
  if (!set.has(todayStr(d))) d = addDays(d, -1);
  let run = 0, guard = 0;
  while (guard++ < 4000) {
    const ds = todayStr(d);
    if (set.has(ds)) { run += 1; d = addDays(d, -1); continue; }
    if (rest[ds] || sh[ds]) { d = addDays(d, -1); continue; }
    break;
  }
  return run;
}
function achPerfectWeeks() {
  const days = Object.keys(achDayCounts(state.history || [])).sort();
  if (days.length < 7) return 0;
  const first = new Date(days[0] + "T00:00:00");
  let w = addDays(first, -first.getDay());
  const today = new Date(todayStr() + "T00:00:00");
  let count = 0, guard = 0;
  while (addDays(w, 6) < today && guard++ < 400) {
    let ok = true;
    for (let i = 0; i < 7; i++) {
      const ds = todayStr(addDays(w, i));
      let due = [];
      try { due = dueOn(ds); } catch (e) { due = []; }
      if (!due.length || !due.every((r) => r.done && r.done[ds])) { ok = false; break; }
    }
    if (ok) count += 1;
    w = addDays(w, 7);
  }
  return count;
}
function achComeback() {
  const days = Object.keys(achDayCounts(state.history || [])).sort();
  for (let i = 1; i < days.length; i++) {
    const gap = Math.round((new Date(days[i] + "T00:00:00") - new Date(days[i - 1] + "T00:00:00")) / 864e5);
    if (gap >= 7) return 1;
  }
  return 0;
}
function achMetrics() {
  const hist = state.history || [];
  const dayCounts = achDayCounts(hist);
  const catCount = {};
  hist.forEach((h) => { if (h.categoryId) catCount[h.categoryId] = (catCount[h.categoryId] || 0) + 1; });
  const sets = achHabitSets(hist);
  let habitBest = 0, habits30 = 0;
  Object.keys(sets).forEach((id) => {
    const best = achBestRun(sets[id]);
    if (best > habitBest) habitBest = best;
    if (best >= 30) habits30 += 1;
  });
  let challenges = 0;
  try {
    challenges = (state.challenges || []).filter((c) => challengeStatus(c).status === "completed").length;
  } catch (e) { challenges = 0; }
  return {
    count: hist.length,
    days: Object.keys(dayCounts).length,
    maxPerDay: Object.keys(dayCounts).reduce((a, k) => Math.max(a, dayCounts[k]), 0),
    cat: (id) => catCount[id] || 0,
    points: state.stats.totalPoints || 0,
    longest: state.stats.longestStreak || 0,
    current: state.stats.currentStreak || 0,
    challenges,
    habitBest,
    habits30,
    perfectWeeks: achPerfectWeeks(),
    comeback: achComeback()
  };
}

/* ---------- فتح الإنجازات ---------- */
function achievementsCheck(opts) {
  const quiet = !!(opts && opts.quiet);
  const before = state.stats.totalPoints || 0;
  let opened = [];
  for (let pass = 0; pass < 5; pass++) {
    const m = achMetrics();
    const ach = achState();
    const now = ACHIEVEMENTS.filter((a) => !ach[a.id] && (Number(a.cur(m)) || 0) >= a.need);
    if (!now.length) break;
    now.forEach((a) => {
      ach[a.id] = { at: Date.now(), xp: a.xp };
      opened.push(a);
    });
    recomputeStats();
  }
  if (!opened.length) return false;
  if (typeof checkLevelUp === "function") checkLevelUp(before);
  save();
  if (quiet) {
    const xp = opened.reduce((sum, a) => sum + (Number(a.xp) || 0), 0);
    toast(`🏆 اتفتح لك ${opened.length} إنجاز جديد +${xp} XP`, "success");
    if (typeof renderAll === "function") renderAll();
    else renderJourney();
    return true;
  }
  opened.forEach((a, i) => {
    setTimeout(() => {
      let msg = "";
      try {
        if (typeof motivPick === "function" && motivSettings().enabled) {
          msg = motivPick("badge", Object.assign({ badge: a.name, streak: state.stats.currentStreak, longest: state.stats.longestStreak }, motivToday()), "badge");
        }
      } catch (e) { msg = ""; }
      const label = !msg ? `${a.icon} إنجاز جديد: ${a.name} +${a.xp} XP` : `${a.icon} ${msg} +${a.xp} XP`;
      toast(label, "success");
    }, 600 + i * 1100);
  });
  if (typeof celebrate === "function") setTimeout(() => celebrate(false), 500);
  if (typeof renderAll === "function") renderAll();
  else renderJourney();
  return true;
}

/* ---------- شاشة الرحلة ---------- */
let journeySeg = "ach";

function journeyLevelCard() {
  const lv = levelInfo();
  const unlocked = achUnlockedCount();
  const pct = Math.max(0, Math.min(100, lv.pct));
  return `
    <div class="jr-level glass">
      <div class="jr-lv-row">
        <div class="jr-lv-orb"><span class="jr-lv-num">${lv.level}</span><span class="jr-lv-word">المستوى</span></div>
        <div class="jr-lv-main">
          <div class="jr-lv-title">${journeyLevelName(lv.level)}</div>
          <div class="jr-lv-sub">باقي <b>${Math.max(0, lv.need - lv.into)}</b> نقطة وتطلع للمستوى ${lv.level + 1}</div>
        </div>
      </div>
      <div class="jr-bar"><i style="width:${pct}%"></i></div>
      <div class="jr-lv-foot">
        <span class="num">${lv.into} / ${lv.need} XP</span>
        <span><b>${unlocked}</b> من ${ACHIEVEMENTS.length} إنجاز</span>
      </div>
    </div>`;
}
function journeyLevelName(level) {
  if (level >= 40) return "أسطورة";
  if (level >= 30) return "قدوة";
  if (level >= 20) return "محترف";
  if (level >= 14) return "ملتزم";
  if (level >= 9) return "منتظم";
  if (level >= 5) return "متمكن";
  if (level >= 3) return "مواصل";
  return "بداية الطريق";
}
function journeyAchCard(a, m, ach) {
  const got = !!ach[a.id];
  const cur = Math.max(0, Number(a.cur(m)) || 0);
  const shown = Math.min(cur, a.need);
  const pct = Math.min(100, Math.round(shown / a.need * 100));
  return `
    <div class="jr-ach ${got ? "on" : ""}" title="${esc(a.desc)}">
      <div class="jr-ach-ico">${a.icon}</div>
      <div class="jr-ach-name">${esc(a.name)}</div>
      <div class="jr-ach-bar"><i style="width:${pct}%"></i></div>
      <div class="jr-ach-foot">${got ? "تم ✓" : shown + "/" + a.need}</div>
      ${got ? "" : `<div class="jr-ach-xp" dir="ltr">+${a.xp} XP</div>`}
    </div>`;
}
function journeyWeeklyHtml() {
  let r;
  try { r = weeklyReport(); } catch (e) { return '<div class="empty">مفيش بيانات كفاية لسه</div>'; }
  const diff = r.thisTotal - r.prevTotal;
  const diffTxt = diff === 0
    ? "زي الأسبوع اللي فات"
    : `<span class="num">${diff > 0 ? "+" : "−"}${Math.abs(diff)}</span> نقطة`;
  const diffColor = diff > 0 ? "var(--success)" : diff < 0 ? "var(--danger)" : "var(--muted)";
  const dayName = (ds) => (ds ? DAY_NAMES[new Date(ds + "T00:00:00").getDay()] : "—");
  const rows = [
    ["نقاط الأسبوع", String(r.thisTotal)],
    ["مقارنة بالأسبوع اللي فات", `<span style="color:${diffColor}">${diffTxt}</span>`],
    ["أيام فيها إنجاز", r.activeDays + " من 7"],
    ["أقوى يوم", dayName(r.strong)],
    ["أضعف يوم", dayName(r.weak)],
    ["السلسلة الحالية", (state.stats.currentStreak || 0) + " 🔥"],
    ["أطول سلسلة", String(state.stats.longestStreak || 0)],
    ["إجمالي النقاط", String(state.stats.totalPoints || 0)]
  ];
  return `<div class="jr-week card">${rows.map(([k, v]) => `
    <div class="jr-week-row"><span>${k}</span><b>${v}</b></div>`).join("")}</div>`;
}
function renderJourney() {
  const box = document.getElementById("jrBody");
  if (!box) return;
  const head = document.getElementById("jrHead");
  if (head) head.innerHTML = journeyLevelCard();
  document.querySelectorAll("[data-jr]").forEach((b) => b.classList.toggle("active", b.dataset.jr === journeySeg));
  if (journeySeg === "week") {
    box.innerHTML = journeyWeeklyHtml();
    return;
  }
  const m = achMetrics();
  const ach = achState();
  const unlocked = ACHIEVEMENTS.filter((a) => ach[a.id]);
  const locked = ACHIEVEMENTS.filter((a) => !ach[a.id]);
  const near = locked.slice().sort((a, b) => {
    const pa = Math.min(1, (Number(a.cur(m)) || 0) / a.need);
    const pb = Math.min(1, (Number(b.cur(m)) || 0) / b.need);
    return pb - pa;
  });
  box.innerHTML = `
    ${unlocked.length ? `<div class="jr-sep"><span>مفتوح</span><b>${unlocked.length}</b></div>
    <div class="jr-grid">${unlocked.map((a) => journeyAchCard(a, m, ach)).join("")}</div>` : ""}
    <div class="jr-sep"><span>الباقي</span><b>${near.length}</b></div>
    <div class="jr-grid">${near.map((a) => journeyAchCard(a, m, ach)).join("")}</div>`;
}
function bindJourney() {
  document.querySelectorAll("[data-jr]").forEach((b) => {
    if (b.dataset.bound) return;
    b.dataset.bound = "1";
    b.addEventListener("click", () => {
      journeySeg = b.dataset.jr;
      renderJourney();
    });
  });
}
document.addEventListener("DOMContentLoaded", () => {
  bindJourney();
  setTimeout(() => {
    try { renderJourney(); } catch (e) {}
  }, 350);
});
