/* ==========================================================
   تقرير الأسبوع: أقوى يوم، أضعف يوم، العادة اللي بتفوتك، والسلسلة
   ========================================================== */
const WEEK_DAY_NAMES = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

function weeklySettings() {
  return (state.settings.weekly = Object.assign({ enabled: true, day: 0, time: '20:00' }, state.settings.weekly || {}));
}
function weeklyRange(offsetWeeks) {
  const out = [];
  const shift = (offsetWeeks || 0) * 7;
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i - shift);
    out.push(todayStr(d));
  }
  return out;
}
function weeklyDayName(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return WEEK_DAY_NAMES[d.getDay()] || '';
}
function weeklyPointsFor(days) {
  const map = {};
  days.forEach(d => { map[d] = 0; });
  state.history.forEach(h => { if (map[h.date] !== undefined) map[h.date] += h.points || 0; });
  return map;
}
/* العادة اللي بتتفوّت أكتر خلال آخر 4 أسابيع */
function weeklySkippedHabit() {
  const days = [];
  for (let i = 0; i < 28; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d);
  }
  let worst = null;
  state.reminders.forEach(r => {
    if (r.enabled === false) return;
    let expected = 0, done = 0;
    days.forEach(d => {
      const ds = todayStr(d);
      const dow = d.getDay();
      if (r.repeat === 'weekly' && !(r.days || []).includes(dow)) return;
      if (r.repeat === 'once' && r.date !== ds) return;
      expected++;
      if (r.done && r.done[ds]) done++;
    });
    if (expected < 3) return;
    const rate = done / expected;
    const skipped = expected - done;
    if (!worst || (skipped > worst.skipped && rate < 0.85) || (rate < worst.rate - 0.15)) {
      worst = { title: r.title || catOf(r.categoryId).name, rate, skipped, expected, done };
    }
  });
  return worst;
}
function weeklyReport() {
  const days = weeklyRange(0);
  const pts = weeklyPointsFor(days);
  const ordered = days.slice().sort((a, b) => (pts[b] - pts[a]) || (a < b ? 1 : -1));
  const strong = ordered[0];
  const weak = ordered[ordered.length - 1];
  const prevDays = weeklyRange(1);
  const prevPts = weeklyPointsFor(prevDays);
  const thisTotal = days.reduce((s, d) => s + pts[d], 0);
  const prevTotal = prevDays.reduce((s, d) => s + pts[d], 0);
  const activeDays = days.filter(d => pts[d] > 0).length;
  const skipped = weeklySkippedHabit();
  const streakNow = state.stats.currentStreak || 0;
  const streakBest = state.stats.longestStreak || 0;
  return { days, pts, strong, weak, thisTotal, prevTotal, activeDays, skipped, streakNow, streakBest };
}
function weeklyLine(r) {
  const diff = r.thisTotal - r.prevTotal;
  const parts = [];
  if (diff > 0) parts.push('أحسن من الأسبوع اللي فات بـ ' + diff + ' نقطة');
  else if (diff < 0) parts.push('أقل من الأسبوع اللي فات بـ ' + Math.abs(diff) + ' نقطة — أسبوع جديد وفرصة جديدة');
  else parts.push('نفس مستوى الأسبوع اللي فات');
  if (r.activeDays >= 5) parts.push('والتزامك ثابت');
  else if (r.activeDays <= 2) parts.push('خلّينا نزوّد يوم واحد الأسبوع الجاي');
  const line = parts.join('، ');
  return line.charAt(0).toUpperCase() + line.slice(1) + '.';
}
function weeklySummaryLine(r) {
  const strongName = weeklyDayName(r.strong);
  const skipped = r.skipped ? r.skipped.title : '';
  let s = 'أقوى يوم ' + strongName + ' (' + r.pts[r.strong] + ' نقطة)';
  if (skipped) s += '، وأكتر حاجة بتفوتك: ' + skipped;
  s += '، سلسلتك ' + r.streakNow + ' يوم.';
  return s;
}
function renderWeeklyReport() {
  const box = $('#weeklyReport');
  if (!box) return;
  if (!weeklySettings().enabled) { box.innerHTML = '<div class="empty">تقرير الأسبوع مقفول — تقدر تفتحه من الإعدادات</div>'; return; }
  const r = weeklyReport();
  const skipped = r.skipped;
  box.innerHTML = `
    <div class="wk-card">
      <div class="wk-top">
        <div>
          <div class="wk-title">تقرير الأسبوع</div>
          <div class="wk-sub">${r.activeDays} من 7 أيام فيها إنجاز</div>
        </div>
        <div class="wk-score">${r.thisTotal}<span>نقطة</span></div>
      </div>
      <div class="wk-grid">
        <div class="wk-cell good"><span>أقوى يوم</span><b>${esc(weeklyDayName(r.strong))}</b><i>${r.pts[r.strong]} نقطة</i></div>
        <div class="wk-cell bad"><span>أضعف يوم</span><b>${esc(weeklyDayName(r.weak))}</b><i>${r.pts[r.weak]} نقطة</i></div>
        <div class="wk-cell"><span>السلسلة</span><b>${r.streakNow} 🔥</b><i>أطول سلسلة ${r.streakBest}</i></div>
        <div class="wk-cell"><span>بتفوتك</span><b>${skipped ? esc(skipped.title) : 'مفيش'}</b><i>${skipped ? 'فوّتتها ' + skipped.skipped + ' من ' + skipped.expected + ' يوم' : 'التزام كامل'}</i></div>
      </div>
      <div class="wk-line">${esc(weeklyLine(r))}</div>
    </div>`;
}
/* إشعار أسبوعي (اختياري) — الأحد 8 مساءً افتراضيًا */
function weeklyOccurrences(now) {
  const s = weeklySettings();
  const out = [];
  if (!s.enabled) return out;
  const [h, m] = (s.time || '20:00').split(':').map(Number);
  for (let w = 0; w < 4; w++) {
    const d = new Date();
    const delta = ((s.day - d.getDay()) + 7) % 7;
    d.setDate(d.getDate() + delta + w * 7);
    d.setHours(h, m, 0, 0);
    if (d.getTime() <= now + 60000) continue;
    const r = weeklyReport();
    out.push({
      when: d.getTime(),
      title: '📊 تقرير الأسبوع',
      body: weeklySummaryLine(r),
      channel: 'habits'
    });
  }
  return out;
}
