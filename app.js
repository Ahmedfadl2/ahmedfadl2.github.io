"use strict";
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
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const STORAGE_KEY = "atomic_habits_v2";
const ACC_KEY = "atomic_habits_accounts_v2";
const SESSION_KEY = "atomic_habits_session_v2";
const FB_KEY = "atomic_habits_firebase_v2";
const DEFAULT_FB_CONFIG = {
  apiKey: "AIzaSyBkDjh2eQyLAlXieDorc_GhVOXcjxgZhu0",
  authDomain: "ahmedfadl-habits.firebaseapp.com",
  projectId: "ahmedfadl-habits",
  storageBucket: "ahmedfadl-habits.firebasestorage.app",
  messagingSenderId: "473773504886",
  appId: "1:473773504886:web:62f19172394c015a84a257"
};
const SKIP_AUTH_KEY = "atomic_habits_skip_auth";
const DAY_NAMES = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const DAY_SHORT = ["ح", "ن", "ث", "ر", "خ", "ج", "س"];
const CATEGORIES = [
  { id: "fajr", name: "الفجر", icon: "🕌", color: "#6366f1", points: 20, prayer: "Fajr" },
  { id: "dhuhr", name: "الظهر", icon: "🌞", color: "#f59e0b", points: 15, prayer: "Dhuhr" },
  { id: "asr", name: "العصر", icon: "🌇", color: "#f97316", points: 15, prayer: "Asr" },
  { id: "maghrib", name: "المغرب", icon: "🌆", color: "#ec4899", points: 15, prayer: "Maghrib" },
  { id: "isha", name: "العشاء", icon: "🌙", color: "#8b5cf6", points: 15, prayer: "Isha" },
  { id: "exercise", name: "تمرين", icon: "💪", color: "#ef4444", points: 15 },
  { id: "study", name: "مذاكرة", icon: "📚", color: "#06b6d4", points: 15 },
  { id: "quran", name: "قرآن", icon: "📖", color: "#10b981", points: 20 },
  { id: "podcast", name: "بودكاست", icon: "🎧", color: "#a855f7", points: 10 },
  { id: "appointment", name: "موعد", icon: "📅", color: "#0891b2", points: 10 },
  { id: "medicine", name: "دواء", icon: "💊", color: "#f43f5e", points: 15 },
  { id: "reading", name: "قراءة", icon: "📕", color: "#ea580c", points: 10 }
];
const PRAYER_CATS = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
const PRAYER_LABELS = { Fajr: "الفجر", Dhuhr: "الظهر", Asr: "العصر", Maghrib: "المغرب", Isha: "العشاء" };
const BADGES = [
  { id: "first_step", icon: "🌱", name: "البداية", desc: "أول إنجاز", check: (s) => s.history.length >= 1 },
  { id: "streak_3", icon: "🔥", name: "3 أيام", desc: "3 متواصلة", check: (s) => s.stats.longestStreak >= 3 },
  { id: "streak_7", icon: "💪", name: "أسبوع", desc: "7 متواصلة", check: (s) => s.stats.longestStreak >= 7 },
  { id: "streak_30", icon: "⭐", name: "شهر", desc: "30 متواصل", check: (s) => s.stats.longestStreak >= 30 },
  { id: "points_100", icon: "🎯", name: "100 نقطة", desc: "جمعت 100", check: (s) => s.stats.totalPoints >= 100 },
  { id: "points_500", icon: "🏅", name: "500 نقطة", desc: "جمعت 500", check: (s) => s.stats.totalPoints >= 500 },
  { id: "points_1000", icon: "👑", name: "1000 نقطة", desc: "جمعت 1000", check: (s) => s.stats.totalPoints >= 1e3 },
  { id: "challenge_1", icon: "🏆", name: "بطل", desc: "أول تحدي", check: (s) => s.challenges.some((c) => challengeStatus(c).status === "completed") },
  { id: "challenge_5", icon: "🎖️", name: "محترف", desc: "5 تحديات", check: (s) => s.challenges.filter((c) => challengeStatus(c).status === "completed").length >= 5 },
  { id: "fajr_7", icon: "🌅", name: "فجر", desc: "7 أيام فجر", check: (s) => s.history.filter((h) => h.categoryId === "fajr").length >= 7 },
  { id: "quran_10", icon: "📖", name: "قارئ", desc: "10 قرآن", check: (s) => s.history.filter((h) => h.categoryId === "quran").length >= 10 },
  { id: "athlete", icon: "🏋️", name: "رياضي", desc: "10 تمارين", check: (s) => s.history.filter((h) => h.categoryId === "exercise").length >= 10 },
  { id: "streak_100", icon: "💎", name: "100 يوم", desc: "100 يوم متواصلين", check: (s) => s.stats.longestStreak >= 100 },
  { id: "perfect_week", icon: "🌟", name: "أسبوع كامل", desc: "7 أيام كلهم إنجاز", check: (s) => {
    const set = new Set(s.history.map((h) => h.date));
    for (let i = 1; i <= 30; i++) {
      let ok = 0;
      for (let j = 0; j < 7; j++) {
        const d = /* @__PURE__ */ new Date();
        d.setDate(d.getDate() - (i + j));
        if (set.has(todayStr(d))) ok += 1;
      }
      if (ok === 7) return true;
    }
    return false;
  } },
  { id: "first_month", icon: "📅", name: "شهرك الأول", desc: "30 يوم فيه إنجاز", check: (s) => new Set(s.history.map((h) => h.date)).size >= 30 }
];
const PALETTES = [
  { id: "emerald", c1: "#34d399", c2: "#059669" },
  { id: "green", c1: "#10b981", c2: "#059669" },
  { id: "purple", c1: "#6366f1", c2: "#8b5cf6" },
  { id: "blue", c1: "#0ea5e9", c2: "#06b6d4" },
  { id: "rose", c1: "#f43f5e", c2: "#ec4899" },
  { id: "amber", c1: "#f59e0b", c2: "#f97316" }
];
const PRAYER_METHODS = [
  { id: 5, name: "الهيئة المصرية" },
  { id: 4, name: "أم القرى" },
  { id: 3, name: "رابطة العالم" },
  { id: 2, name: "ISNA" },
  { id: 1, name: "كراتشي" }
];
const CITIES = [
  { name: "دهب", lat: 28.5091, lng: 34.5136 },
  { name: "السويس", lat: 29.9737, lng: 32.5263 },
  { name: "القاهرة", lat: 30.0444, lng: 31.2357 },
  { name: "الإسكندرية", lat: 31.2001, lng: 29.9187 },
  { name: "الغردقة", lat: 27.2579, lng: 33.8116 },
  { name: "شرم الشيخ", lat: 27.9158, lng: 34.33 },
  { name: "أسيوط", lat: 27.1809, lng: 31.1837 },
  { name: "المنصورة", lat: 31.0409, lng: 31.3785 },
  { name: "أسوان", lat: 24.0889, lng: 32.8998 }
];
function todayStr(d = /* @__PURE__ */ new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function dateStr(d) {
  return todayStr(d);
}
function addDays(dateStrOrDate, n) {
  const d = typeof dateStrOrDate === "string" ? /* @__PURE__ */ new Date(dateStrOrDate + "T00:00:00") : new Date(dateStrOrDate);
  d.setDate(d.getDate() + n);
  return d;
}
function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}
function plus(n) {
  return "⁦+" + n + "⁩";
}
function catOf(id) {
  return state.categories.find((c) => c.id === id) || state.categories[0];
}
function fmtTime12(hhmm) {
  if (!hhmm) return "—";
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h < 12 ? "ص" : "م";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}
function defaultState() {
  return {
    categories: CATEGORIES.map((c) => Object.assign({}, c)),
    reminders: [],
    challenges: [],
    history: [],
    badges: {},
    prayerLog: {},
    fired: {},
    stats: { totalPoints: 0, currentStreak: 0, longestStreak: 0, lastActiveDate: null, lastFiredNoAch: null },
    settings: {
      theme: "light",
      palette: "green",
      method: 5,
      lat: 28.5091,
      lng: 34.5136,
      city: "دهب",
      displayName: "",
      noAchievementReminder: { enabled: false, time: "21:00" }
    },
    prayerCache: null,
    smart: { openTimes: [] },
    lastSyncAt: null
  };
}
function loadState() {
  try {
    const raw = localStorage.getItem(storageKey());
    if (!raw) return defaultState();
    const s = Object.assign(defaultState(), JSON.parse(raw));
    s.settings = Object.assign(defaultState().settings, s.settings || {});
    s.settings.noAchievementReminder = Object.assign({ enabled: false, time: "21:00" }, s.settings.noAchievementReminder || {});
    s.stats = Object.assign(defaultState().stats, s.stats || {});
    s.smart = Object.assign({ openTimes: [] }, s.smart || {});
    if (!Array.isArray(s.categories) || !s.categories.length) s.categories = CATEGORIES.map((c) => Object.assign({}, c));
    CATEGORIES.forEach((c) => {
      if (!s.categories.find((x) => x.id === c.id)) s.categories.push(Object.assign({}, c));
    });
    ["reminders", "challenges", "history"].forEach((k) => {
      if (!Array.isArray(s[k])) s[k] = [];
    });
    s.badges = s.badges || {};
    s.prayerLog = s.prayerLog || {};
    s.fired = s.fired || {};
    return s;
  } catch (e) {
    console.warn("تعذر تحميل البيانات", e);
    return defaultState();
  }
}
let state = loadState();
try { recomputeStats(); } catch (e) { console.warn("recompute on load", e); }
let currentTab = "home";
let period = "week";
let lbTab = "global";
let selectedReminderCat = "fajr";
let selectedChallengeCat = "fajr";
let selectedDays = [];
let deferredPrompt = null;
let fb = { ready: false, auth: null, db: null, user: null };
let charts = {};
let saveTimer = null;
function save() {
  try {
    localStorage.setItem(storageKey(), JSON.stringify(state));
  } catch (e) {
    console.warn("تعذر الحفظ", e);
  }
  if (isNative()) nativeSyncSoon();
  if (fb.ready && fb.user) {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => pushToCloud(), 2500);
  }
}
function migratePremiumTheme() {
  if (state.settings.themeVersion === 2) return;
  state.settings.themeVersion = 2;
  state.settings.theme = "dark";
  state.settings.palette = "emerald";
  save();
}
function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.settings.theme);
  document.documentElement.setAttribute("data-palette", state.settings.palette || "green");
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", state.settings.theme === "dark" ? "#0b1220" : "#10b981");
  const btn = $("#themeToggle");
  if (btn) btn.textContent = state.settings.theme === "dark" ? "☀️" : "🌙";
  const sw = $("#darkSwitch");
  if (sw) sw.classList.toggle("on", state.settings.theme === "dark");
}
function toggleTheme() {
  state.settings.theme = state.settings.theme === "dark" ? "light" : "dark";
  save();
  applyTheme();
  renderAll();
}
function toast(msg, type = "info") {
  const t = document.createElement("div");
  t.className = "toast " + type;
  t.textContent = msg;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add("show"));
  setTimeout(() => {
    t.classList.remove("show");
    setTimeout(() => t.remove(), 300);
  }, 2300);
}
function addHistory(entry) {
  if (state.history.some((h) => h.key === entry.key)) return false;
  state.history.push(Object.assign({ at: Date.now() }, entry));
  recomputeStats();
  pulsePoints();
  checkBadges();
  save();
  return true;
}
function removeHistory(key) {
  const before = state.history.length;
  state.history = state.history.filter((h) => h.key !== key);
  if (state.history.length !== before) {
    recomputeStats();
    save();
    return true;
  }
  return false;
}
function recomputeStats() {
  const achXp = typeof achXpTotal === "function" ? achXpTotal() : 0;
  state.stats.totalPoints = state.history.reduce((s, h) => s + (Number(h.points) || 0), 0) + achXp;
  const days = Array.from(new Set(state.history.map((h) => h.date))).sort();
  state.stats.lastActiveDate = days.length ? days[days.length - 1] : null;
  const set = new Set(days);
  const rest = Object.assign({}, state.restDays || {}, (state.smart && state.smart.shieldDays) || {});
  let longest = 0, run = 0;
  if (days.length) {
    let cur = /* @__PURE__ */ new Date(days[0] + "T00:00:00");
    const last = /* @__PURE__ */ new Date(days[days.length - 1] + "T00:00:00");
    let guard = 0;
    while (cur <= last && guard++ < 4e3) {
      const ds = todayStr(cur);
      if (set.has(ds)) {
        run += 1;
        longest = Math.max(longest, run);
      } else if (!rest[ds]) run = 0;
      cur = addDays(cur, 1);
    }
  }
  state.stats.longestStreak = Math.max(state.stats.longestStreak || 0, longest);
  let cur2 = 0;
  let cursor = /* @__PURE__ */ new Date();
  if (!set.has(todayStr(cursor)) && !rest[todayStr(cursor)]) cursor = addDays(cursor, -1);
  let guard2 = 0;
  while (guard2++ < 4e3) {
    const ds = todayStr(cursor);
    if (set.has(ds)) {
      cur2 += 1;
      cursor = addDays(cursor, -1);
      continue;
    }
    if (rest[ds]) {
      cursor = addDays(cursor, -1);
      continue;
    }
    break;
  }
  state.stats.currentStreak = cur2;
}
function pulsePoints() {
  const pill = $("#pointsPill");
  if (!pill) return;
  pill.classList.add("pulse");
  setTimeout(() => pill.classList.remove("pulse"), 300);
}
function checkBadges() {
  if (typeof achievementsCheck === "function") return achievementsCheck();
  const unlocked = [];
  BADGES.forEach((b) => {
    if (!state.badges[b.id]) {
      let ok = false;
      try {
        ok = b.check(state);
      } catch (e) {
        ok = false;
      }
      if (ok) {
        state.badges[b.id] = { unlockedAt: Date.now() };
        unlocked.push(b);
      }
    }
  });
  if (unlocked.length) {
    save();
    unlocked.forEach((b, i) => setTimeout(() => {
      let msg = "";
      try {
        if (typeof motivPick === "function" && motivSettings().enabled) {
          msg = motivPick("badge", Object.assign({ badge: b.name, streak: state.stats.currentStreak, longest: state.stats.longestStreak }, motivToday()), "badge");
        }
      } catch (e) {
        msg = "";
      }
      const label = !msg ? `🏅 ${b.icon} ${b.name}` : msg.indexOf(b.name) >= 0 ? `${b.icon} ${msg}` : `${b.icon} ${b.name} — ${msg}`;
      toast(label, "success");
    }, 700 + i * 900));
  }
}
function remindersForToday() {
  const dow = (/* @__PURE__ */ new Date()).getDay();
  const today = todayStr();
  return state.reminders.filter((r) => {
    if (r.enabled === false) return false;
    if (r.repeat === "weekly") return (r.days || []).includes(dow);
    if (r.repeat === "once") return !r.date || r.date === today;
    return true;
  }).sort((a, b) => a.time.localeCompare(b.time));
}
function toggleReminderDone(id) {
  const r = state.reminders.find((x) => x.id === id);
  if (!r) return;
  const today = todayStr();
  const cat = catOf(r.categoryId);
  const key = `r_${id}_${today}`;
  const prevPoints = state.stats.totalPoints || 0;
  if (r.done && r.done[today]) {
    delete r.done[today];
    removeHistory(key);
    if (cat.prayer) setPrayerDone(r.categoryId, false, true);
    if (typeof coinsAdd === "function") coinsAdd(-COIN_PER_DONE, "");
    toast("تم إلغاء الإنجاز", "info");
  } else {
    r.done = r.done || {};
    r.done[today] = true;
    addHistory({ key, date: today, points: cat.points, reason: `تم ${r.title || cat.name}`, categoryId: cat.id });
    if (cat.prayer) setPrayerDone(r.categoryId, true, true);
    toast(`${plus(cat.points)} نقطة ${cat.icon}`, "success");
    if (typeof motivAfterDone === "function") motivAfterDone(cat, r.title);
    if (typeof recordDoneTime === "function") recordDoneTime(r);
    if (typeof coinsAdd === "function") coinsAdd(COIN_PER_DONE, "");
    const act = state.reminders.filter((x) => x.enabled !== false).length;
    const dn = state.reminders.filter((x) => x.enabled !== false && x.done && x.done[today]).length;
    const allDone = act > 1 && dn >= act;
    if (allDone && typeof coinsAdd === "function") coinsAdd(COIN_PERFECT_DAY, "يوم كامل 🎉");
    if (typeof celebrate === "function") celebrate(allDone);
    if (typeof checkLevelUp === "function") checkLevelUp(prevPoints);
    if (typeof missionCheck === "function") missionCheck();
  }
  save();
  renderAll();
}
function setPrayerDone(catId, done, silent) {
  const today = todayStr();
  const cat = catOf(catId);
  state.prayerLog[today] = state.prayerLog[today] || {};
  const key = `p_${today}_${catId}`;
  if (done) {
    state.prayerLog[today][catId] = true;
    addHistory({ key, date: today, points: cat.points, reason: `صلاة ${cat.name}`, categoryId: cat.id });
    if (!silent) {
      toast(`${plus(cat.points)} نقطة ${cat.icon}`, "success");
      if (typeof motivAfterDone === "function") motivAfterDone(cat);
    }
  } else {
    delete state.prayerLog[today][catId];
    removeHistory(key);
  }
  save();
  renderHeader();
}
function deleteReminder(id) {
  if (!confirm("حذف التنبيه؟")) return;
  state.reminders = state.reminders.filter((r) => r.id !== id);
  save();
  renderAll();
  scheduleTriggers();
}
function toggleReminderEnabled(id) {
  const r = state.reminders.find((x) => x.id === id);
  if (!r) return;
  r.enabled = r.enabled === false;
  save();
  renderAll();
  scheduleTriggers();
}
function challengeStatus(c) {
  const done = Object.keys(c.logs || {}).length;
  const expected = Math.max(1, Math.round((c.durationDays || 30) / 7 * (c.perWeek || 7)));
  const end = addDays(c.startDate || todayStr(), (c.durationDays || 30) - 1);
  if (done >= expected) return { status: "completed", done, expected };
  if (todayStr() > dateStr(end)) return { status: "expired", done, expected };
  return { status: "active", done, expected };
}
function completeChallengeDay(id) {
  const c = state.challenges.find((x) => x.id === id);
  if (!c) return;
  const today = todayStr();
  const cat = catOf(c.categoryId);
  const key = `c_${id}_${today}`;
  if (c.logs && c.logs[today]) {
    delete c.logs[today];
    removeHistory(key);
    toast("تم إلغاء يوم التحدي", "info");
  } else {
    c.logs = c.logs || {};
    c.logs[today] = true;
    addHistory({ key, date: today, points: cat.points, reason: `تحدي ${c.title}`, categoryId: cat.id });
    const st = challengeStatus(c);
    if (st.status === "completed" && !c.rewarded) {
      c.rewarded = true;
      addHistory({ key: `cb_${id}`, date: today, points: Number(c.bonus) || 50, reason: `مكافأة تحدي ${c.title}`, categoryId: cat.id });
      toast(`🏆 خلصت التحدي! ${plus(Number(c.bonus) || 50)} نقطة`, "success");
    } else {
      toast(`${plus(cat.points)} نقطة ${cat.icon}`, "success");
    }
  }
  save();
  renderAll();
}
function deleteChallenge(id) {
  if (!confirm("حذف التحدي؟")) return;
  state.challenges = state.challenges.filter((c) => c.id !== id);
  save();
  renderAll();
}
function periodRange(p) {
  const now = /* @__PURE__ */ new Date();
  const days = p === "week" ? 7 : p === "month" ? 30 : 365;
  return { start: todayStr(addDays(now, -(days - 1))), end: todayStr(now), days };
}
function renderHeader() {
  const name = state.settings.displayName || fb.user && (fb.user.displayName || (fb.user.email || "").split("@")[0]) || "أ";
  const av = $("#avatarBtn");
  if (av) {
    const photo = fb.user && fb.user.photoURL;
    av.innerHTML = photo ? `<img src="${esc(photo)}" alt="">` : esc(String(name).trim().charAt(0) || "أ");
  }
  const pv = $("#pointsVal");
  if (pv) pv.textContent = state.stats.totalPoints;
}
function renderHero() {
  const r = periodRange(period);
  const inRange = state.history.filter((h) => h.date >= r.start && h.date <= r.end);
  const activeDays = new Set(inRange.map((h) => h.date)).size;
  const firstDay = state.history.length ? state.history.map((h) => h.date).sort()[0] : null;
  let denom = r.days;
  if (firstDay && firstDay > r.start) {
    denom = Math.max(1, Math.round((/* @__PURE__ */ new Date(r.end + "T00:00:00") - /* @__PURE__ */ new Date(firstDay + "T00:00:00")) / 864e5) + 1);
  }
  const pct = Math.min(100, Math.round(activeDays / Math.max(1, denom) * 100));
  $("#heroPct").textContent = pct + "%";
  $("#heroBar").style.width = pct + "%";
  $("#heroStreak").textContent = state.stats.currentStreak + " 🔥";
  $("#heroDone").textContent = inRange.length + " منجَز";
  $("#heroPoints").textContent = inRange.reduce((s, h) => s + h.points, 0) + " نقطة";
  $$("#periodSeg button").forEach((b) => b.classList.toggle("active", b.dataset.period === period));
}
function renderPrayer() {
  const card = $("#prayerCard");
  const hint = $("#prayerHint");
  const cache = state.prayerCache;
  const today = todayStr();
  const valid = cache && cache.date === today && cache.timings;
  const box = card && (card.closest("section") || card.parentElement);
  if (box) box.style.display = "";
  if (hint) hint.textContent = valid ? `${state.settings.city || ""} · ${fmtTime12(valid.Fajr)}` : "المواقيت غير متاحة بدون إنترنت";
  const log = state.prayerLog[today] || {};
  card.innerHTML = PRAYER_CATS.map((id) => {
    const cat = catOf(id);
    const t = valid ? cache.timings[cat.prayer] : null;
    const done = !!log[id];
    return `<div class="prayer-row">
      <span class="prayer-name">${cat.icon} ${esc(cat.name)}</span>
      <span class="prayer-time">${t ? fmtTime12(t) : '<span style="opacity:.5">—</span>'}</span>
      <button class="prayer-bell" data-bell="${id}" title="تنبيه عند الوقت">🔔</button>
      <button class="prayer-btn ${done ? "done" : ""}" data-prayer="${id}" aria-label="تمت الصلاة">${done ? "✓" : ""}</button>
    </div>`;
  }).join("");
}
function reminderItemHtml(r) {
  const cat = catOf(r.categoryId);
  const today = todayStr();
  const done = !!(r.done && r.done[today]);
  const repeatTxt = r.repeat === "weekly" ? "أسبوعي · " + (r.days || []).map((d) => DAY_SHORT[d]).join(" ") : r.repeat === "once" ? "مرة واحدة" : "كل يوم";
  return `<div class="item" data-rid="${r.id}">
    <span class="cat-ico" style="background:${cat.color}1a">${cat.icon}</span>
    <div class="item-main">
      <div class="item-title">${esc(r.title || cat.name)}</div>
      <div class="item-sub"><span>${fmtTime12(r.time)}</span><span class="tag">${repeatTxt}</span>${done ? '<span class="tag live">تم ✓</span>' : ""}</div>
    </div>
    <button class="check ${done ? "done" : ""}" data-check="${r.id}">✓</button>
  </div>`;
}
function renderHome() {
  const list = $("#todayList");
  const items = remindersForToday();
  list.innerHTML = items.length ? items.map(reminderItemHtml).join("") : `<div class="empty"><span class="big">🔔</span>لا تنبيهات النهاردة<br><span style="font-size:11px">اضغط + إضافة وتابع عاداتك</span></div>`;
  const active = state.challenges.filter((c) => challengeStatus(c).status === "active");
  $("#activeChallengesHint").textContent = active.length ? active.length + " نشط" : "";
  $("#homeChallenges").innerHTML = active.length ? active.slice(0, 3).map((c) => {
    const st = challengeStatus(c);
    const cat = catOf(c.categoryId);
    const pct = Math.min(100, Math.round(st.done / st.expected * 100));
    return `<div class="item">
          <span class="cat-ico" style="background:${cat.color}1a">${cat.icon}</span>
          <div class="item-main">
            <div class="item-title">${esc(c.title)}</div>
            <div class="item-sub"><span>${st.done}/${st.expected} يوم</span><span class="tag">${pct}%</span></div>
            <div class="bar" style="background:var(--soft2);margin-top:6px"><i style="width:${pct}%;background:linear-gradient(135deg,var(--p1),var(--p2))"></i></div>
          </div>
        </div>`;
  }).join("") : `<div class="empty"><span class="big">🎯</span>مفيش تحدي شغال<br><span style="font-size:11px">ابدأ تحدي من تاب التحديات</span></div>`;
}
function renderRemindersTab() {
  const box = $("#allReminders");
  if (!state.reminders.length) {
    box.innerHTML = `<div class="empty"><span class="big">⏰</span>مفيش تنبيهات لسه<br><span style="font-size:11px">أضف أول تنبيه من زر + إضافة</span></div>`;
  } else {
    box.innerHTML = state.reminders.slice().sort((a, b) => a.time.localeCompare(b.time)).map((r) => {
      const cat = catOf(r.categoryId);
      const repeatTxt = r.repeat === "weekly" ? "أسبوعي · " + (r.days || []).map((d) => DAY_SHORT[d]).join(" ") : r.repeat === "once" ? r.date || "مرة واحدة" : "كل يوم";
      return `<div class="item">
          <span class="cat-ico" style="background:${cat.color}1a">${cat.icon}</span>
          <div class="item-main">
            <div class="item-title">${esc(r.title || cat.name)}</div>
            <div class="item-sub"><span>${fmtTime12(r.time)}</span><span class="tag">${repeatTxt}</span></div>
          </div>
          <button class="btn ico" data-edit="${r.id}" aria-label="تعديل">✏️</button>
          <div class="switch ${r.enabled === false ? "" : "on"}" data-toggle="${r.id}" style="margin-inline-end:6px"><i></i></div>
          <button class="btn ico danger" data-del="${r.id}">🗑</button>
        </div>`;
    }).join("");
  }
  const perm = isNative() ? nativePerm === "granted" ? "granted" : nativePerm === "denied" ? "denied" : "default" : "Notification" in window ? Notification.permission : "unsupported";
  const st = $("#notifStatus");
  if (st) {
    st.textContent = perm === "granted" ? isNative() ? "مفعّلة ✓ (تنبيهات حقيقية على الجهاز)" : "مفعّلة ✓" : perm === "denied" ? isNative() ? "مقفولة من إعدادات الموبايل" : "مرفوضة من إعدادات المتصفح" : "غير مفعّلة";
  }
  const sw = $("#noAchSwitch");
  if (sw) sw.classList.toggle("on", !!state.settings.noAchievementReminder.enabled);
  if (typeof weeklySettings === "function") {
    const wk = weeklySettings();
    const ws = $("#weeklySwitch");
    if (ws) ws.classList.toggle("on", !!wk.enabled);
  }
  if (typeof alarmSettings === "function") {
    const al = alarmSettings();
    const a1 = $("#alarmSwitch");
    if (a1) a1.classList.toggle("on", !!al.enabled);
    const a2 = $("#fajrAdhanSwitch");
    if (a2) a2.classList.toggle("on", !!al.fajrAdhan);
    const a3 = $("#alarmTone");
    if (a3) {
      if (!a3.options.length) a3.innerHTML = alarmToneOptionsHtml(al.tone);
      if (a3.value !== al.tone) a3.value = al.tone;
    }
  }
  if (typeof motivSettings === "function") {
    const ms = $("#motivSwitch");
    if (ms) ms.classList.toggle("on", !!motivSettings().enabled);
    const mcs = $("#motivCheckSwitch");
    if (mcs) mcs.classList.toggle("on", !!motivSettings().checkins);
  }
  const nt = $("#noAchTime");
  if (nt) nt.value = state.settings.noAchievementReminder.time || "21:00";
  document.querySelectorAll("[data-setgender]").forEach((b) => {
    b.classList.toggle("on", state.settings.gender === b.dataset.setgender);
  });
  if (typeof remainingNudgeSetting === "function") {
    const rn = remainingNudgeSetting();
    const rs = $("#remainNudgeSwitch");
    if (rs) rs.classList.toggle("on", !!rn.enabled);
    const rt = $("#remainNudgeTime");
    if (rt) rt.value = rn.time || "17:00";
  }
  try {
    nativeAlarmDiag();
  } catch (e) {
  }
}
function renderChallenges() {
  const box = $("#challengeList");
  if (!state.challenges.length) {
    box.innerHTML = `<div class="empty"><span class="big">🎯</span>سجّل تحدي جديد<br><span style="font-size:11px">مثال: 30 يوم قرآن، أو 21 يوم رياضة</span></div>`;
  } else {
    box.innerHTML = state.challenges.map((c) => {
      const st = challengeStatus(c);
      const cat = catOf(c.categoryId);
      const pct = Math.min(100, Math.round(st.done / st.expected * 100));
      const today = todayStr();
      const doneToday = !!(c.logs && c.logs[today]);
      const label = st.status === "completed" ? "مكتمل 🏆" : st.status === "expired" ? "انتهى" : "نشط";
      const tagClass = st.status === "completed" ? "gold" : st.status === "active" ? "live" : "";
      return `<div class="item" style="align-items:flex-start">
        <span class="cat-ico" style="background:${cat.color}1a">${cat.icon}</span>
        <div class="item-main">
          <div class="item-title">${esc(c.title)}</div>
          <div class="item-sub"><span>${st.done}/${st.expected} يوم</span><span class="tag ${tagClass}">${label}</span><span class="tag">${plus(Number(c.bonus) || 50)} مكافأة</span></div>
          <div class="bar" style="background:var(--soft2);margin-top:7px"><i style="width:${pct}%;background:linear-gradient(135deg,var(--p1),var(--p2))"></i></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px">
          <button class="check ${doneToday ? "done" : ""}" data-cday="${c.id}">✓</button>
          <button class="btn ico danger" data-cdel="${c.id}">🗑</button>
        </div>
      </div>`;
    }).join("");
  }
  renderCategoryChart("chartChallenges");
}
function renderStats() {
  const ach = typeof achState === "function" ? achState() : {};
  const list = typeof ACHIEVEMENTS !== "undefined" ? ACHIEVEMENTS : BADGES;
  const got = list.filter((b) => ach[b.id]);
  const hint = $("#badgesHint");
  if (hint) hint.textContent = `${got.length}/${list.length}`;
  const grid = $("#badgeGrid");
  if (grid) {
    grid.innerHTML = got.length
      ? got.slice(-8).reverse().map((b) => `<div class="badge on" title="${esc(b.desc)}"><span class="ico">${b.icon}</span><div class="nm">${esc(b.name)}</div></div>`).join("")
      : `<div class="jr-empty">لسه مفيش إنجاز — افتح الرحلة وشوف أقرب واحد ليك</div>`;
  }
  $("#stPoints").textContent = state.stats.totalPoints;
  $("#stStreak").textContent = state.stats.currentStreak;
  $("#stBest").textContent = state.stats.longestStreak;
  const adv = advancedStats();
  $("#stAdherence").textContent = adv.adherence + "%";
  $("#stAvg").textContent = adv.avgPerDay;
  $("#stBestDay").textContent = adv.bestDay;
  $("#stBestCat").textContent = adv.bestCat;
  $("#stWeek").textContent = adv.thisWeek;
  const wd = $("#stWeekDiff");
  if (wd) wd.setAttribute("dir", "ltr");
  wd.textContent = adv.weekDiff == null ? "—" : (adv.weekDiff >= 0 ? "+" : "") + adv.weekDiff + "%";
  wd.style.color = adv.weekDiff == null ? "" : adv.weekDiff >= 0 ? "var(--success)" : "var(--danger)";
  const rows = [];
  const max = Math.max(1, ...Array.from({ length: 7 }, (_, k) => {
    const dd = todayStr(addDays(/* @__PURE__ */ new Date(), -k));
    return state.history.filter((h) => h.date === dd).reduce((s, h) => s + h.points, 0);
  }));
  for (let i = 0; i < 7; i++) {
    const d = todayStr(addDays(/* @__PURE__ */ new Date(), -i));
    const pts = state.history.filter((h) => h.date === d).reduce((s, h) => s + h.points, 0);
    const count = state.history.filter((h) => h.date === d).length;
    rows.push(`<div class="spread" style="padding:7px 0">
      <span style="font-size:12px;font-weight:700;color:var(--text-soft)">${i === 0 ? "النهاردة" : DAY_NAMES[(/* @__PURE__ */ new Date(d + "T00:00:00")).getDay()]}</span>
      <span style="flex:1;margin:0 10px;height:7px;border-radius:999px;background:var(--soft2);overflow:hidden;display:block">
        <i style="display:block;height:100%;width:${Math.round(pts / max * 100)}%;background:linear-gradient(135deg,var(--p1),var(--p2));border-radius:999px"></i>
      </span>
      <span style="font-size:11px;font-weight:700;color:var(--faint);min-width:64px;text-align:left">${count} · ${pts} نقطة</span>
    </div>`);
  }
  $("#last7").innerHTML = rows.join("");
  renderCategoryChart("chartStats");
}
function advancedStats() {
  const today = /* @__PURE__ */ new Date();
  const dates = state.history.map((h) => h.date).sort();
  const first = dates[0] || null;
  const activeDays = new Set(dates).size;
  const spanDays = first ? Math.max(1, Math.round((/* @__PURE__ */ new Date(todayStr(today) + "T00:00:00") - /* @__PURE__ */ new Date(first + "T00:00:00")) / 864e5) + 1) : 1;
  const adherence = first ? Math.round(activeDays / spanDays * 100) : 0;
  const avgPerDay = first ? Math.round(state.stats.totalPoints / spanDays) : 0;
  const byDay = [0, 0, 0, 0, 0, 0, 0];
  state.history.forEach((h) => {
    byDay[(/* @__PURE__ */ new Date(h.date + "T00:00:00")).getDay()] += h.points;
  });
  const bestIdx = byDay.indexOf(Math.max.apply(null, byDay));
  const bestDay = byDay[bestIdx] > 0 ? DAY_NAMES[bestIdx] : "—";
  const byCat = {};
  state.history.forEach((h) => {
    if (h.categoryId) byCat[h.categoryId] = (byCat[h.categoryId] || 0) + h.points;
  });
  let bestCat = "—";
  const ids = Object.keys(byCat);
  if (ids.length) {
    const top = ids.reduce((a, b) => byCat[a] > byCat[b] ? a : b);
    const c = catOf(top);
    bestCat = `${c.icon} ${c.name}`;
  }
  const wkStart = todayStr(addDays(today, -6));
  const lwStart = todayStr(addDays(today, -13));
  const thisWeek = state.history.filter((h) => h.date >= wkStart).reduce((s, h) => s + h.points, 0);
  const lastWeek = state.history.filter((h) => h.date >= lwStart && h.date < wkStart).reduce((s, h) => s + h.points, 0);
  const weekDiff = lastWeek > 0 ? Math.round((thisWeek - lastWeek) / lastWeek * 100) : thisWeek > 0 ? 100 : null;
  return { adherence, avgPerDay, bestDay, bestCat, thisWeek, lastWeek, weekDiff, activeDays, spanDays };
}
function categoryTotals(sinceDays) {
  const since = sinceDays ? todayStr(addDays(/* @__PURE__ */ new Date(), -sinceDays)) : null;
  const map = {};
  state.history.forEach((h) => {
    if (since && h.date < since) return;
    if (!h.categoryId) return;
    map[h.categoryId] = (map[h.categoryId] || 0) + h.points;
  });
  return map;
}
function renderCategoryChart(canvasId) {
  const el = document.getElementById(canvasId);
  if (!el || typeof Chart === "undefined") return;
  const map = categoryTotals(30);
  const ids = Object.keys(map).sort((a, b) => map[b] - map[a]);
  const labels = ids.map((id) => catOf(id).name);
  const data = ids.map((id) => map[id]);
  const colors = ids.map((id) => catOf(id).color);
  const empty = !ids.length;
  if (charts[canvasId]) {
    charts[canvasId].destroy();
    delete charts[canvasId];
  }
  charts[canvasId] = new Chart(el, {
    type: "doughnut",
    data: {
      labels: empty ? ["لا بيانات"] : labels,
      datasets: [{ data: empty ? [1] : data, backgroundColor: empty ? ["#e2e8f0"] : colors, borderWidth: 0, hoverOffset: 6 }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "62%",
      plugins: {
        legend: { position: "bottom", labels: { font: { family: "Cairo", size: 11, weight: "700" }, boxWidth: 10, padding: 12, color: state.settings.theme === "dark" ? "#cbd5e1" : "#475569" } },
        tooltip: { enabled: !empty, rtl: true, titleFont: { family: "Cairo" }, bodyFont: { family: "Cairo" } }
      }
    }
  });
}
function renderSettings() {
  const p = $("#palettes");
  if (p) {
    p.innerHTML = PALETTES.map((x) => `<button class="sw ${state.settings.palette === x.id ? "sel" : ""}" data-pal="${x.id}"
      style="background:linear-gradient(135deg,${x.c1},${x.c2})">${state.settings.palette === x.id ? "✓" : ""}</button>`).join("");
  }
  const ms = $("#methodSelect");
  if (ms && !ms.options.length) {
    ms.innerHTML = PRAYER_METHODS.map((m) => `<option value="${m.id}">${m.name}</option>`).join("");
  }
  if (ms) ms.value = String(state.settings.method || 5);
  const cs = $("#citySelect");
  if (cs) {
    const cur = state.settings.city || "دهب";
    const list = CITIES.some((c) => c.name === cur) ? CITIES : [{ name: cur }].concat(CITIES);
    cs.innerHTML = list.map((c) => `<option value="${esc(c.name)}">${esc(c.name)}</option>`).join("");
    cs.value = cur;
  }
  $("#cityLabel").textContent = state.settings.city || "—";
  $("#nameStatus").textContent = state.settings.displayName || "لم تحدده بعد";
  const label = $("#fbStatusLabel"), desc = $("#fbStatusDesc"), btn = $("#fbConnectBtn");
  if (fb.ready) {
    label.textContent = "Firebase مربوط ✓";
    desc.textContent = fb.user ? "الحساب: " + (fb.user.email || fb.user.displayName || "مستخدم") : "مش مسجل دخول — البيانات بتتزامن بعد الدخول";
    btn.textContent = fb.user ? "الحساب" : "دخول";
  } else {
    label.textContent = "Firebase غير مربوط";
    desc.textContent = "اربط مشروعك لمزامنة البيانات والمسابقة مع الأصدقاء";
    btn.textContent = "ربط";
  }
  $("#syncStatus").textContent = state.lastSyncAt ? "آخر مزامنة: " + new Date(state.lastSyncAt).toLocaleString("ar-EG", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" }) : "آخر مزامنة: —";
  $("#accountStatus").textContent = fb.user ? fb.user.email || "مسجل" : currentAccount() ? currentAccount().email || currentAccount().name : "بدون حساب";
  $("#accountBtn").textContent = fb.user ? "خروج" : "دخول";
  const sw = $("#darkSwitch");
  if (sw) sw.classList.toggle("on", state.settings.theme === "dark");
}
function renderAll() {
  applyTheme();
  renderHeader();
  renderHero();
  renderPrayer();
  renderHome();
  if (typeof renderMotivation === "function") renderMotivation();
  if (typeof renderRestChip === "function") renderRestChip();
  renderRemindersTab();
  renderChallenges();
  renderStats();
  if (typeof renderWeeklyReport === "function") renderWeeklyReport();
  if (typeof renderToday === "function") renderToday();
  if (typeof renderHeatmap === "function") renderHeatmap();
  if (typeof renderJourney === "function") renderJourney();
  if (typeof renderHabitStats === "function") renderHabitStats();
  if (typeof renderInsights === "function") renderInsights();
  if (typeof renderSmart === "function") renderSmart();
  if (typeof widgetSync === "function") widgetSync();
  renderSettings();
  renderCommunity();
  if (typeof APP_VERSION !== "undefined") {
    const av = $("#aboutVersion");
    if (av) av.textContent = "v" + APP_VERSION;
    const av2 = $("#aboutVer2");
    if (av2) av2.textContent = APP_VERSION;
  }
}
function switchTab(tab) {
  currentTab = tab;
  $$(".tab").forEach((s) => s.classList.toggle("active", s.id === "tab-" + tab));
  $$(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  const fab = $("#fabBtn");
  fab.style.display = tab === "home" || tab === "reminders" || tab === "challenges" ? "grid" : "none";
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (location.hash !== "#" + tab) history.replaceState(null, "", "#" + tab);
  if (tab === "stats" || tab === "challenges") setTimeout(() => {
    renderCategoryChart(tab === "stats" ? "chartStats" : "chartChallenges");
  }, 30);
  if (tab === "journey" && typeof renderJourney === "function") renderJourney();
  if (tab === "community") refreshCommunity();
}
function openModal(id) {
  $("#" + id).classList.add("open");
}
function closeModal(id) {
  $("#" + id).classList.remove("open");
}
function closeAllModals() {
  $$(".modal").forEach((m) => m.classList.remove("open"));
}
let editingReminderId = null;
function openReminderModal(catId, time, editId) {
  const edit = editId ? state.reminders.find((x) => x.id === editId) : null;
  editingReminderId = edit ? edit.id : null;
  selectedReminderCat = edit ? edit.categoryId || "fajr" : catId || "fajr";
  selectedDays = edit && Array.isArray(edit.days) ? edit.days.slice() : [];
  $("#reminderTitle").value = edit ? edit.title || "" : "";
  const rep = edit ? edit.repeat || "daily" : "daily";
  $("#reminderRepeat").value = rep;
  $("#reminderTime").value = edit ? edit.time || "07:00" : time || "07:00";
  const rt = $("#reminderTone");
  if (rt && typeof alarmToneSelectHtml === "function") {
    const tone = edit && edit.tone ? edit.tone : "";
    rt.innerHTML = alarmToneSelectHtml(tone);
    rt.value = tone;
  }
  $("#daysField").classList.toggle("hidden", rep !== "weekly");
  $("#dateField").classList.toggle("hidden", rep !== "once");
  $("#reminderDate").value = edit && edit.date ? edit.date : todayStr();
  const cn = $("#customCatName");
  if (cn) cn.value = "";
  const sheetTitle = document.querySelector("#reminderModal .sheet-title");
  if (sheetTitle) sheetTitle.textContent = edit ? "✏️ تعديل التنبيه" : "⏰ تنبيه جديد";
  const saveBtn = $("#saveReminderBtn");
  if (saveBtn) saveBtn.textContent = edit ? "حفظ التعديل" : "حفظ";
  renderReminderCats();
  renderReminderDays();
  openModal("reminderModal");
}
function renderReminderCats() {
  const ideaBox = $("#ideaChips");
  if (ideaBox && typeof genderSuggestions === "function") {
    ideaBox.innerHTML = genderSuggestions().map((x) => `<button type="button" class="chip-habit" data-idea="${esc(x)}">${esc(x)}</button>`).join("");
    ideaBox.querySelectorAll("[data-idea]").forEach((b) => b.addEventListener("click", () => {
      const t = $("#reminderTitle");
      if (t) t.value = b.dataset.idea;
    }));
  }
  $("#reminderCats").innerHTML = state.categories.map((c) => `<button class="cat-opt ${selectedReminderCat === c.id ? "sel" : ""}" data-rcat="${c.id}">
      <span class="ico">${c.icon}</span>${esc(c.name)}</button>`).join("") + `<button class="cat-opt ${selectedReminderCat === "__custom" ? "sel" : ""}" data-rcat="__custom"><span class="ico">➕</span>فئة أخرى</button>`;
  const cf = $("#customCatField");
  if (cf) cf.classList.toggle("hidden", selectedReminderCat !== "__custom");
}
function renderReminderDays() {
  $("#reminderDays").innerHTML = DAY_SHORT.map((d, i) => `<button class="day ${selectedDays.includes(i) ? "sel" : ""}" data-day="${i}">${d}</button>`).join("");
}
function saveReminderFromModal() {
  const time = $("#reminderTime").value || "07:00";
  const repeat = $("#reminderRepeat").value;
  let catId = selectedReminderCat;
  if (catId === "__custom") {
    const nm = ($("#customCatName").value || "").trim().slice(0, 24);
    if (!nm) {
      toast("اكتب اسم الفئة الجديدة", "error");
      return;
    }
    let cat = state.categories.find((c) => (c.name || "").trim() === nm);
    if (!cat) {
      cat = { id: "c_" + uid(), name: nm, icon: "✨", color: "#64748b", points: 10, custom: true };
      state.categories.push(cat);
    }
    catId = cat.id;
  }
  if (repeat === "weekly" && !selectedDays.length) {
    toast("اختر يوم واحد على الأقل", "error");
    return;
  }
  const fields = {
    title: $("#reminderTitle").value.trim() || catOf(catId).name,
    categoryId: catId,
    time,
    repeat,
    days: repeat === "weekly" ? selectedDays.slice() : [],
    date: repeat === "once" ? $("#reminderDate").value || todayStr() : null,
    tone: $("#reminderTone") && $("#reminderTone").value || ""
  };
  const existing = editingReminderId ? state.reminders.find((x) => x.id === editingReminderId) : null;
  if (existing) {
    Object.assign(existing, fields, { updatedAt: Date.now() });
    editingReminderId = null;
    save();
    closeModal("reminderModal");
    renderAll();
    scheduleTriggers();
    if (typeof nativeSync === "function") setTimeout(() => nativeSync(false), 400);
    if (typeof widgetSync === "function") setTimeout(widgetSync, 600);
    toast("تم تعديل التنبيه ✓", "success");
    return;
  }
  const r = Object.assign({ id: uid(), enabled: true, done: {}, createdAt: Date.now() }, fields);
  state.reminders.push(r);
  save();
  closeModal("reminderModal");
  renderAll();
  scheduleTriggers();
  if (typeof widgetSync === "function") setTimeout(widgetSync, 600);
  toast("تم حفظ التنبيه ✓", "success");
}
function openChallengeModal() {
  selectedChallengeCat = "quran";
  $("#challengeTitle").value = "";
  $("#challengeDays").value = 30;
  $("#challengePerWeek").value = 7;
  $("#challengeBonus").value = 50;
  renderChallengeCats();
  openModal("challengeModal");
}
function renderChallengeCats() {
  $("#challengeCats").innerHTML = state.categories.map((c) => `<button class="cat-opt ${selectedChallengeCat === c.id ? "sel" : ""}" data-ccat="${c.id}">
      <span class="ico">${c.icon}</span>${esc(c.name)}</button>`).join("");
}
function saveChallengeFromModal() {
  const title = $("#challengeTitle").value.trim();
  if (!title) {
    toast("اكتب اسم التحدي", "error");
    return;
  }
  const c = {
    id: uid(),
    title,
    categoryId: selectedChallengeCat,
    durationDays: Math.max(1, Number($("#challengeDays").value) || 30),
    perWeek: Math.max(1, Math.min(7, Number($("#challengePerWeek").value) || 7)),
    bonus: Math.max(0, Number($("#challengeBonus").value) || 50),
    startDate: todayStr(),
    logs: {},
    rewarded: false
  };
  state.challenges.push(c);
  save();
  closeModal("challengeModal");
  renderAll();
  toast("التحدي بدأ 🎯", "success");
}
function fetchPrayerTimes(force) {
  return __async(this, null, function* () {
    const today = todayStr();
    if (!force && state.prayerCache && state.prayerCache.date === today && state.prayerCache.timings) {
      return state.prayerCache.timings;
    }
    let lat = state.settings.lat, lng = state.settings.lng;
    try {
      if (navigator.geolocation && !state.settings.cityLocked) {
        const pos = yield new Promise((res2, rej) => navigator.geolocation.getCurrentPosition(res2, rej, { timeout: 6e3, maximumAge: 6e5 }));
        lat = pos.coords.latitude;
        lng = pos.coords.longitude;
        state.settings.lat = lat;
        state.settings.lng = lng;
        state.settings.city = "موقعك الحالي";
      }
    } catch (e) {
    }
    const method = state.settings.method || 5;
    const url = `https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lng}&method=${method}`;
    const res = yield fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error("فشل جلب المواقيت");
    const json = yield res.json();
    const t = json.data.timings;
    const timings = {};
    ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"].forEach((k) => {
      timings[k] = String(t[k]).split(" ")[0];
    });
    state.prayerCache = { date: today, timings };
    save();
    return timings;
  });
}
function refreshPrayerTimes(force, silent) {
  return __async(this, null, function* () {
    try {
      yield fetchPrayerTimes(force);
      renderPrayer();
      if (!silent) toast("تم تحديث المواقيت ✓", "success");
    } catch (e) {
      toast("مش قادر أجيب المواقيت — تحقق من النت", "error");
    }
  });
}
let nativePerm = null;
let nativeChain = Promise.resolve();
let nativeSyncTimer = null;
function isNative() {
  try {
    return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  } catch (e) {
    return false;
  }
}
function LN() {
  return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
}
let __alarmPlugin = null;
let __alarmReady = null;
let nativeLegacyChannelsCleared = false;
function AL() {
  try {
    const C = window.Capacitor;
    if (!C) return null;
    if (__alarmPlugin) return __alarmPlugin;
    if (C.Plugins && C.Plugins.AlarmScheduler) {
      __alarmPlugin = C.Plugins.AlarmScheduler;
      return __alarmPlugin;
    }
    if (typeof C.registerPlugin === "function") {
      __alarmPlugin = C.registerPlugin("AlarmScheduler");
      return __alarmPlugin;
    }
    return null;
  } catch (e) {
    return null;
  }
}
function alarmReady() {
  if (__alarmReady !== null) return Promise.resolve(__alarmReady);
  return __async(this, null, function* () {
    const al = AL();
    if (!al) {
      __alarmReady = false;
      return false;
    }
    try {
      yield al.getStatus();
      __alarmReady = true;
    } catch (e) {
      __alarmReady = false;
    }
    return __alarmReady;
  });
}
function isAlarmChannel(ch) {
  return typeof ch === "string" && ch.indexOf("habits_alarm_") === 0;
}
function generalChannelId() {
  return typeof ALARM_CH_VER !== "undefined" ? "habits_" + ALARM_CH_VER : "habits";
}
function alarmLegacyChannelIds() {
  const out = ["habits", "habits_quiet"];
  if (typeof ALARM_TONES !== "undefined" && Array.isArray(ALARM_TONES)) {
    ALARM_TONES.filter((t) => t.file).forEach((t) => out.push("habits_alarm_" + t.id));
  }
  return out;
}
function nativeAlarmDiag() {
  return __async(this, null, function* () {
    const box = $("#diagText");
    if (!box) return;
    const al = AL();
    if (!al) {
      box.textContent = "التشخيص متاح في نسخة الأندرويد بس";
      return;
    }
    const parts = [];
    try {
      const st = yield al.getStatus({ channelId: alarmPreviewChannelId() });
      let perm = "—";
      try {
        const p = yield LN().checkPermissions();
        perm = p.display === "granted" ? "مسموح ✓" : p.display === "denied" ? "مرفوض ✗" : p.display;
      } catch (e) {
      }
      parts.push("الإشعارات: " + perm);
      parts.push("البطارية: " + (st.batteryExempt ? "غير مقيد ✓" : "مقيد ✗"));
      parts.push("قناة المنبه: " + (st.channelImportance < 0 ? "مش موجودة" : st.channelImportance + (st.channelImportance >= 4 ? " ✓" : " ✗")));
      parts.push("منبهات مجدولة: " + st.scheduledCount);
      if (st.nextFire) {
        parts.push("أقرب منبه: " + new Date(st.nextFire).toLocaleString("ar-EG", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }));
      }
      parts.push("دقة الجدولة: " + (st.exact ? "دقيقة ✓" : "غير دقيقة ✗"));
    } catch (e) {
      parts.push("مقدرتش أقرأ الحالة من النظام");
    }
    box.textContent = parts.join(" · ");
  });
}
function alarmPreviewChannelId() {
  if (typeof alarmChannelFor === "function") {
    try {
      return alarmChannelFor(null, null);
    } catch (e) {
    }
  }
  return "habits_alarm_v2";
}
function nativeAlarmBattery(auto) {
  const al = AL();
  const row = $("#batteryRow");
  if (!al) {
    if (row) row.style.display = "none";
    return Promise.resolve();
  }
  return __async(this, null, function* () {
    let ok = true;
    try {
      ok = !!(yield al.isIgnoringBatteryOptimizations()).value;
    } catch (e) {
    }
    if (row) row.style.display = ok ? "none" : "";
    if (!ok && auto) {
      let asked = null;
      try {
        asked = localStorage.getItem("habits_battery_asked");
      } catch (e) {
      }
      if (!asked) {
        try {
          localStorage.setItem("habits_battery_asked", "1");
        } catch (e) {
        }
        toast("خطوة أخيرة عشان المنبّه يرن في ميعاده: خلي التطبيق «غير مقيد» في إعدادات البطارية");
      }
    }
  });
}
function refreshNativePerm() {
  return __async(this, null, function* () {
    const ln = LN();
    if (!ln) return null;
    try {
      nativePerm = (yield ln.checkPermissions()).display;
    } catch (e) {
      nativePerm = null;
    }
    renderRemindersTab();
    return nativePerm;
  });
}
function ensureNativePermission(interactive) {
  return __async(this, null, function* () {
    const ln = LN();
    if (!ln) return false;
    let p = (yield ln.checkPermissions()).display;
    if (p !== "granted") {
      if (!interactive) {
        nativePerm = p;
        return false;
      }
      if (p !== "denied") {
        const ok = confirm('عشان التطبيق يفكّرك بعاداتك في مواعيدها حتى لو مقفول أو الموبايل مقفول، محتاج إذن الإشعارات.\n\nهيظهر لك طلب من أندرويد، اضغط "سماح".');
        if (!ok) {
          nativePerm = p;
          renderRemindersTab();
          return false;
        }
      }
      try {
        p = (yield ln.requestPermissions()).display;
      } catch (e) {
      }
      nativePerm = p;
      renderRemindersTab();
      if (p !== "granted") {
        toast("الإشعارات مقفولة — افتح إعدادات الموبايل ← التطبيقات ← العادات الذرية ← الإشعارات وفعّلها", "error");
        return false;
      }
    }
    nativePerm = "granted";
    try {
      const ex = yield ln.checkExactNotificationSetting();
      if (ex && ex.exact_alarm === "denied" && interactive) {
        if (confirm('عشان التنبيه يوصل في ميعاده بالظبط، فعّل "المنبّهات والتذكيرات" للتطبيق في الصفحة اللي هتفتح.')) {
          yield ln.changeExactNotificationSetting();
        }
      }
    } catch (e) {
    }
    renderRemindersTab();
    return true;
  });
}
function nativeOccurrences() {
  const out = [];
  const now = Date.now();
  const HORIZON = 21;
  const today = todayStr();
  const chFor = (r, cat) => typeof alarmChannelFor === "function" ? alarmChannelFor(r, cat) : generalChannelId();
  const bodyFor = (r, cat, d) => {
    const fresh = todayStr(d) === today;
    if (typeof motivReminderBody === "function") {
      try {
        return motivReminderBody(r, cat, d, fresh);
      } catch (e) {
      }
    }
    return `حان وقت ${r.title || cat.name} — ${fmtTime12(r.time)}`;
  };
  state.reminders.forEach((r) => {
    if (r.enabled === false || !r.time) return;
    const cat = catOf(r.categoryId);
    const [h, m] = r.time.split(":").map(Number);
    const title = `${cat.icon} ${r.title || cat.name}`;
    if (r.repeat === "once") {
      const d = r.date ? /* @__PURE__ */ new Date(r.date + "T00:00:00") : /* @__PURE__ */ new Date();
      d.setHours(h, m, 0, 0);
      if (d.getTime() > now + 2e3 && !(r.done && r.done[todayStr(d)])) out.push({ when: d.getTime(), title, body: bodyFor(r, cat, d), channel: chFor(r, cat) });
      return;
    }
    for (let i = 0; i < HORIZON; i++) {
      const d = /* @__PURE__ */ new Date();
      d.setDate(d.getDate() + i);
      d.setHours(h, m, 0, 0);
      if (d.getTime() <= now + 2e3) continue;
      if (r.repeat === "weekly" && !(r.days || []).includes(d.getDay())) continue;
      if (r.done && r.done[todayStr(d)]) continue;
      out.push({ when: d.getTime(), title, body: bodyFor(r, cat, d), channel: chFor(r, cat) });
    }
  });
  if (typeof remainingNudgeOccurrences === "function") {
    try {
      remainingNudgeOccurrences(HORIZON).forEach((o) => out.push(o));
    } catch (e) {
    }
  }
  const na = state.settings.noAchievementReminder;
  if (na && na.enabled) {
    const [h, m] = (na.time || "21:00").split(":").map(Number);
    for (let i = 0; i < HORIZON; i++) {
      const d = /* @__PURE__ */ new Date();
      d.setDate(d.getDate() + i);
      d.setHours(h, m, 0, 0);
      if (d.getTime() <= now + 2e3) continue;
      if (state.history.some((x) => x.date === todayStr(d))) continue;
      let body = "لسه فاضل وقت — اعمل عادة صغيرة قبل ما اليوم يخلص";
      if (typeof motivNoAchBody === "function") {
        try {
          body = motivNoAchBody(d, todayStr(d) === today);
        } catch (e) {
        }
      }
      out.push({ when: d.getTime(), title: "🌱 لسه مفيش إنجاز النهاردة", body, channel: generalChannelId() });
    }
  }
  if (typeof motivExtraOccurrences === "function") {
    try {
      motivExtraOccurrences(now).forEach((o) => out.push(Object.assign({ channel: generalChannelId() }, o)));
    } catch (e) {
    }
  }
  if (typeof streakRiskOccurrences === "function") {
    try {
      streakRiskOccurrences(HORIZON).forEach((o) => out.push(o));
    } catch (e) {
    }
  }
  if (typeof weeklyOccurrences === "function") {
    try {
      weeklyOccurrences(now).forEach((o) => out.push(o));
    } catch (e) {
    }
  }
  out.sort((a, b) => a.when - b.when);
  return out.slice(0, 200);
}
function nativeSync(interactive) {
  if (!isNative() || !LN()) return Promise.resolve();
  nativeChain = nativeChain.then(() => __async(this, null, function* () {
    try {
      const ln = LN();
      const ok = yield ensureNativePermission(!!interactive);
      const pend = yield ln.getPending();
      if (pend.notifications && pend.notifications.length) {
        yield ln.cancel({ notifications: pend.notifications.map((n) => ({ id: n.id })) });
      }
      if (!ok) return;
      const channels = typeof alarmChannels === "function" ? alarmChannels() : [{ id: generalChannelId(), name: "تنبيهات العادات", description: "تذكير بمواعيد عاداتك", importance: 4, visibility: 1, vibration: true, lights: true }];
      for (const ch of channels) {
        try {
          yield ln.createChannel(ch);
        } catch (e) {
        }
      }
      const list = nativeOccurrences();
      const ready = yield alarmReady();
      const alarmList = ready ? list.filter((o) => isAlarmChannel(o.channel)) : [];
      const rest = ready ? list.filter((o) => !isAlarmChannel(o.channel)) : list.slice();
      if (ready) {
        const al = AL();
        try {
          yield al.cancelAll();
        } catch (e) {
        }
        for (let i = 0; i < alarmList.length; i++) {
          const o = alarmList[i];
          try {
            yield al.schedule({ id: 5e3 + i, when: o.when, title: o.title, body: o.body, channelId: o.channel });
          } catch (e) {
            rest.push(o);
          }
        }
        if (!nativeLegacyChannelsCleared) {
          nativeLegacyChannelsCleared = true;
          for (const id of alarmLegacyChannelIds()) {
            try {
              yield al.deleteChannel({ id });
            } catch (e) {
            }
          }
        }
      }
      rest.sort((a, b) => a.when - b.when);
      if (!rest.length) {
        nativeAlarmDiag();
        return;
      }
      yield ln.schedule({
        notifications: rest.map((o, i) => ({
          id: 1e3 + i,
          title: o.title,
          body: o.body,
          channelId: o.channel || generalChannelId(),
          smallIcon: "ic_stat_habit",
          extra: { tab: "home" },
          schedule: { at: new Date(o.when), allowWhileIdle: true }
        }))
      });
      nativeAlarmDiag();
    } catch (e) {
      console.warn("native sync failed", e);
      nativeAlarmDiag();
    }
  }));
  return nativeChain;
}
function nativeSyncSoon() {
  clearTimeout(nativeSyncTimer);
  nativeSyncTimer = setTimeout(() => nativeSync(false), 1500);
}
function nativeTestNotification() {
  return __async(this, null, function* () {
    const ln = LN();
    if (!ln) return;
    const chans = typeof alarmChannels === "function" ? alarmChannels() : [{ id: generalChannelId(), name: "تنبيهات العادات", description: "تذكير بمواعيد عاداتك", importance: 4, visibility: 1, vibration: true, lights: true }];
    for (const ch of chans) {
      try {
        yield ln.createChannel(ch);
      } catch (e) {
      }
    }
    yield ln.schedule({ notifications: [{ id: 999, title: "🔔 تجربة إشعار", body: "لو وصلت الرسالة دي يبقى الإشعارات شغالة ✓", channelId: generalChannelId(), smallIcon: "ic_stat_habit", extra: { tab: "home" }, schedule: { at: new Date(Date.now() + 3e3), allowWhileIdle: true } }] });
    toast("هيوصلك إشعار بعد ثواني — اقفل التطبيق وجرّب 🔔", "info");
  });
}
function handleNativeAuthReturn(url) {
  return __async(this, null, function* () {
    try {
      if (!url || !url.startsWith("habitsapp://auth")) return;
      const q = new URLSearchParams(url.split("?")[1] || "");
      const want = localStorage.getItem("gAuthState");
      localStorage.removeItem("gAuthState");
      try {
        yield window.Capacitor.Plugins.Browser.close();
      } catch (e) {
      }
      if (!want || q.get("state") !== want) {
        toast("طلب الدخول غير صالح، حاول تاني", "error");
        return;
      }
      const idToken = q.get("idToken"), accessToken = q.get("accessToken");
      if (!idToken && !accessToken) {
        toast("تعذّر الدخول بحساب Google", "error");
        return;
      }
      if (!fb.ready) yield initFirebase();
      yield ensureAuthPersistence();
      const cred = firebase.auth.GoogleAuthProvider.credential(idToken || null, accessToken || null);
      yield fb.auth.signInWithCredential(cred);
      hideAuthScreen();
      toast("تم الدخول بحساب Google ✓", "success");
    } catch (e) {
      toast(translateAuthError(e.code), "error");
    }
  });
}
function initNativeBridge() {
  if (!isNative()) return;
  const authBtn = $("#authImportBtn");
  if (authBtn) authBtn.style.display = "";
  try {
    const A = window.Capacitor.Plugins.App;
    if (A) {
      A.addListener("appUrlOpen", (ev) => {
        if (typeof handleWidgetCheck === "function" && handleWidgetCheck(ev && ev.url)) return;
        handleNativeAuthReturn(ev && ev.url);
      });
      A.getLaunchUrl().then((r) => {
        if (!r || !r.url) return;
        if (typeof handleWidgetCheck === "function" && handleWidgetCheck(r.url)) return;
        handleNativeAuthReturn(r.url);
      }).catch(() => {
      });
    }
  } catch (e) {
  }
  if (!LN()) return;
  const ln = LN();
  try {
    ln.addListener("localNotificationActionPerformed", (ev) => {
      const tab = ev && ev.notification && ev.notification.extra && ev.notification.extra.tab;
      if (tab) switchTab(tab);
    });
  } catch (e) {
  }
  refreshNativePerm();
  const hasAny = state.reminders.some((r) => r.enabled !== false) || state.settings.noAchievementReminder && state.settings.noAchievementReminder.enabled;
  nativeSync(!!hasAny && !sessionStorage.getItem("permAsked"));
  sessionStorage.setItem("permAsked", "1");
}
function enableNotifications() {
  return __async(this, null, function* () {
    if (isNative()) {
      const ok = yield ensureNativePermission(true);
      if (ok) {
        toast("تم تفعيل الإشعارات ✓", "success");
        nativeSync(false);
      }
      return ok;
    }
    if (!("Notification" in window)) {
      toast("المتصفح مش بيدعم الإشعارات", "error");
      return false;
    }
    if (Notification.permission === "granted") {
      toast("الإشعارات مفعّلة بالفعل ✓", "success");
      return true;
    }
    const p = yield Notification.requestPermission();
    renderRemindersTab();
    if (p === "granted") {
      toast("تم تفعيل الإشعارات ✓", "success");
      scheduleTriggers();
      return true;
    }
    toast("الإشعارات مرفوضة — فعّلها من إعدادات المتصفح", "error");
    return false;
  });
}
function notify(title, body, tag) {
  return __async(this, null, function* () {
    if (isNative()) {
      if (/^test-/.test(tag || "")) yield nativeTestNotification();
      return;
    }
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    try {
      const reg = navigator.serviceWorker && (yield navigator.serviceWorker.ready);
      if (reg && reg.showNotification) {
        yield reg.showNotification(title, { body, tag, icon: "./icon-192.png", badge: "./icon-192.png", dir: "rtl", lang: "ar" });
        return;
      }
    } catch (e) {
    }
    try {
      new Notification(title, { body, icon: "./icon-192.png", dir: "rtl", lang: "ar" });
    } catch (e) {
    }
  });
}
function scheduleTriggers(interactive) {
  return __async(this, null, function* () {
    if (isNative()) {
      return nativeSync(interactive !== false);
    }
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    if (!("serviceWorker" in navigator)) return;
    if (!("showTrigger" in Notification.prototype)) return;
    try {
      const reg = yield navigator.serviceWorker.ready;
      const now = Date.now();
      const upcoming = [];
      state.reminders.forEach((r) => {
        if (r.enabled === false) return;
        const [h, m] = r.time.split(":").map(Number);
        const base = /* @__PURE__ */ new Date();
        base.setHours(h, m, 0, 0);
        if (r.repeat === "once") {
          const d = r.date ? /* @__PURE__ */ new Date(r.date + "T00:00:00") : /* @__PURE__ */ new Date();
          d.setHours(h, m, 0, 0);
          if (d.getTime() > now) upcoming.push({ r, when: d.getTime() });
        } else if (r.repeat === "daily") {
          for (let i = 0; i < 3; i++) {
            const d = new Date(base);
            d.setDate(d.getDate() + i);
            if (d.getTime() > now) upcoming.push({ r, when: d.getTime() });
          }
        } else if (r.repeat === "weekly") {
          (r.days || []).forEach((dow) => {
            const d = /* @__PURE__ */ new Date();
            d.setHours(h, m, 0, 0);
            const diff = (dow - d.getDay() + 7) % 7;
            d.setDate(d.getDate() + diff);
            if (d.getTime() <= now) d.setDate(d.getDate() + 7);
            upcoming.push({ r, when: d.getTime() });
          });
        }
      });
      upcoming.sort((a, b) => a.when - b.when);
      for (const item of upcoming.slice(0, 20)) {
        const cat = catOf(item.r.categoryId);
        try {
          yield reg.showNotification(`${cat.icon} ${item.r.title || cat.name}`, {
            body: `حان وقت ${item.r.title || cat.name}`,
            tag: `trigger-${item.r.id}-${item.when}`,
            icon: "./icon-192.png",
            dir: "rtl",
            lang: "ar",
            showTrigger: new TimestampTrigger(item.when)
          });
        } catch (e) {
        }
      }
    } catch (e) {
    }
  });
}
function checkDueReminders() {
  if (isNative()) return;
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  const now = /* @__PURE__ */ new Date();
  const today = todayStr(now);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  remindersForToday().forEach((r) => {
    const [h, m] = r.time.split(":").map(Number);
    const diff = nowMin - (h * 60 + m);
    const key = `${r.id}_${today}`;
    if (diff >= 0 && diff <= 10 && !state.fired[key] && !(r.done && r.done[today])) {
      state.fired[key] = Date.now();
      const cat = catOf(r.categoryId);
      let body = `حان وقت ${r.title || cat.name} — ${fmtTime12(r.time)}`;
      if (typeof motivReminderBody === "function") {
        try {
          body = motivReminderBody(r, cat, now, true);
        } catch (e) {
        }
      }
      notify(`${cat.icon} ${r.title || cat.name}`, body, key);
    }
  });
  if (typeof remainingNudgeSetting === "function") {
    const rn = remainingNudgeSetting();
    if (rn && rn.enabled) {
      const [rh, rm] = (rn.time || "17:00").split(":").map(Number);
      const rnKey = `remain_${today}`;
      const left = state.reminders.filter((r) => r.enabled !== false && r.time && !(r.done && r.done[today])).length;
      if (nowMin >= rh * 60 + rm && left > 0 && !state.fired[rnKey]) {
        state.fired[rnKey] = Date.now();
        const line = typeof leftWord === "function" ? leftWord(left) : `فاضلك ${left} عادة`;
        notify("⏳ فاضل من يومك", `${line} النهاردة — لسه فيه وقت تخلّصهم`, rnKey);
      }
    }
  }
  if (typeof checkStreakRiskWeb === "function") {
    try {
      if (checkStreakRiskWeb(nowMin, today)) return;
    } catch (e) {
    }
  }
  const na = state.settings.noAchievementReminder;
  if (na && na.enabled) {
    const [h, m] = (na.time || "21:00").split(":").map(Number);
    const key = `noach_${today}`;
    const doneToday = state.history.some((x) => x.date === today);
    if (nowMin >= h * 60 + m && !doneToday && state.stats.lastFiredNoAch !== today) {
      state.stats.lastFiredNoAch = today;
      let body = "لسه فاضل وقت — اعمل عادة صغيرة قبل ما اليوم يخلص";
      if (typeof motivNoAchBody === "function") {
        try {
          body = motivNoAchBody(now, true);
        } catch (e) {
        }
      }
      notify("🌱 لسه مفيش إنجاز النهاردة", body, key);
    }
  }
  const wk = typeof weeklySettings === "function" ? weeklySettings() : null;
  if (wk && wk.enabled) {
    const [wh, wm] = (wk.time || "20:00").split(":").map(Number);
    const wkKey = `weekly_${today}`;
    if (now.getDay() === wk.day && nowMin >= wh * 60 + wm && !state.fired[wkKey]) {
      state.fired[wkKey] = Date.now();
      let body = "شوف تقرير الأسبوع";
      try {
        body = weeklySummaryLine(weeklyReport());
      } catch (e) {
      }
      notify("📊 تقرير الأسبوع", body, wkKey);
    }
  }
  const keys = Object.keys(state.fired);
  if (keys.length > 200) {
    const keep = {};
    keys.slice(-100).forEach((k) => {
      keep[k] = state.fired[k];
    });
    state.fired = keep;
  }
  save();
}
function openSmart() {
  const hours = (state.smart.openTimes || []).map((x) => x.hour);
  const counts = {};
  hours.forEach((h) => {
    counts[h] = (counts[h] || 0) + 1;
  });
  const top = Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 3);
  const adv = advancedStats();
  const suggestions = [];
  if (!state.reminders.length) suggestions.push("ابدأ بتنبيّه واحد بس — عادة صغيرة أحسن من خطة كبيرة.");
  if (state.stats.currentStreak === 0 && state.history.length) suggestions.push("سلسلتك اتقطعت — اعمل إنجاز صغير النهاردة وابدأ من جديد.");
  if (adv.weekDiff != null && adv.weekDiff < 0) suggestions.push("نقاطك أقل من الأسبوع اللي فات — زوّد تنبيه واحد على الأقل.");
  if (top.length) suggestions.push(`أكتر وقت بتفتح فيه التطبيق: ${top.map((h) => h + ":00").join(" / ")} — خلّي تنبيهاتك قريبة من الأوقات دي.`);
  if (!suggestions.length) suggestions.push("كل حاجة ماشية كويس — كمّل بنفس الروتين.");
  $("#smartContent").innerHTML = `
    <div class="card" style="margin-bottom:12px">
      <div class="set-label" style="margin-bottom:8px">🔍 تحليل استخدامك</div>
      <div class="set-desc">عدد مرات فتح التطبيق: ${hours.length}</div>
      <div class="set-desc">أفضل وقت عندك: ${top.length ? top.map((h) => h + ":00").join(" / ") : "لسه مش واضح"}</div>
      <div class="set-desc">الالتزام: ${adv.adherence}% · متوسط ${adv.avgPerDay} نقطة/يوم</div>
      <div class="set-desc">أفضل نشاط: ${adv.bestCat}</div>
    </div>
    <div class="card">
      <div class="set-label" style="margin-bottom:8px">💡 اقتراحات</div>
      ${suggestions.map((s) => `<div class="set-desc" style="margin-bottom:6px">• ${esc(s)}</div>`).join("")}
    </div>`;
  openModal("smartModal");
}
function getAccounts() {
  try {
    return JSON.parse(localStorage.getItem(ACC_KEY) || "[]");
  } catch (e) {
    return [];
  }
}
function setAccounts(list) {
  localStorage.setItem(ACC_KEY, JSON.stringify(list));
}
function currentAccount() {
  const id = localStorage.getItem(SESSION_KEY);
  if (!id) return null;
  return getAccounts().find((a) => a.id === id) || null;
}
function storageKey() {
  const a = currentAccount();
  return STORAGE_KEY + (a ? "::" + a.id : "::guest");
}
function bufToHex(buf) {
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
function hexToBuf(hex) {
  const arr = new Uint8Array(hex.length / 2);
  for (let i = 0; i < arr.length; i++) arr[i] = parseInt(hex.substr(i * 2, 2), 16);
  return arr;
}
function hashPassword(password, saltHex) {
  return __async(this, null, function* () {
    const enc = new TextEncoder();
    const key = yield crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
    const bits = yield crypto.subtle.deriveBits(
      { name: "PBKDF2", salt: hexToBuf(saltHex), iterations: 12e4, hash: "SHA-256" },
      key,
      256
    );
    return bufToHex(bits);
  });
}
function randomSalt() {
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  return bufToHex(b);
}
function authError(msg) {
  const el = $("#authErr");
  if (!el) return;
  el.textContent = msg;
  el.style.display = msg ? "block" : "none";
}
function showAuthScreen(force) {
  if (!force && localStorage.getItem(SKIP_AUTH_KEY) === "1") return;
  if (!force && fb.ready && !fb.authReady) return;
  if (currentAccount()) return;
  const screen = $("#authScreen");
  if (!screen.classList.contains("open")) {
    authError("");
    const em = $("#authEmail"), pw = $("#authPassword");
    if (em) em.value = "";
    if (pw) pw.value = "";
    screen.classList.add("open");
  }
}
function hideAuthScreen() {
  $("#authScreen").classList.remove("open");
}
function signupLocal() {
  return __async(this, null, function* () {
    const email = $("#authEmail").value.trim().toLowerCase();
    const pass = $("#authPassword").value;
    const name = email.split("@")[0] || "مستخدم";
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return authError("اكتب بريد إلكتروني صحيح");
    if (!pass || pass.length < 6) return authError("كلمة المرور 6 أحرف على الأقل");
    const list = getAccounts();
    if (list.some((a) => a.email === email)) return authError("البريد ده مستخدم بالفعل — سجّل دخول");
    const salt = randomSalt();
    const hash = yield hashPassword(pass, salt);
    const acc = { id: uid(), name, email, salt, hash, createdAt: Date.now() };
    list.push(acc);
    setAccounts(list);
    localStorage.setItem(SESSION_KEY, acc.id);
    localStorage.removeItem(SKIP_AUTH_KEY);
    state = loadState();
    state.settings.displayName = state.settings.displayName || name;
    save();
    hideAuthScreen();
    renderAll();
    toast("تم إنشاء الحساب ✓ أهلاً " + name, "success");
    if (fb.ready) yield linkCloudAccount();
  });
}
function loginLocal() {
  return __async(this, null, function* () {
    const email = $("#authEmail").value.trim().toLowerCase();
    const pass = $("#authPassword").value;
    if (!email || !pass) return authError("اكتب البريد وكلمة المرور");
    const acc = getAccounts().find((a) => a.email === email);
    if (!acc) return authError("مفيش حساب بالبريد ده — اعمل حساب جديد");
    const hash = yield hashPassword(pass, acc.salt);
    if (hash !== acc.hash) return authError("كلمة المرور غلط");
    localStorage.setItem(SESSION_KEY, acc.id);
    localStorage.removeItem(SKIP_AUTH_KEY);
    state = loadState();
    hideAuthScreen();
    renderAll();
    toast("أهلاً بيك تاني " + (acc.name || ""), "success");
    if (fb.ready && fb.user) yield pullCloud();
  });
}
function logoutLocal() {
  localStorage.removeItem(SESSION_KEY);
  state = loadState();
  renderAll();
  if (fb.ready && fb.user && fb.auth) fb.auth.signOut();
  showAuthScreen(true);
  toast("تم تسجيل الخروج", "info");
}
function getFbConfig() {
  try {
    const raw = localStorage.getItem(FB_KEY);
    if (raw) {
      const cfg = JSON.parse(raw);
      if (cfg && cfg.apiKey && cfg.projectId) return cfg;
    }
  } catch (e) {
  }
  return DEFAULT_FB_CONFIG;
}
function initFirebase() {
  return __async(this, null, function* () {
    const cfg = getFbConfig();
    if (!cfg) return false;
    if (typeof firebase === "undefined") return false;
    try {
      if (!firebase.apps.length) firebase.initializeApp(cfg);
      fb.auth = firebase.auth();
      fb.db = firebase.firestore();
      fb.ready = true;
      fb.authReady = false;
      try {
        yield fb.auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
      } catch (e) {
        console.warn("auth persistence", e);
      }
      fb.auth.onAuthStateChanged((user) => {
        fb.authReady = true;
        fb.user = user;
        if (user) {
          hideAuthScreen();
          state.linkedUid = user.uid;
          pullCloud().then(() => {
            updatePublicProfile();
            renderAll();
            if (typeof refreshCheers === "function") refreshCheers();
            if (typeof widgetSync === "function") widgetSync();
            if (typeof refreshNudges === "function") refreshNudges();
          });
        } else if (!currentAccount()) {
          showAuthScreen();
        }
        renderAll();
      });
      return true;
    } catch (e) {
      console.warn("Firebase init failed", e);
      return false;
    }
  });
}
function loginGoogleCloud() {
  return __async(this, null, function* () {
    if (!fb.ready) {
      toast("اربط Firebase الأول من الإعدادات", "error");
      return;
    }
    if (isNative()) {
      try {
        const B = window.Capacitor.Plugins.Browser;
        const st = uid() + uid();
        localStorage.setItem("gAuthState", st);
        yield B.open({ url: "https://ahmedfadl2.github.io/auth-bridge.html?state=" + encodeURIComponent(st) });
      } catch (e) {
        toast("مقدرتش أفتح المتصفح — استخدم الإيميل وكلمة السر", "error");
      }
      return;
    }
    try {
      yield ensureAuthPersistence();
      const provider = new firebase.auth.GoogleAuthProvider();
      yield fb.auth.signInWithPopup(provider);
      toast("تم الدخول بحساب Google ✓", "success");
    } catch (e) {
      toast(translateAuthError(e.code), "error");
    }
  });
}
function ensureAuthPersistence() {
  return __async(this, null, function* () {
    if (!fb.ready || !fb.auth) return;
    try {
      yield fb.auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
    } catch (e) {
    }
  });
}
function loginEmailCloud() {
  return __async(this, null, function* () {
    if (!fb.ready) {
      toast("اربط Firebase الأول من الإعدادات", "error");
      return;
    }
    yield ensureAuthPersistence();
    const email = $("#authEmail").value.trim();
    const pass = $("#authPassword").value;
    try {
      yield fb.auth.signInWithEmailAndPassword(email, pass);
    } catch (e) {
      toast(translateAuthError(e.code), "error");
    }
  });
}
function signupEmailCloud() {
  return __async(this, null, function* () {
    if (!fb.ready) {
      toast("اربط Firebase الأول من الإعدادات", "error");
      return;
    }
    yield ensureAuthPersistence();
    const email = $("#authEmail").value.trim();
    const pass = $("#authPassword").value;
    try {
      yield fb.auth.createUserWithEmailAndPassword(email, pass);
    } catch (e) {
      toast(translateAuthError(e.code), "error");
    }
  });
}
function translateAuthError(code) {
  const map = {
    "auth/invalid-email": "بريد غير صالح",
    "auth/user-not-found": "المستخدم غير موجود",
    "auth/wrong-password": "كلمة المرور غلط",
    "auth/invalid-credential": "بيانات الدخول غلط",
    "auth/email-already-in-use": "البريد مستخدم بالفعل",
    "auth/weak-password": "كلمة المرور ضعيفة",
    "auth/too-many-requests": "محاولات كثيرة — جرب بعد شوية",
    "auth/network-request-failed": "تحقق من الاتصال بالإنترنت",
    "auth/operation-not-allowed": "الطريقة دي مش مفعّلة في Firebase",
    "auth/popup-blocked": "المتصفح منع النافذة — افتح النوافذ المنبثقة",
    "auth/popup-closed-by-user": "قفلت نافذة الدخول",
    "auth/unauthorized-domain": "الدومين مش مضاف في Firebase Authorized domains"
  };
  return map[code] || "حدث خطأ: " + (code || "");
}
function linkCloudAccount() {
  return __async(this, null, function* () {
    if (!fb.ready) {
      toast("اربط Firebase الأول", "error");
      return;
    }
    if (!fb.user) {
      yield loginGoogleCloud();
      if (!fb.user) return;
    }
    yield pushToCloud();
    updatePublicProfile();
    toast("تم ربط حسابك بالسحابة ✓", "success");
  });
}
function pushToCloud() {
  return __async(this, null, function* () {
    if (!fb.ready || !fb.user) return false;
    try {
      const payload = JSON.parse(JSON.stringify(state));
      payload.linkedUid = fb.user.uid;
      yield fb.db.collection("users").doc(fb.user.uid).set({
        state: payload,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      state.lastSyncAt = Date.now();
      localStorage.setItem(storageKey(), JSON.stringify(state));
      updatePublicProfile();
      renderSettings();
      return true;
    } catch (e) {
      console.warn("sync push failed", e);
      return false;
    }
  });
}
function pullCloud() {
  return __async(this, null, function* () {
    if (!fb.ready || !fb.user) return false;
    try {
      const doc = yield fb.db.collection("users").doc(fb.user.uid).get();
      if (!doc.exists) return false;
      const data = doc.data();
      const cloud = data && data.state;
      if (!cloud) return false;
      const cloudTime = cloud.lastSyncAt || 0;
      const localTime = state.lastSyncAt || 0;
      if (cloudTime >= localTime) {
        const merged = Object.assign(defaultState(), cloud);
        merged.settings = Object.assign(defaultState().settings, cloud.settings || {});
        merged.settings.noAchievementReminder = Object.assign({ enabled: false, time: "21:00" }, (cloud.settings || {}).noAchievementReminder || {});
        state = merged;
        recomputeStats();
        save();
        renderAll();
        toast("تمت المزامنة من السحابة ✓", "success");
        return true;
      }
      return false;
    } catch (e) {
      console.warn("sync pull failed", e);
      return false;
    }
  });
}
function updatePublicProfile() {
  return __async(this, null, function* () {
    if (!fb.ready || !fb.user) return;
    try {
      yield fb.db.collection("publicProfiles").doc(fb.user.uid).set({
        uid: fb.user.uid,
        displayName: state.settings.displayName || fb.user.displayName || (fb.user.email || "").split("@")[0] || "مستخدم",
        email: fb.user.email || null,
        photoURL: fb.user.photoURL || null,
        totalPoints: state.stats.totalPoints,
        currentStreak: state.stats.currentStreak,
        longestStreak: state.stats.longestStreak,
        badges: Object.keys(state.badges).length,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      }, { merge: true });
    } catch (e) {
    }
  });
}
function leaderboardRows() {
  return __async(this, null, function* () {
    if (!fb.ready || !fb.user) return null;
    if (lbTab === "global") {
      const snap = yield fb.db.collection("publicProfiles").orderBy("totalPoints", "desc").limit(50).get();
      return snap.docs.map((d) => Object.assign({ uid: d.id }, d.data()));
    }
    const friends = yield loadFriends();
    return friends.friends.sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0));
  });
}
function leaderboardHtml(rows) {
  if (rows == null) {
    const msg = !fb.ready ? "اربط Firebase من الإعدادات لعرض الترتيب" : "سجّل دخولك لعرض الترتيب";
    return `<div class="empty"><span class="big">🔒</span>${msg}</div>`;
  }
  if (!rows.length) return `<div class="empty"><span class="big">👥</span>${lbTab === "friends" ? "لسه مفيش أصدقاء" : "لسه مفيش بيانات"}</div>`;
  const myUid = fb.user && fb.user.uid;
  return rows.map((p, i) => {
    const rank = i + 1;
    const cls = rank === 1 ? "gold" : rank === 2 ? "silver" : rank === 3 ? "bronze" : "";
    const me = p.uid === myUid;
    return `<div class="lb-row ${me ? "me" : ""}">
      <span class="lb-rank ${cls}">${rank}</span>
      <span class="lb-av">${esc((p.displayName || "?").charAt(0))}</span>
      <span class="lb-name">${esc(p.displayName || "مستخدم")}${me ? " (أنت)" : ""}</span>
      <span class="lb-pts">${p.totalPoints || 0} ⭐</span>
    </div>`;
  }).join("");
}
function lbErrorText(e) {
  const code = e && (e.code || e.message) || "";
  if (/permission|insufficient/i.test(code)) return "الترتيب العام محتاج صلاحية قراءة في قواعد Firebase";
  if (/unavailable|network|offline|timeout/i.test(code)) return "مفيش نت دلوقتي، جرّب تاني بعد شوية";
  if (/index|failed-precondition/i.test(code)) return "الترتيب محتاج فهرس في Firebase";
  return "تعذر تحميل الترتيب";
}
function renderLeaderboardInto(selector) {
  return __async(this, null, function* () {
    const el = $(selector);
    if (!el) return;
    if (!fb.ready || !fb.user) {
      el.innerHTML = leaderboardHtml(null);
      return;
    }
    el.innerHTML = `<div class="empty">جاري التحميل…</div>`;
    try {
      const rows = yield leaderboardRows();
      el.innerHTML = leaderboardHtml(rows || []);
    } catch (e) {
      let fell = null;
      if (lbTab === "global") {
        try {
          const friends = yield loadFriends();
          if (friends && friends.friends && friends.friends.length) {
            fell = friends.friends.slice().sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0));
          }
        } catch (e2) {
        }
      }
      if (fell && fell.length) {
        el.innerHTML = leaderboardHtml(fell) + '<div class="lb-note">' + esc(lbErrorText(e)) + " — وده ترتيب أصحابك</div>";
        return;
      }
      el.innerHTML = `<div class="empty"><span class="big">🌐</span>${esc(lbErrorText(e))}</div>`;
    }
  });
}
function loadFriends() {
  return __async(this, null, function* () {
    const myUid = fb.user && fb.user.uid;
    if (!myUid) return { friends: [], requests: [] };
    try {
      const snap = yield fb.db.collection("friendships").where("users", "array-contains", myUid).get();
      const friends = [], requests = [];
      for (const doc of snap.docs) {
        const d = doc.data();
        const other = (d.users || []).find((u) => u !== myUid);
        if (!other) continue;
        const pDoc = yield fb.db.collection("publicProfiles").doc(other).get();
        const profile = pDoc.exists ? pDoc.data() : { uid: other, displayName: "مستخدم", totalPoints: 0 };
        if (d.status === "accepted") friends.push(Object.assign({}, profile, { friendshipId: doc.id }));
        else if (d.status === "pending" && d.requestedBy !== myUid) requests.push(Object.assign({}, profile, { friendshipId: doc.id }));
      }
      return { friends, requests };
    } catch (e) {
      return { friends: [], requests: [] };
    }
  });
}
function renderFriendsList() {
  return __async(this, null, function* () {
    const el = $("#friendsList");
    if (!el) return;
    if (!fb.ready || !fb.user) {
      const msg = !fb.ready ? "اربط Firebase من الإعدادات لتضيف أصدقاء" : "سجّل دخولك لتضيف أصدقاء";
      el.innerHTML = `<div class="empty"><span class="big">🔒</span>${msg}</div>`;
      return;
    }
    const { friends, requests } = yield loadFriends();
    let html = "";
    if (requests.length) {
      html += `<div class="section-head" style="margin:2px 4px 6px"><span>📬 طلبات (${requests.length})</span></div>`;
      requests.forEach((r) => {
        html += `<div class="item">
        <span class="lb-av">${esc((r.displayName || "?").charAt(0))}</span>
        <div class="item-main"><div class="item-title">${esc(r.displayName || "مستخدم")}</div>
          <div class="item-sub"><span>${r.totalPoints || 0} نقطة</span></div></div>
        <button class="btn sm primary" data-accept="${r.friendshipId}">قبول</button>
        <button class="btn sm danger" data-reject="${r.friendshipId}">رفض</button>
      </div>`;
      });
    }
    if (friends.length) {
      html += `<div class="section-head" style="margin:12px 4px 6px"><span>👥 أصدقائي (${friends.length})</span></div>`;
      friends.forEach((f) => {
        html += `<div class="item">
        <span class="lb-av">${esc((f.displayName || "?").charAt(0))}</span>
        <div class="item-main"><div class="item-title">${esc(f.displayName || "مستخدم")}</div>
          <div class="item-sub"><span>${f.totalPoints || 0} نقطة</span><span class="tag">${f.currentStreak || 0} 🔥</span></div></div>
        <button class="btn sm ghost" data-fcnew="${f.friendshipId}" data-name="${esc(f.displayName || "")}">🤝 تحدي</button>
        <button class="btn sm ghost" data-cheer="${f.friendshipId}" data-name="${esc(f.displayName || "")}">💌 شجّعه</button>
        <button class="btn sm danger" data-unfriend="${f.friendshipId}">حذف</button>
      </div>`;
      });
    }
    if (!html) {
      html = `<div class="empty"><span class="big">👥</span>لسه مفيش أصدقاء — ضيف صديق وابعتله تشجيع قصير<br>
      <span style="font-size:11px">التشجيع بيوصل له لما يفتح التطبيق</span><br>
      <button class="btn sm primary" style="margin-top:10px" data-addfriend>➕ إضافة صديق</button></div>`;
    }
    el.innerHTML = html;
  });
}
function sendFriendRequest() {
  return __async(this, null, function* () {
    if (!fb.ready || !fb.user) {
      toast("سجّل دخول الأول", "error");
      return;
    }
    const email = $("#friendEmail").value.trim().toLowerCase();
    if (!email) {
      toast("اكتب بريد صديقك", "error");
      return;
    }
    try {
      const snap = yield fb.db.collection("publicProfiles").where("email", "==", email).limit(1).get();
      if (snap.empty) {
        toast("مفيش مستخدم بالبريد ده", "error");
        return;
      }
      const other = snap.docs[0].data().uid;
      if (other === fb.user.uid) {
        toast("ده حسابك أنت 😅", "error");
        return;
      }
      yield fb.db.collection("friendships").add({
        users: [fb.user.uid, other],
        status: "pending",
        requestedBy: fb.user.uid,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      closeModal("friendModal");
      toast("تم إرسال طلب الصداقة ✓", "success");
      renderFriendsList();
    } catch (e) {
      toast("تعذر إرسال الطلب — تحقق من قواعد Firestore", "error");
    }
  });
}
function renderCommunity() {
  renderLeaderboardInto("#lbContent");
  renderFriendsList();
  if (typeof renderFriendChallenges === "function") renderFriendChallenges();
  $$("#lbTabs button").forEach((b) => b.classList.toggle("active", b.dataset.lb === lbTab));
  $$("#lbModalTabs button").forEach((b) => b.classList.toggle("active", b.dataset.lb === lbTab));
  const hint = $("#lbHint");
  if (hint) hint.textContent = fb.user ? "" : fb.ready ? "يحتاج تسجيل دخول" : "يحتاج ربط Firebase";
}
function refreshCommunity() {
  renderCommunity();
}
function exportData() {
  const payload = { app: "atomic-habits", version: 2, exportedAt: (/* @__PURE__ */ new Date()).toISOString(), state };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "atomic-habits-" + todayStr() + ".json";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 500);
  toast("تم تصدير النسخة ✓", "success");
}
function importData(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      const incoming = parsed.state || parsed;
      if (!incoming || typeof incoming !== "object") throw new Error("bad file");
      const merged = Object.assign(defaultState(), incoming);
      merged.settings = Object.assign(defaultState().settings, incoming.settings || {});
      merged.settings.noAchievementReminder = Object.assign({ enabled: false, time: "21:00" }, (incoming.settings || {}).noAchievementReminder || {});
      state = merged;
      recomputeStats();
      save();
      renderAll();
      toast("تم استيراد البيانات ✓", "success");
      if (isNative()) {
        localStorage.setItem(SKIP_AUTH_KEY, "1");
        hideAuthScreen();
        nativeSync(true);
      }
    } catch (e) {
      toast("الملف غير صالح", "error");
    }
  };
  reader.readAsText(file);
}
function resetAll() {
  if (!confirm("تصفير كل البيانات؟ الخطوة دي مالهاش رجوع.")) return;
  state = defaultState();
  recomputeStats();
  save();
  renderAll();
  toast("تم التصفير", "info");
}
function migrateLegacyOnce() {
  try {
    if (localStorage.getItem("atomic_habits_migrated_v2")) return false;
    const raw = localStorage.getItem("atomic_habits_v1");
    if (!raw) {
      localStorage.setItem("atomic_habits_migrated_v2", "1");
      return false;
    }
    const old = JSON.parse(raw);
    const s = defaultState();
    if (old.settings) {
      s.settings = Object.assign(s.settings, old.settings);
      if (!old.settings.city) s.settings.city = "القاهرة";
      s.settings.noAchievementReminder = Object.assign({ enabled: false, time: "21:00" }, (old.settings || {}).noAchievementReminder || {});
    }
    s.reminders = (old.reminders || []).map((r) => ({
      id: r.id || uid(),
      title: r.title || "",
      categoryId: r.categoryId || "fajr",
      time: r.time || "07:00",
      repeat: r.repeat || "daily",
      days: r.days || [],
      date: r.date || null,
      enabled: r.enabled !== false,
      done: r.done || {}
    }));
    s.challenges = (old.challenges || []).map((c) => ({
      id: c.id || uid(),
      title: c.title || "تحدي",
      categoryId: c.categoryId || "quran",
      durationDays: c.durationDays || 30,
      perWeek: c.daysPerWeek || 7,
      bonus: 50,
      startDate: c.startDate || todayStr(),
      logs: c.logs || {},
      rewarded: false
    }));
    s.history = (old.history || []).map((h, i) => ({
      key: h.key || "legacy_" + i + "_" + h.date,
      date: h.date,
      points: h.points || 0,
      reason: h.reason || "",
      categoryId: h.categoryId || null,
      at: h.at || Date.now()
    }));
    s.badges = old.badges || {};
    s.stats = Object.assign(s.stats, old.stats || {});
    s.prayerCache = old.prayerCache || null;
    s.smart = old.smart || { openTimes: [] };
    localStorage.setItem(storageKey(), JSON.stringify(s));
    state = s;
    recomputeStats();
    save();
    localStorage.setItem("atomic_habits_migrated_v2", "1");
    toast("تم نقل بياناتك القديمة ✓", "success");
    return true;
  } catch (e) {
    console.warn("legacy migrate failed", e);
    return false;
  }
}
function registerSW() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {
    });
  }
}
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
});
function installApp() {
  return __async(this, null, function* () {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try {
        const choice = yield deferredPrompt.userChoice;
        if (choice.outcome === "accepted") toast("تم تثبيت التطبيق ✓", "success");
      } catch (e) {
      }
      deferredPrompt = null;
    } else {
      toast("من قائمة المتصفح: «إضافة إلى الشاشة الرئيسية»", "info");
    }
  });
}
function trackOpen() {
  state.smart = state.smart || { openTimes: [] };
  state.smart.openTimes.push({ hour: (/* @__PURE__ */ new Date()).getHours(), at: Date.now() });
  if (state.smart.openTimes.length > 300) state.smart.openTimes = state.smart.openTimes.slice(-200);
  save();
}
function bindEvents() {
  $$(".nav-btn").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));
  $("#themeToggle").addEventListener("click", toggleTheme);
  $("#avatarBtn").addEventListener("click", openProfileModal);
  $("#fabBtn").addEventListener("click", () => {
    if (currentTab === "challenges") openChallengeModal();
    else openReminderModal();
  });
  $$("#periodSeg button").forEach((b) => b.addEventListener("click", () => {
    period = b.dataset.period;
    renderHero();
  }));
  $("#smartBtn").addEventListener("click", openSmart);
  $("#shareBtn").addEventListener("click", shareProgress);
  $("#shareProgressBtn").addEventListener("click", shareProgress);
  $("#prayerRefreshBtn").addEventListener("click", () => refreshPrayerTimes(true));
  $("#prayerCityBtn").addEventListener("click", () => {
    switchTab("settings");
    setTimeout(() => $("#citySelect").focus(), 250);
  });
  $("#prayerCard").addEventListener("click", (e) => {
    const pb = e.target.closest("[data-prayer]");
    if (pb) {
      const id = pb.dataset.prayer;
      const today = todayStr();
      const done = !!(state.prayerLog[today] && state.prayerLog[today][id]);
      setPrayerDone(id, !done);
      renderHeader();
      renderPrayer();
      renderHero();
      renderStats();
      return;
    }
    const bell = e.target.closest("[data-bell]");
    if (bell) {
      const id = bell.dataset.bell;
      const cat = catOf(id);
      const t = state.prayerCache && state.prayerCache.timings ? state.prayerCache.timings[cat.prayer] : null;
      if (!t) {
        toast("حدّث المواقيت الأول", "error");
        return;
      }
      openReminderModal(id, t);
      $("#reminderTitle").value = "صلاة " + cat.name;
    }
  });
  $("#todayList").addEventListener("click", (e) => {
    const b = e.target.closest("[data-check]");
    if (b) toggleReminderDone(b.dataset.check);
  });
  $("#addReminderBtn").addEventListener("click", () => openReminderModal());
  $("#addReminderBtn2").addEventListener("click", () => openReminderModal());
  $("#allReminders").addEventListener("click", (e) => {
    const ed = e.target.closest("[data-edit]");
    if (ed) {
      openReminderModal(null, null, ed.dataset.edit);
      return;
    }
    const t = e.target.closest("[data-toggle]");
    if (t) {
      toggleReminderEnabled(t.dataset.toggle);
      return;
    }
    const d = e.target.closest("[data-del]");
    if (d) {
      deleteReminder(d.dataset.del);
      return;
    }
  });
  $("#challengeList").addEventListener("click", (e) => {
    const c = e.target.closest("[data-cday]");
    if (c) {
      completeChallengeDay(c.dataset.cday);
      return;
    }
    const d = e.target.closest("[data-cdel]");
    if (d) {
      deleteChallenge(d.dataset.cdel);
    }
  });
  $("#addChallengeBtn").addEventListener("click", openChallengeModal);
  $("#openLeaderboardBtn").addEventListener("click", () => __async(this, null, function* () {
    openModal("leaderboardModal");
    yield renderLeaderboardInto("#lbModalContent");
  }));
  $$("#lbTabs button").forEach((b) => b.addEventListener("click", () => __async(this, null, function* () {
    lbTab = b.dataset.lb;
    renderCommunity();
  })));
  $$("#lbModalTabs button").forEach((b) => b.addEventListener("click", () => __async(this, null, function* () {
    lbTab = b.dataset.lb;
    renderCommunity();
    yield renderLeaderboardInto("#lbModalContent");
  })));
  $("#addFriendBtn").addEventListener("click", () => {
    if (!fb.ready || !fb.user) {
      toast("سجّل دخول الأول", "error");
      return;
    }
    $("#friendEmail").value = "";
    openModal("friendModal");
  });
  $("#sendFriendBtn").addEventListener("click", sendFriendRequest);
  $("#friendsList").addEventListener("click", (e) => __async(this, null, function* () {
    const a = e.target.closest("[data-accept]");
    const r = e.target.closest("[data-reject]");
    const u = e.target.closest("[data-unfriend]");
    const c = e.target.closest("[data-cheer]");
    const add = e.target.closest("[data-addfriend]");
    const fcn = e.target.closest("[data-fcnew]");
    if (add) {
      const ab = $("#addFriendBtn");
      if (ab) ab.click();
      return;
    }
    if (fcn && typeof openFriendChallengeModal === "function") {
      openFriendChallengeModal(fcn.dataset.fcnew, fcn.dataset.name || "");
      return;
    }
    if (c && typeof openCheerModal === "function") {
      openCheerModal(c.dataset.cheer, c.dataset.name || "");
      return;
    }
    try {
      if (a) {
        yield fb.db.collection("friendships").doc(a.dataset.accept).update({ status: "accepted" });
        toast("تم القبول ✓", "success");
      }
      if (r) {
        yield fb.db.collection("friendships").doc(r.dataset.reject).delete();
        toast("تم الرفض", "info");
      }
      if (u) {
        yield fb.db.collection("friendships").doc(u.dataset.unfriend).delete();
        toast("تم الحذف", "info");
      }
    } catch (err) {
      toast("تعذر تنفيذ الطلب", "error");
    }
    renderFriendsList();
    renderCommunity();
  }));
  $("#notifEnableBtn").addEventListener("click", enableNotifications);
  const bb = $("#batteryBtn");
  if (bb) bb.addEventListener("click", () => __async(this, null, function* () {
    const al = AL();
    if (!al) return;
    try {
      yield al.openBatterySettings();
    } catch (e) {
    }
  }));
  const dg = $("#diagBtn");
  if (dg) dg.addEventListener("click", () => nativeAlarmDiag());
  nativeAlarmBattery(true);
  $("#testNotifBtn").addEventListener("click", () => __async(this, null, function* () {
    const ok = yield enableNotifications();
    if (ok) notify("🔔 تجربة إشعار", "لو وصلت الرسالة دي يبقى الإشعارات شغالة ✓", "test-" + Date.now());
  }));
  $("#noAchSwitch").addEventListener("click", () => {
    state.settings.noAchievementReminder.enabled = !state.settings.noAchievementReminder.enabled;
    save();
    renderRemindersTab();
    if (isNative() && state.settings.noAchievementReminder.enabled) nativeSync(true);
  });
  $("#noAchTime").addEventListener("change", (e) => {
    state.settings.noAchievementReminder.time = e.target.value || "21:00";
    save();
  });
  if (typeof streakRiskSetting === "function") {
    const sr = streakRiskSetting();
    const ss = $("#streakRiskSwitch");
    if (ss) ss.classList.toggle("on", !!sr.enabled);
    const stt = $("#streakRiskTime");
    if (stt) stt.value = sr.time || "20:30";
  }
  const rns = $("#remainNudgeSwitch");
  if (rns) rns.addEventListener("click", () => {
    if (typeof remainingNudgeSetting !== "function") return;
    const rn = remainingNudgeSetting();
    rn.enabled = !rn.enabled;
    save();
    renderRemindersTab();
    if (isNative() && rn.enabled) nativeSync(true);
    toast(rn.enabled ? "تذكير الفاضل اتفعّل" : "تذكير الفاضل اتقفل", "info");
  });
  const srs = $("#streakRiskSwitch");
  if (srs) srs.addEventListener("click", () => {
    if (typeof streakRiskSetting !== "function") return;
    const sr = streakRiskSetting();
    sr.enabled = !sr.enabled;
    save();
    renderRemindersTab();
    if (typeof renderToday === "function") renderToday();
    if (isNative()) nativeSync(true);
    toast(sr.enabled ? "إنذار السلسلة اتفعّل" : "إنذار السلسلة اتقفل", "info");
  });
  const srt = $("#streakRiskTime");
  if (srt) srt.addEventListener("change", (e) => {
    if (typeof streakRiskSetting !== "function") return;
    streakRiskSetting().time = e.target.value || "20:30";
    save();
    if (isNative()) nativeSync(true);
  });
  const rnt = $("#remainNudgeTime");
  if (rnt) rnt.addEventListener("change", (e) => {
    if (typeof remainingNudgeSetting !== "function") return;
    remainingNudgeSetting().time = e.target.value || "17:00";
    save();
    if (isNative()) nativeSync(true);
  });
  const rb = $("#restBtn");
  if (rb) rb.addEventListener("click", () => toggleRestDay());
  const wsw = $("#weeklySwitch");
  if (wsw) wsw.addEventListener("click", () => {
    const wk = weeklySettings();
    wk.enabled = !wk.enabled;
    save();
    renderRemindersTab();
    if (typeof renderWeeklyReport === "function") renderWeeklyReport();
    if (isNative()) nativeSync(true);
    toast(wk.enabled ? "تقرير الأسبوع اتفعّل (كل يوم أحد 8 مساءً)" : "تقرير الأسبوع اتقفل", "info");
  });
  const fcb = $("#friendChallengesBox");
  if (fcb) fcb.addEventListener("click", (e) => {
    const log = e.target.closest("[data-fclog]");
    const cheer = e.target.closest("[data-fccheer]");
    const neu = e.target.closest("[data-fcnew]");
    const add = e.target.closest("[data-fcaddfriend]");
    if (log) {
      const parts = log.dataset.fclog.split("|");
      toggleMyChallengeDay(parts[0], parts[1]);
      return;
    }
    if (cheer) {
      openCheerModal(cheer.dataset.fccheer, cheer.dataset.name || "");
      return;
    }
    if (neu) {
      openFriendChallengeModal(neu.dataset.fcnew, neu.dataset.name || "");
      return;
    }
    if (add) {
      const ab = $("#addFriendBtn");
      if (ab) ab.click();
      return;
    }
  });
  const fstart = $("#fcStartBtn");
  if (fstart) fstart.addEventListener("click", () => {
    if (!friendChallengeTarget) return;
    const sel = $("#fcHabit"), free = $("#fcHabitText");
    const habit = free && free.value.trim() || sel && sel.value || "";
    createFriendChallenge(friendChallengeTarget.id, habit, $("#fcDays").value, friendChallengeTarget.name);
  });
  if (typeof alarmSettings === "function") {
    const a1 = $("#alarmSwitch");
    if (a1) a1.addEventListener("click", () => {
      const al = alarmSettings();
      al.enabled = !al.enabled;
      save();
      renderRemindersTab();
      if (isNative()) nativeSync(true);
      toast(al.enabled ? "صوت المنبّه اتفعّل" : "صوت المنبّه اتقفل", "info");
    });
    const a2 = $("#fajrAdhanSwitch");
    if (a2) a2.addEventListener("click", () => {
      const al = alarmSettings();
      al.fajrAdhan = !al.fajrAdhan;
      save();
      renderRemindersTab();
      if (isNative()) nativeSync(true);
    });
    const a3 = $("#alarmTone");
    if (a3) a3.addEventListener("change", (e) => {
      alarmSettings().tone = e.target.value;
      save();
      if (isNative()) nativeSync(true);
    });
    const ap = $("#alarmPreview");
    if (ap) ap.addEventListener("click", () => alarmPreview($("#alarmTone").value));
  }
  if (typeof motivSettings === "function") {
    const ms = $("#motivSwitch");
    if (ms) ms.addEventListener("click", () => {
      const st = motivSettings();
      st.enabled = !st.enabled;
      save();
      renderRemindersTab();
      if (typeof renderMotivation === "function") renderMotivation();
      if (isNative()) nativeSync(true);
    });
    const mcs = $("#motivCheckSwitch");
    if (mcs) mcs.addEventListener("click", () => {
      const st = motivSettings();
      st.checkins = !st.checkins;
      save();
      renderRemindersTab();
      if (isNative()) nativeSync(true);
    });
    const cp = $("#cheerPresets");
    if (cp) cp.addEventListener("click", (e) => {
      const b = e.target.closest("[data-cheer]");
      if (b) sendCheer(CHEER_PRESETS[Number(b.dataset.cheer)]);
    });
    const cs = $("#cheerSendBtn");
    if (cs) cs.addEventListener("click", () => sendCheer($("#cheerText").value));
  }
  $("#darkSwitch").addEventListener("click", toggleTheme);
  $("#palettes").addEventListener("click", (e) => {
    const b = e.target.closest("[data-pal]");
    if (!b) return;
    state.settings.palette = b.dataset.pal;
    save();
    applyTheme();
    renderSettings();
    Object.keys(charts).forEach((k) => renderCategoryChart(k));
  });
  $("#methodSelect").addEventListener("change", (e) => {
    state.settings.method = Number(e.target.value);
    save();
    refreshPrayerTimes(true);
  });
  $("#citySelect").addEventListener("change", (e) => {
    const c = CITIES.find((x) => x.name === e.target.value);
    if (!c) return;
    state.settings.city = c.name;
    state.settings.lat = c.lat;
    state.settings.lng = c.lng;
    state.settings.cityLocked = true;
    save();
    renderSettings();
    refreshPrayerTimes(true);
  });
  $("#nameBtn").addEventListener("click", openProfileModal);
  $("#installBtn").addEventListener("click", installApp);
  $("#exportBtn").addEventListener("click", exportData);
  $("#importBtn").addEventListener("click", () => $("#importFile").click());
  const aib = $("#authImportBtn");
  if (aib) aib.addEventListener("click", () => $("#importFile").click());
  $("#importFile").addEventListener("change", (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) importData(f);
    e.target.value = "";
  });
  $("#resetBtn").addEventListener("click", resetAll);
  $("#fbConnectBtn").addEventListener("click", () => __async(this, null, function* () {
    if (!fb.ready) {
      openFirebaseModal();
      return;
    }
    if (!fb.user) {
      showAuthScreen(true);
      return;
    }
    openProfileModal();
  }));
  $("#syncNowBtn").addEventListener("click", () => __async(this, null, function* () {
    if (!fb.ready || !fb.user) {
      toast("اربط Firebase وسجّل دخول الأول", "error");
      return;
    }
    const pushed = yield pushToCloud();
    const pulled = yield pullCloud();
    toast(pushed || pulled ? "تمت المزامنة ✓" : "مفيش تغييرات", "success");
    renderSettings();
  }));
  $("#accountBtn").addEventListener("click", () => __async(this, null, function* () {
    if (fb.user) {
      yield fb.auth.signOut();
      toast("تم تسجيل الخروج", "info");
      renderAll();
      return;
    }
    if (currentAccount()) {
      openProfileModal();
      return;
    }
    showAuthScreen(true);
  }));
  $("#saveFbBtn").addEventListener("click", () => __async(this, null, function* () {
    const raw = $("#fbConfigInput").value.trim();
    try {
      const cfg = JSON.parse(raw);
      if (!cfg.apiKey || !cfg.projectId) throw new Error("ناقص apiKey أو projectId");
      localStorage.setItem(FB_KEY, JSON.stringify(cfg));
      closeModal("firebaseModal");
      const ok = yield initFirebase();
      renderAll();
      toast(ok ? "تم ربط Firebase ✓ سجّل دخولك" : "تم الحفظ — أعد تحميل الصفحة", ok ? "success" : "info");
      if (ok) showAuthScreen(true);
    } catch (e) {
      toast("الإعدادات غير صالحة — تأكد إنها JSON صحيح", "error");
    }
  }));
  $("#disconnectFbBtn").addEventListener("click", () => __async(this, null, function* () {
    localStorage.removeItem(FB_KEY);
    if (fb.auth && fb.user) {
      try {
        yield fb.auth.signOut();
      } catch (e) {
      }
    }
    fb = { ready: false, auth: null, db: null, user: null };
    closeModal("firebaseModal");
    renderAll();
    toast("تم فصل الربط", "info");
  }));
  $("#reminderCats").addEventListener("click", (e) => {
    const b = e.target.closest("[data-rcat]");
    if (!b) return;
    selectedReminderCat = b.dataset.rcat;
    renderReminderCats();
  });
  $("#reminderDays").addEventListener("click", (e) => {
    const b = e.target.closest("[data-day]");
    if (!b) return;
    const d = Number(b.dataset.day);
    selectedDays = selectedDays.includes(d) ? selectedDays.filter((x) => x !== d) : selectedDays.concat(d);
    renderReminderDays();
  });
  $("#reminderRepeat").addEventListener("change", (e) => {
    const v = e.target.value;
    $("#daysField").classList.toggle("hidden", v !== "weekly");
    $("#dateField").classList.toggle("hidden", v !== "once");
  });
  $("#fromPrayerBtn").addEventListener("click", () => {
    const cat = catOf(selectedReminderCat);
    const t = state.prayerCache && state.prayerCache.timings ? state.prayerCache.timings[cat.prayer] : null;
    if (!t) {
      toast("حدّث المواقيت الأول من الرئيسية", "error");
      return;
    }
    $("#reminderTime").value = t;
    toast("تم جلب وقت " + cat.name, "success");
  });
  $("#saveReminderBtn").addEventListener("click", saveReminderFromModal);
  $("#challengeCats").addEventListener("click", (e) => {
    const b = e.target.closest("[data-ccat]");
    if (!b) return;
    selectedChallengeCat = b.dataset.ccat;
    renderChallengeCats();
  });
  $("#saveChallengeBtn").addEventListener("click", saveChallengeFromModal);
  $("#saveNameBtn").addEventListener("click", () => {
    const v = $("#displayNameInput").value.trim();
    state.settings.displayName = v;
    save();
    renderAll();
    closeModal("profileModal");
    if (fb.user) updatePublicProfile();
    toast("تم حفظ الاسم ✓", "success");
  });
  $$("[data-close]").forEach((b) => b.addEventListener("click", closeAllModals));
  $$(".modal").forEach((m) => m.addEventListener("click", (e) => {
    if (e.target === m) m.classList.remove("open");
  }));
  $("#skipAuthBtn").addEventListener("click", () => {
    localStorage.setItem(SKIP_AUTH_KEY, "1");
    hideAuthScreen();
    renderAll();
  });
  $("#emailSignupBtn").addEventListener("click", () => {
    if (fb.ready) signupEmailCloud();
    else signupLocal();
  });
  $("#emailLoginBtn").addEventListener("click", () => {
    if (fb.ready) loginEmailCloud();
    else loginLocal();
  });
  $("#googleLoginBtn").addEventListener("click", () => {
    if (!fb.ready) {
      toast("اربط Firebase من الإعدادات الأول لتفعيل الدخول بجوجل", "error");
      return;
    }
    loginGoogleCloud();
  });
}
function openProfileModal() {
  $("#displayNameInput").value = state.settings.displayName || "";
  const acc = currentAccount();
  const area = $("#profileAuthArea");
  if (fb.ready && fb.user) {
    area.innerHTML = `<div class="banner">☁️ مربوط بالسحابة: ${esc(fb.user.email || fb.user.displayName || "")}</div>
      <button class="btn block" id="profileLogoutBtn">تسجيل الخروج من السحابة</button>`;
    $("#profileLogoutBtn").onclick = () => __async(this, null, function* () {
      yield fb.auth.signOut();
      closeModal("profileModal");
      renderAll();
    });
  } else if (fb.ready) {
    area.innerHTML = `<button class="btn primary block" id="profileGoogleBtn">الدخول بحساب Google وربط البيانات</button>
      <button class="btn block" id="profileEmailBtn" style="margin-top:8px">الدخول بالبريد</button>`;
    $("#profileGoogleBtn").onclick = () => __async(this, null, function* () {
      yield loginGoogleCloud();
      renderAll();
    });
    $("#profileEmailBtn").onclick = () => {
      closeModal("profileModal");
      showAuthScreen(true);
    };
  } else {
    area.innerHTML = `<div class="banner">☁️ اربط Firebase لمزامنة بياناتك بين الأجهزة${acc ? " — حسابك المحلي: " + esc(acc.email) : ""}</div>
      <button class="btn primary block" id="profileLinkBtn">ربط Firebase</button>
      ${acc ? '<button class="btn block" id="profileLogoutLocal" style="margin-top:8px">تسجيل الخروج من الحساب المحلي</button>' : ""}`;
    $("#profileLinkBtn").onclick = () => {
      closeModal("profileModal");
      openFirebaseModal();
    };
    const lo = $("#profileLogoutLocal");
    if (lo) lo.onclick = () => {
      closeModal("profileModal");
      logoutLocal();
    };
  }
  openModal("profileModal");
}
function openFirebaseModal() {
  const saved = localStorage.getItem(FB_KEY);
  $("#fbConfigInput").value = saved || JSON.stringify(DEFAULT_FB_CONFIG, null, 2);
  openModal("firebaseModal");
}
function init() {
  migratePremiumTheme();
  applyTheme();
  bindEvents();
  migrateLegacyOnce();
  renderAll();
  if (typeof achievementsCheck === "function") { try { achievementsCheck({ quiet: true }); } catch (e) { console.warn("achievements", e); } }
  const valid = ["home", "reminders", "challenges", "community", "journey", "stats", "settings"];
  const hash = (location.hash || "").replace("#", "");
  switchTab(valid.includes(hash) ? hash : "home");
  trackOpen();
  if (typeof checkForUpdate === "function") checkForUpdate(false);
  initFirebase().then((ok) => {
    renderAll();
    if (!ok) {
      if (!currentAccount()) showAuthScreen();
      return;
    }
    let waited = 0;
    const check = () => {
      if (fb.user || currentAccount()) {
        hideAuthScreen();
        return;
      }
      if (fb.authReady || waited >= 4e3) {
        showAuthScreen();
        return;
      }
      waited += 300;
      setTimeout(check, 300);
    };
    setTimeout(check, 300);
  });
  refreshPrayerTimes(false, true).catch(() => {
  });
  checkDueReminders();
  setInterval(checkDueReminders, 3e4);
  scheduleTriggers(false);
  initNativeBridge();
  if (typeof autoApplyShield === "function") autoApplyShield();
  if (typeof initGenderUi === "function") initGenderUi();
  if (typeof learnReminderTimes === "function") setTimeout(() => learnReminderTimes(false), 1500);
  if (typeof widgetSync === "function") setTimeout(widgetSync, 900);
  if (typeof refreshNudges === "function") setTimeout(refreshNudges, 2500);
  if (typeof renderNudgeBox === "function") setTimeout(renderNudgeBox, 2700);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      checkDueReminders();
      renderAll();
      if (typeof achievementsCheck === "function") { try { achievementsCheck({ quiet: true }); } catch (e) {} }
      if (typeof refreshCheers === "function") refreshCheers();
      if (typeof widgetSync === "function") widgetSync();
      if (typeof refreshNudges === "function") refreshNudges();
      if (typeof checkForUpdate === "function") checkForUpdate(false);
      if (isNative()) nativeSync(false);
    }
  });
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
