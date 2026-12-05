/* ==========================================================
   شاشة «النهاردة»: الحلقة اليومية
   العادة المستحقة دلوقتي + الفاضي النهاردة + الحلقة + مهمة اليوم
   + XP والمستوى + خريطة السنة
   ========================================================== */
const XP_PER_LEVEL = 150;

const MISSIONS = [
  { id: 'three', text: 'خلّص ٣ عادات النهاردة', bonus: 5, need: 3 },
  { id: 'all', text: 'خلّص كل عادات النهاردة', bonus: 10, need: 0 },
  { id: 'before_noon', text: 'علّم عادة قبل الضهر', bonus: 5, need: 1 },
  { id: 'two_before_noon', text: 'خلّص عادتين قبل الضهر', bonus: 8, need: 2 },
  { id: 'keep_streak', text: 'حافظ على سلسلتك: عادة واحدة على الأقل', bonus: 3, need: 1 },
  { id: 'weakest', text: 'متغيبش عن أضعف عادة عندك النهاردة', bonus: 6, need: 1 }
];

function todayKey() { return todayStr(); }
function activeReminders() { return state.reminders.filter(r => r.enabled !== false); }
function dueOn(ds) {
  const dow = new Date(ds + 'T00:00:00').getDay();
  return activeReminders().filter(r => {
    if (r.repeat === 'weekly') return (r.days || []).includes(dow);
    if (r.repeat === 'once') return r.date === ds;
    return true;
  });
}
function doneOn(ds) {
  return activeReminders().filter(r => r.done && r.done[ds]);
}

/* ---------- XP والمستوى ---------- */
function xpTotal() { return state.stats.totalPoints || 0; }
function levelInfo() {
  const xp = xpTotal();
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const into = xp % XP_PER_LEVEL;
  return { xp, level, into, need: XP_PER_LEVEL, pct: Math.round(into / XP_PER_LEVEL * 100) };
}
function checkLevelUp(prevXp) {
  const before = Math.floor((prevXp || 0) / XP_PER_LEVEL) + 1;
  const now = levelInfo();
  if (now.level > before) {
    if (typeof celebrate === 'function') celebrate(true);
    toast('طلع للمستوى ' + now.level + ' 🎉', 'success');
    if (typeof coinsAdd === 'function') coinsAdd(10, 'مستوى جديد');
    return true;
  }
  return false;
}

/* ---------- مهمة اليوم ---------- */
function missionToday() {
  const d = new Date();
  const date = todayStr();
  const sm = smartState();
  // المهمة بتتثبت أول ما تفتح التطبيق في اليوم، ومبتتغيرش بعد كده
  let m = null;
  if (sm.missionOfDay && sm.missionOfDay.date === date) {
    m = MISSIONS.find(x => x.id === sm.missionOfDay.id) || null;
  }
  if (!m) {
    // مهام «قبل الضهر» مش بتنزل بعد ما الضهر يعدّي عشان تفضل قابلة للتنفيذ
    const hour = d.getHours();
    const pool = MISSIONS.filter(x => (x.id === 'before_noon' || x.id === 'two_before_noon') ? hour < 12 : true);
    const seed = Number(date.replace(/-/g, ''));
    m = pool[(seed + d.getDay()) % pool.length];
    sm.missionOfDay = { date, id: m.id };
    try { save(); } catch (e) { /* ignore */ }
  }
  const total = dueOn(date).length;
  return Object.assign({}, m, { total, date });
}
function missionProgress(m) {
  const today = todayStr();
  const done = doneOn(today).length;
  const hist = (state.history || []).filter(h => h.date === today);
  const beforeNoon = hist.filter(h => h.at && new Date(h.at).getHours() < 12).length;
  switch (m.id) {
    case 'all': return { cur: done, need: Math.max(1, m.total) };
    case 'before_noon': return { cur: beforeNoon, need: 1 };
    case 'two_before_noon': return { cur: beforeNoon, need: 2 };
    case 'weakest': {
      const c = weakestReminder();
      if (!c) return { cur: 0, need: 1 };
      return { cur: (c.done && c.done[today]) ? 1 : 0, need: 1 };
    }
    case 'keep_streak': return { cur: done >= 1 ? 1 : 0, need: 1 };
    default: return { cur: done, need: m.need || 1 };
  }
}
function missionClaimed() {
  const s = smartState();
  return s.missionClaim && s.missionClaim.date === todayStr() ? s.missionClaim : null;
}
function missionCheck() {
  const m = missionToday();
  const p = missionProgress(m);
  if (p.cur < p.need) return false;
  if (missionClaimed()) return false;
  const s = smartState();
  s.missionClaim = { date: todayStr(), id: m.id };
  if (typeof coinsAdd === 'function') coinsAdd(m.bonus, 'مهمة اليوم ✓');
  if (typeof celebrate === 'function') celebrate(false);
  toast('خلصت مهمة اليوم: ' + m.text, 'success');
  save();
  return true;
}

