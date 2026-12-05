/* ==========================================================
   v2.7.0 — الركن البدني والركن الديني
   عمودين يوميين: تمارين بمستويات صعوبة، وتحديات دينية بتتجدد كل يوم
   ========================================================== */

const PHYS_TIERS = [
  { id: 'beginner', name: 'مبتدئ', mult: 1 },
  { id: 'mid', name: 'متوسط', mult: 1.8 },
  { id: 'pro', name: 'احترافي', mult: 3 }
];

const PHYS_MOVES = [
  { id: 'push', name: 'ضغط', unit: 'عدة', base: 10, points: 12, icon: '💪' },
  { id: 'pull', name: 'عقلة', unit: 'عدة', base: 3, points: 14, icon: '🏋️' },
  { id: 'run', name: 'جري', unit: 'دقيقة', base: 10, points: 12, icon: '🏃' },
  { id: 'jump', name: 'نط في المكان', unit: 'عدة', base: 50, points: 10, icon: '🤸' },
  { id: 'squat', name: 'سكوات', unit: 'عدة', base: 15, points: 12, icon: '🦵' },
  { id: 'plank', name: 'بلانك', unit: 'ثانية', base: 30, points: 10, icon: '🧘' },
  { id: 'abs', name: 'بطن', unit: 'عدة', base: 15, points: 12, icon: '🔥' },
  { id: 'burpee', name: 'بربي', unit: 'عدة', base: 5, points: 14, icon: '⚡' }
];

const DEEN_POOL = [
  { id: 'quran', name: 'اقرأ صفحتين قرآن', points: 12, icon: '📖' },
  { id: 'tasbeeh', name: 'سبحان الله ١٠٠ مرة', points: 10, icon: '📿' },
  { id: 'istighfar', name: 'استغفار ١٠٠ مرة', points: 10, icon: '🤲' },
  { id: 'salawat', name: 'الصلاة على النبي ١٠٠ مرة', points: 10, icon: '💚' },
  { id: 'dua_morning', name: 'أدعية الصباح', points: 10, icon: '🌤️' },
  { id: 'dua_evening', name: 'أدعية المساء', points: 10, icon: '🌙' },
  { id: 'duha', name: 'صلاة الضحى', points: 14, icon: '🕌' },
  { id: 'kahf', name: 'جزء من سورة الكهف', points: 14, icon: '📗' }
];

function pillarsState() {
  if (!state.pillars || typeof state.pillars !== 'object') state.pillars = {};
  const p = state.pillars;
  if (!p.tier) p.tier = 'beginner';
  if (!p.phys || typeof p.phys !== 'object') p.phys = {};
  if (!p.deen || typeof p.deen !== 'object') p.deen = {};
  return p;
}

function physTierId() { return pillarsState().tier; }
function physTier() { return PHYS_TIERS.find(t => t.id === physTierId()) || PHYS_TIERS[0]; }

function physSetTier(id) {
  if (!PHYS_TIERS.some(t => t.id === id)) return;
  pillarsState().tier = id;
  save();
  renderToday();
  toast('المستوى بقى ' + physTier().name, 'success');
}

/* اختيار ثابت لليوم: نفس التمارين طول اليوم وبتتغير بكرة */
function pillarSeed(date) {
  let h = 0;
  for (let i = 0; i < date.length; i++) h = (h * 31 + date.charCodeAt(i)) % 100000;
  return h;
}

function pickDaily(list, date, n) {
  const out = [];
  const used = {};
  let seed = pillarSeed(date);
  while (out.length < Math.min(n, list.length)) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    const idx = seed % list.length;
    if (used[idx]) continue;
    used[idx] = true;
    out.push(list[idx]);
  }
  return out;
}

function physReps(move, tier) {
  const raw = move.base * tier.mult;
  if (raw >= 30) return Math.round(raw / 5) * 5;
  return Math.max(1, Math.round(raw));
}

function physToday() {
  const date = todayStr();
  const st = pillarsState();
  const tier = physTier();
  const doneMap = st.phys[date] || {};
  return pickDaily(PHYS_MOVES, date, 3).map(m => ({
    id: m.id,
    name: m.name,
    unit: m.unit,
    icon: m.icon,
    points: m.points,
    reps: physReps(m, tier),
    done: !!doneMap[m.id]
  }));
}