function weakestReminder() {
  const list = activeReminders();
  if (!list.length) return null;
  let worst = null;
  list.forEach(r => {
    const n = Object.keys(r.done || {}).length;
    if (!worst || n < worst.n) worst = { r, n };
  });
  return worst ? worst.r : null;
}

/* ---------- العادة المستحقة دلوقتي ---------- */
function dueNowReminder() {
  const today = todayStr();
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const list = dueOn(today).filter(r => !(r.done && r.done[today]));
  if (!list.length) return null;
  let best = null, bestDiff = 1e9;
  list.forEach(r => {
    const t = typeof timeToMin === 'function' ? timeToMin(r.time) : null;
    if (t === null) return;
    const diff = Math.abs(t - nowMin);
    if (diff < bestDiff) { bestDiff = diff; best = r; }
  });
  if (!best) best = list[0];
  return { reminder: best, late: bestDiff !== 1e9 && (typeof timeToMin === 'function' ? timeToMin(best.time) : 0) < nowMin, minutes: bestDiff };
}

/* ---------- خريطة السنة ---------- */
function heatmapHtml() {
  const counts = {};
  (state.history || []).forEach(h => { if (h.date) counts[h.date] = (counts[h.date] || 0) + 1; });
  const rest = state.restDays || {};
  const cells = [];
  const today = new Date();
  const start = new Date(today);
  start.setDate(start.getDate() - 364);
  // نبدأ من أول أسبوع كامل (السبت في مصر بداية الأسبوع مش مهم للشكل، بنستخدم الأحد)
  const shift = start.getDay();
  start.setDate(start.getDate() - shift);
  const cur = new Date(start);
  let guard = 0;
  while (cur <= today && guard++ < 380) {
    const ds = todayStr(cur);
    const n = counts[ds] || 0;
    const lvl = n === 0 ? 0 : n === 1 ? 1 : n === 2 ? 2 : n <= 4 ? 3 : 4;
    const title = ds + ' · ' + (n ? n + ' إنجاز' : (rest[ds] ? 'يوم راحة' : 'مفيش'));
    cells.push('<i class="hm-c' + lvl + (rest[ds] && !n ? ' hm-rest' : '') + '" title="' + title + '"></i>');
    cur.setDate(cur.getDate() + 1);
  }
  return '<div class="heatmap">' + cells.join('') + '</div>' +
    '<div class="hm-legend"><span>أقل</span><i class="hm-c0"></i><i class="hm-c1"></i><i class="hm-c2"></i><i class="hm-c3"></i><i class="hm-c4"></i><span>أكتر</span></div>';
}

/* ---------- أيقونات SVG ---------- */
function icon(name, size) {
  const s = size || 20;
  const p = {
    coin: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5h5M9.5 14.5h5"/>',
    xp: '<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',
    fire: '<path d="M12 3c3 3.5 5 6 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2.5-5 .5 1 1.5 2 2.5 2 .5-2 .5-4 0-6z"/>',
    check: '<path d="M4 12.5 9 17.5 20 6.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3.5 2"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
    shield: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
    gift: '<path d="M4 10h16v9H4zM3 7h18v3H3zM12 7v12"/>',
    chart: '<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',
    home: '<path d="M4 11 12 4l8 7v9H4z"/>',
    users: '<circle cx="9" cy="9" r="3"/><path d="M3 20c0-3 2.5-5 6-5s6 2 6 5"/><circle cx="17.5" cy="10" r="2.5"/><path d="M15 20c0-2 1-3.5 3-4"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>'
  }[name] || '';
  return '<svg class="ico-svg" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
}

/* ---------- رسم الشاشة ---------- */
function renderToday() {
  const box = document.getElementById('todayScreen');
  if (!box) return;
  const today = todayStr();
  const due = dueOn(today);
  const done = doneOn(today);
  const left = Math.max(0, due.length - done.length);
  const pct = due.length ? Math.round(done.length / due.length * 100) : 0;
  const lv = levelInfo();
  const now = dueNowReminder();
  const mission = missionToday();
  const mp = missionProgress(mission);
  const claimed = missionClaimed();
  const coins = smartState().coins || 0;
  const name = (state.settings.displayName || '').trim();
  const dateTxt = new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

  let nowHtml = '';
  if (now) {
    const r = now.reminder;
    const cat = catOf(r.categoryId);
    nowHtml = `
      <div class="now-card glass">
        <div class="now-top">
          <span class="now-label">${now.late ? 'مستنية من شوية' : 'دورها دلوقتي'}</span>
          <span class="now-time">${icon('clock', 14)} ${fmtTime12(r.time)}</span>
        </div>
        <div class="now-main">
          <div class="now-emoji">${cat.icon}</div>
          <div class="now-text">
            <div class="now-title">${esc(r.title || cat.name)}</div>
            <div class="now-sub">${esc(cat.name)}${now.late ? ' · فات ميعادها' : ''}</div>
          </div>
          <button class="now-check" data-today-check="${r.id}" aria-label="تم">${icon('check', 22)}</button>
        </div>
      </div>`;
  } else {
    nowHtml = `
      <div class="now-card glass done">
        <div class="now-main">
          <div class="now-emoji">🎉</div>
          <div class="now-text">
            <div class="now-title">خلصت كل حاجة النهاردة</div>
            <div class="now-sub">استمتع بالباقي، وبكرة نبدأ من جديد</div>
          </div>
        </div>
      </div>`;
  }

  const leftChips = due.filter(r => !(r.done && r.done[today])).slice(0, 6).map(r => {
    const c = catOf(r.categoryId);
    return `<button class="chip-habit" data-today-check="${r.id}"><span>${c.icon}</span>${esc((r.title || c.name).slice(0, 18))}<b>${fmtTime12(r.time)}</b></button>`;
  }).join('');

  box.innerHTML = `
    <div class="today-head">
      <div>
        <div class="today-hi">${name ? 'يا ' + esc(name) : 'يا بطل'}</div>
        <div class="today-date">${esc(dateTxt)}</div>
      </div>
      <button class="level-chip" id="levelChipBtn" aria-label="مستواك">
        <span class="lv-num">${lv.level}</span>
        <span class="lv-label">مستوى</span>
      </button>
    </div>

    <div class="today-focus glass">
      <div class="ring-wrap">
        <svg class="ring" viewBox="0 0 120 120" width="132" height="132" aria-hidden="true">
          <circle class="ring-bg" cx="60" cy="60" r="52" />
          <circle class="ring-fg" cx="60" cy="60" r="52" stroke-dasharray="${(2 * Math.PI * 52).toFixed(1)}" stroke-dashoffset="${(2 * Math.PI * 52 * (1 - pct / 100)).toFixed(1)}" />
        </svg>
        <div class="ring-center">
          <div class="ring-pct">${pct}%</div>
          <div class="ring-sub">${done.length} من ${due.length || 0}</div>
        </div>
      </div>
      <div class="focus-side">
        <div class="focus-left">${left ? leftWord(left) + ' النهاردة' : 'يومك كامل'}</div>
        <div class="stat-row">
          <span class="stat-pill">${icon('fire', 15)} ${state.stats.currentStreak || 0} يوم</span>
          <span class="stat-pill">${icon('xp', 15)} <span class="num">${lv.xp}</span> نقطة</span>
        </div>
        <button class="coins-cta" id="todayRewardsBtn">${icon('coin', 16)} <b>${coins}</b> عملة <span>مكافآتي ›</span></button>
      </div>
    </div>

    ${nowHtml}

    <div class="mission glass">
      <div class="mission-head">${icon('target', 16)} <span>مهمة اليوم</span><b class="mission-bonus">+${mission.bonus} 🪙</b></div>
      <div class="mission-text">${esc(mission.text)}</div>
      <div class="mission-bar"><i style="width:${Math.min(100, Math.round(mp.cur / Math.max(1, mp.need) * 100))}%"></i></div>
      <div class="mission-foot">${claimed ? 'خلصتها ✓ استلمت المكافأة' : (mp.cur + ' من ' + mp.need)}</div>
    </div>

    ${typeof pillarsHtml === 'function' ? pillarsHtml() : ''}

    <div class="xp-strip glass">
      <div class="xp-top"><span>المستوى ${lv.level}</span><span><b class="num">${lv.into}</b> من <b class="num">${lv.need}</b> نقطة</span></div>
      <div class="xp-bar"><i style="width:${lv.pct}%"></i></div>
      <div class="xp-hint">باقي <b class="num">${lv.need - lv.into}</b> نقطة وتطلع للمستوى <b class="num">${lv.level + 1}</b></div>
    </div>

    ${leftChips ? `<div class="left-strip"><div class="strip-title">فاضل النهاردة</div><div class="chips">${leftChips}</div></div>` : ''}`;

  box.querySelectorAll('[data-today-check]').forEach(b => b.addEventListener('click', () => {
    toggleReminderDone(b.dataset.todayCheck);
    const el = b.closest('.now-card') || b;
    if (el && el.animate) {
      el.animate([{ transform: 'scale(1)' }, { transform: 'scale(.96)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1.2)' });
    }
  }));
  if (typeof bindPillars === 'function') bindPillars(box);
  const rb = document.getElementById('todayRewardsBtn');
  if (rb) rb.addEventListener('click', () => {
    if (typeof openAvatar === 'function') openAvatar();
    else if (typeof openRewardsModal === 'function') openRewardsModal();
  });
  const lc = document.getElementById('levelChipBtn');
  if (lc) lc.addEventListener('click', () => { switchTab('stats'); setTimeout(() => { const h = document.getElementById('heatmapBox'); if (h) h.scrollIntoView({ block: 'center' }); }, 250); });
}

function renderHeatmap() {
  const box = document.getElementById('heatmapBox');
  if (box) box.innerHTML = heatmapHtml();
}

/* ---------- تنبيهات على مدار اليوم ---------- */
function leftWord(n) {
  if (n === 1) return 'فاضلك عادة واحدة';
  if (n === 2) return 'فاضلك عادتين';
  if (n >= 3 && n <= 10) return 'فاضلك ' + n + ' عادات';
  return 'فاضلك ' + n + ' عادة';
}
function remainingNudgeSetting() {
  const s = state.settings.remainingNudge = Object.assign({ enabled: true, time: '17:00' }, state.settings.remainingNudge || {});
  return s;
}
function remainingNudgeOccurrences(horizon) {
  const cfg = remainingNudgeSetting();
  const out = [];
  if (!cfg.enabled) return out;
  const [h, m] = (cfg.time || '17:00').split(':').map(Number);
  const now = Date.now();
  for (let i = 0; i < (horizon || 21); i++) {
    const d = new Date(); d.setDate(d.getDate() + i); d.setHours(h, m, 0, 0);
    if (d.getTime() <= now + 2000) continue;
    const ds = todayStr(d);
    const left = dueOn(ds).filter(r => !(r.done && r.done[ds])).length;
    if (!left) continue;
    out.push({
      when: d.getTime(),
      title: '⏳ فاضل من يومك',
      body: leftWord(left) + ' النهاردة — لسه فيه وقت تخلّصهم',
      channel: 'habits'
    });
  }
  return out;
}

/* ---------- أيقونات التنقل الحقيقية بدل الإيموجي ---------- */
function upgradeNavIcons() {
  const map = { home: 'home', reminders: 'bell', challenges: 'target', community: 'users', stats: 'chart', settings: 'gear' };
  document.querySelectorAll('.nav-btn').forEach(btn => {
    const key = map[btn.dataset.tab];
    const span = btn.querySelector('.ni');
    if (key && span) span.innerHTML = icon(key, 20);
  });
}
document.addEventListener('DOMContentLoaded', () => {
  upgradeNavIcons();
  setTimeout(() => { try { renderToday(); renderHeatmap(); } catch (e) {} }, 300);
});