function deenToday() {
  const date = todayStr();
  const st = pillarsState();
  const doneMap = st.deen[date] || {};
  return pickDaily(DEEN_POOL, date, 3).map(m => ({
    id: m.id,
    name: m.name,
    icon: m.icon,
    points: m.points,
    done: !!doneMap[m.id]
  }));
}

function pillarToggle(kind, id) {
  const date = todayStr();
  const st = pillarsState();
  const bucket = kind === 'phys' ? st.phys : st.deen;
  const map = bucket[date] || (bucket[date] = {});
  const isDone = !!map[id];
  const prevPoints = state.stats.totalPoints || 0;
  const key = `p_${kind}_${id}_${date}`;
  if (isDone) {
    delete map[id];
    removeHistory(key);
    if (typeof coinsAdd === 'function') coinsAdd(-2, '');
    toast('اتشال من النهاردة', 'info');
  } else {
    map[id] = true;
    const item = (kind === 'phys' ? physToday() : deenToday()).find(x => x.id === id);
    const pts = item ? item.points : 10;
    const label = kind === 'phys' ? 'تمرين' : 'تحدي ديني';
    addHistory({ key, date, points: pts, reason: `${label}: ${item ? item.name : id}`, categoryId: kind });
    if (typeof coinsAdd === 'function') coinsAdd(2, '');
    toast(`${plus(pts)} نقطة 🪙 +2`, 'success');
    if (typeof checkLevelUp === 'function') checkLevelUp(prevPoints);
  }
  save();
  renderToday();
}

function physTierHtml() {
  const cur = physTierId();
  return PHYS_TIERS.map(t => `
    <button class="tier-btn${t.id === cur ? ' on' : ''}" data-phys-tier="${t.id}">
      <span class="tier-name">${t.name}</span>
      <span class="tier-mult">×${t.mult}</span>
    </button>`).join('');
}

function pillarRow(kind, it) {
  return `
    <button class="pillar-row${it.done ? ' done' : ''}" data-pillar="${kind}" data-pillar-id="${it.id}">
      <span class="pillar-ic">${it.icon}</span>
      <span class="pillar-body">
        <span class="pillar-name">${it.name}</span>
        <span class="pillar-meta">${it.reps != null ? `${it.reps} ${it.unit}` : 'النهاردة بس'} · +${it.points} نقطة</span>
      </span>
      <span class="pillar-check">${it.done ? '✓' : ''}</span>
    </button>`;
}

function pillarsHtml() {
  const phys = physToday();
  const deen = deenToday();
  const physDone = phys.filter(x => x.done).length;
  const deenDone = deen.filter(x => x.done).length;
  return `
    <div class="pillar glass" id="physPillar">
      <div class="pillar-head">
        <span class="pillar-title">💪 الركن البدني</span>
        <span class="pillar-count">${physDone}/${phys.length}</span>
      </div>
      <div class="tier-row">${physTierHtml()}</div>
      <div class="pillar-list">${phys.map(it => pillarRow('phys', it)).join('')}</div>
      <div class="pillar-foot">مستوى ${physTier().name} — تقدر تغيّره في أي وقت</div>
    </div>
    <div class="pillar glass" id="deenPillar">
      <div class="pillar-head">
        <span class="pillar-title">🕌 الركن الديني</span>
        <span class="pillar-count">${deenDone}/${deen.length}</span>
      </div>
      <div class="pillar-list">${deen.map(it => pillarRow('deen', it)).join('')}</div>
      <div class="pillar-foot">بتتجدد كل يوم — اللي يفوت مش بيتحسب</div>
    </div>`;
}

function bindPillars(root) {
  if (!root) return;
  root.querySelectorAll('[data-phys-tier]').forEach(b => b.addEventListener('click', () => physSetTier(b.dataset.physTier)));
  root.querySelectorAll('[data-pillar]').forEach(b => b.addEventListener('click', () => pillarToggle(b.dataset.pillar, b.dataset.pillarId)));
}
