/* ==========================================================
   شخصيتي: متجر بيحوّل العملات لمعدات، والشخصية قوتها بتزيد
   ========================================================== */
const SHOP_SLOTS = [
  { id: 'weapon', name: 'سلاح', icon: 'sword', soon: true },
  { id: 'shield', name: 'درع', icon: 'shield', soon: true },
  { id: 'armor', name: 'واقي صدر', icon: 'armor', soon: true },
  { id: 'clothes', name: 'هدوم', icon: 'robe', soon: true },
  { id: 'head', name: 'رأس', icon: 'crown', soon: true }
];

const SHOP_CHARS = [
  { id: 'faris', name: 'الفارس', icon: 'shield', base: 40, price: 0, desc: 'البداية — متوازن ومحترم' },
  { id: 'saqr', name: 'الصقر', icon: 'eagle', base: 55, price: 150, desc: 'أسرع وأخف، قوة أعلى' },
  { id: 'najm', name: 'النجم', icon: 'spark', base: 70, price: 320, desc: 'لمعان في القتال' },
  { id: 'malik', name: 'الملك', icon: 'crown', base: 90, price: 650, desc: 'أقوى شخصية في اللعبة' }
];

const SHOP_ITEMS = [
  { id: 'w1', slot: 'weapon', name: 'عصا خشب', power: 4, price: 20, tier: 1 },
  { id: 'w2', slot: 'weapon', name: 'سيف فولاذي', power: 12, price: 65, tier: 2 },
  { id: 'w3', slot: 'weapon', name: 'رمح طويل', power: 17, price: 95, tier: 2 },
  { id: 'w4', slot: 'weapon', name: 'سيف ذهبي', power: 24, price: 160, tier: 3 },
  { id: 's1', slot: 'shield', name: 'درع خشب', power: 5, price: 25, tier: 1 },
  { id: 's2', slot: 'shield', name: 'ترس حديدي', power: 12, price: 70, tier: 2 },
  { id: 's3', slot: 'shield', name: 'ترس ملكي', power: 21, price: 170, tier: 3 },
  { id: 'a1', slot: 'armor', name: 'قميص قتال', power: 4, price: 18, tier: 1 },
  { id: 'a2', slot: 'armor', name: 'درع صدري', power: 11, price: 68, tier: 2 },
  { id: 'a3', slot: 'armor', name: 'درع فولاذي', power: 19, price: 155, tier: 3 },
  { id: 'c1', slot: 'clothes', name: 'عباءة', power: 3, price: 15, tier: 1 },
  { id: 'c2', slot: 'clothes', name: 'زي فرسان', power: 8, price: 45, tier: 2 },
  { id: 'c3', slot: 'clothes', name: 'زي ملكي', power: 15, price: 125, tier: 3 },
  { id: 'h1', slot: 'head', name: 'قبعة جلد', power: 3, price: 12, tier: 1 },
  { id: 'h2', slot: 'head', name: 'خوذة حديد', power: 9, price: 50, tier: 2 },
  { id: 'h3', slot: 'head', name: 'تاج', power: 18, price: 135, tier: 3 }
];

const SHOP_TIERS = [
  { min: 0, name: 'مبتدئ' },
  { min: 60, name: 'محارب' },
  { min: 100, name: 'فارس' },
  { min: 140, name: 'بطل' },
  { min: 180, name: 'أسطورة' }
];

function avatarState() {
  const a = state.avatar = state.avatar || {};
  if (!a.char) a.char = 'faris';
  if (!Array.isArray(a.owned)) a.owned = [];
  if (!Array.isArray(a.chars)) a.chars = ['faris'];
  if (!a.equipped || typeof a.equipped !== 'object') a.equipped = {};
  if (typeof a.best !== 'number') a.best = 0;
  if (!a.chars.includes(a.char)) a.chars.push(a.char);
  return a;
}
function shopChar(id) { return SHOP_CHARS.find(c => c.id === (id || avatarState().char)) || SHOP_CHARS[0]; }
function shopItem(id) { return SHOP_ITEMS.find(i => i.id === id) || null; }
function ownsItem(id) { return avatarState().owned.includes(id); }
function equippedIn(slot) { return avatarState().equipped[slot] || null; }
function avatarPower() {
  const a = avatarState();
  let p = shopChar(a.char).base;
  SHOP_SLOTS.forEach(s => { const it = shopItem(a.equipped[s.id]); if (it) p += it.power; });
  return p;
}
function avatarTier(power) {
  const p = power == null ? avatarPower() : power;
  let t = SHOP_TIERS[0];
  SHOP_TIERS.forEach(x => { if (p >= x.min) t = x; });
  return t;
}
function nextTier(power) {
  const p = power == null ? avatarPower() : power;
  return SHOP_TIERS.find(x => x.min > p) || null;
}

function shopIcon(name, size) {
  const s = size || 22;
  const p = {
    sword: '<path d="M14.5 3.5 20 3l-.5 5.5L9 19l-4-4z"/><path d="m6 16 2 2"/><path d="M4 20h4"/>',
    shield: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/>',
    armor: '<path d="M8 3h8l2 4-2 3v11H8V10L6 7z"/><path d="M10 11h4"/>',
    robe: '<path d="M9 3h6l3 6-2 12H8L6 9z"/><path d="M9 3c0 3 6 3 6 0"/>',
    crown: '<path d="M3 8l4 3 5-6 5 6 4-3-2 11H5z"/>',
    eagle: '<path d="M12 4c3 0 5 2 5 5l4 2-4 1c0 4-2 7-5 8-3-1-5-4-5-8l-4-1 4-2c0-3 2-5 5-5z"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5h5M9.5 14.5h5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    bolt: '<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',
    back: '<path d="M9 6l6 6-6 6"/>'
  }[name] || '';
  return '<svg class="ico-svg" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
}

function openAvatar() {
  const el = document.getElementById('avatarScreen');
  if (!el) return;
  renderAvatar();
  el.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeAvatar() {
  const el = document.getElementById('avatarScreen');
  if (el) el.classList.remove('open');
  document.body.style.overflow = '';
  if (typeof unmountAvatarSprite === 'function') unmountAvatarSprite();
  if (typeof unmountAvatar3D === 'function') unmountAvatar3D();
}

function renderAvatar() {
  const el = document.getElementById('avatarScreen');
  if (!el) return;
  const a = avatarState();
  const ch = shopChar();
  const power = avatarPower();
  const tier = avatarTier(power);
  const nt = nextTier(power);
  const coins = (typeof smartState === 'function' ? smartState().coins : 0) || 0;
  const lv = (typeof levelInfo === 'function') ? levelInfo() : { level: 1, into: 0, need: 100 };
  // الجسم بيتبني تدريجيًا: يبدأ رفيع ويوصل لأقصى عرض عند المستوى 12 تقريبًا
  const lvProg = ((lv.level || 1) - 1) + (lv.into || 0) / (lv.need || 150);
  const buildT = Math.max(0, Math.min(1, Math.pow(Math.min(lvProg, 18) / 12, 0.7)));
  const pct = nt ? Math.min(100, Math.round((power - tier.min) / Math.max(1, nt.min - tier.min) * 100)) : 100;

  const slots = SHOP_SLOTS.map(s => {
    const it = shopItem(a.equipped[s.id]);
    const soonTag = s.soon ? '<span class="slot-soon">قريبًا</span>' : '';
    return `<button class="slot ${it ? 'on' : ''} ${s.soon ? 'soon' : ''}" data-slot="${s.id}">
      <span class="slot-ic">${shopIcon(s.icon, 22)}</span>
      <span class="slot-name">${s.name}</span>
      <span class="slot-val">${s.soon ? 'لسه مش متاح' : (it ? it.name : 'فاضي')}</span>
      ${soonTag}
    </button>`;
  }).join('');

  const chars = SHOP_CHARS.map(c => {
    const owned = a.chars.includes(c.id);
    const active = a.char === c.id;
    return `<button class="char-card ${active ? 'on' : ''} ${owned ? '' : 'locked'}" data-char="${c.id}">
      <span class="char-ic">${shopIcon(c.icon, 24)}</span>
      <span class="char-name">${c.name}</span>
      <span class="char-base">قوة ${c.base}</span>
      ${owned ? `<span class="char-tag">${active ? 'مختار' : 'اختاره'}</span>` : `<span class="char-price">${shopIcon('coin', 12)} ${c.price}</span>`}
    </button>`;
  }).join('');

  const shop = SHOP_SLOTS.map(s => {
    const items = SHOP_ITEMS.filter(i => i.slot === s.id);
    const rows = items.map(it => {
      const owned = ownsItem(it.id);
      const eq = a.equipped[it.slot] === it.id;
      const btn = s.soon
        ? `<span class="shop-btn soon">قريبًا</span>`
        : eq
          ? `<button class="shop-btn eq" data-equip="${it.id}" title="شيله">مُجهّز ✓</button>`
          : owned
            ? `<button class="shop-btn use" data-equip="${it.id}">تجهيز</button>`
            : `<button class="shop-btn buy" data-buy="${it.id}">${shopIcon('coin', 13)} ${it.price}</button>`;
      return `<div class="shop-row ${eq ? 'equipped' : ''}">
        <span class="shop-ic">${shopIcon(s.icon, 20)}</span>
        <span class="shop-main"><b>${it.name}</b><small>+${it.power} قوة</small></span>
        ${btn}
      </div>`;
    }).join('');
    return `<div class="shop-group ${s.soon ? 'soon' : ''}"><div class="shop-group-head">${shopIcon(s.icon, 15)} ${s.name}${s.soon ? ' <span class="soon-chip">قريبًا</span>' : ''}</div>${rows}</div>`;
  }).join('');

  el.innerHTML = `
    <div class="av-top">
      <button class="av-back" data-av-close aria-label="رجوع">${shopIcon('back', 22)}</button>
      <div class="av-title">شخصيتي</div>
      <div class="av-coins">${shopIcon('coin', 15)} <b>${coins}</b></div>
    </div>

    <div class="av-hero glass">
      <div class="av-topline">
        <span class="av-lv">مستوى <b class="num">${lv.level}</b></span>
        <span class="av-tier-chip">${tier.name}</span>
        <span class="av-pw"><b class="num">${power}</b> قوة</span>
      </div>
      <div class="av-stage" id="avStage">
        <div class="av-fallback">
          <div class="av-fb-halo"></div>
          <div class="av-fb-char">${shopIcon(ch.icon, 88)}</div>
          <div class="av-fb-tier">${tier.name}</div>
        </div>
        <div class="av-hint"><span>اسحب لتدوير الشخصية</span></div>
      </div>
      <div class="av-barp"><div class="av-bar"><i style="width:${pct}%"></i></div>
        <div class="av-next">${nt ? `باقي ${nt.min - power} قوة وتوصل «${nt.name}»` : 'وصلت أعلى رتبة 🏆'}</div>
      </div>
    </div>

    <div class="av-sec"><div class="av-sec-head">المعدات</div><div class="slots">${slots}</div></div>

    <div class="av-sec"><div class="av-sec-head">الشخصيات</div><div class="chars">${chars}</div></div>

    <div class="av-sec"><div class="av-sec-head">المتجر <span>اشتري بالعملات اللي كسبتها</span></div>${shop}</div>
    <div class="av-foot">العملات بتتجمع من العادات والمهام والتحديات — كل ما تكمّل أكتر، معدات أقوى.</div>`;

  el.querySelectorAll('[data-av-close]').forEach(b => b.addEventListener('click', closeAvatar));
  el.querySelectorAll('[data-buy]').forEach(b => b.addEventListener('click', () => buyItem(b.dataset.buy)));
  el.querySelectorAll('[data-equip]').forEach(b => b.addEventListener('click', () => equipItem(b.dataset.equip)));
  el.querySelectorAll('[data-char]').forEach(b => b.addEventListener('click', () => pickChar(b.dataset.char)));
  const stage = document.getElementById('avStage');
  if (stage) {
    const st = {
      gender: state.settings.gender,
      equipped: a.equipped,
      charId: a.char,
      build: buildT,
      level: lv.level || 1
    };
    let mounted = false;
    if (typeof mountAvatarSprite === 'function') mounted = mountAvatarSprite(stage, st);
    if (!mounted && typeof mountAvatar3D === 'function') mounted = mountAvatar3D(stage, st);
    if (!mounted) stage.classList.add('av3d-off');
  }
  el.querySelectorAll('[data-slot]').forEach(b => b.addEventListener('click', () => {
    const g = el.querySelector('.shop-group');
    if (g) g.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }));
}

function afterAvatarChange(beforePower) {
  const a = avatarState();
  const power = avatarPower();
  if (power > (a.best || 0)) a.best = power;
  save();
  renderAvatar();
  if (beforePower != null && power > beforePower) {
    const t0 = avatarTier(beforePower), t1 = avatarTier(power);
    if (t1.min > t0.min) {
      toast('وصلت رتبة «' + t1.name + '» 🎉', 'success');
      if (typeof celebrate === 'function') celebrate(true);
    } else {
      toast('+' + (power - beforePower) + ' قوة ⚡', 'success');
    }
  }
  if (typeof renderCoins === 'function') renderCoins();
}

function buyItem(id) {
  const it = shopItem(id);
  if (!it) return;
  const a = avatarState();
  if (ownsItem(id)) return equipItem(id);
  const s = smartState();
  if ((s.coins || 0) < it.price) {
    toast('محتاج ' + (it.price - (s.coins || 0)) + ' عملة كمان 🪙', 'info');
    return;
  }
  const before = avatarPower();
  if (typeof coinsAdd === 'function') coinsAdd(-it.price, null);
  a.owned.push(id);
  a.equipped[it.slot] = id;
  afterAvatarChange(before);
  toast('اشتريت ' + it.name + ' وجهزته ✓', 'success');
}

function equipItem(id) {
  const it = shopItem(id);
  if (!it || !ownsItem(id)) return;
  const a = avatarState();
  const before = avatarPower();
  if (a.equipped[it.slot] === id) {
    delete a.equipped[it.slot];
    afterAvatarChange(before);
    toast('شلت ' + it.name, 'info');
    return;
  }
  a.equipped[it.slot] = id;
  afterAvatarChange(before);
}

function pickChar(id) {
  const c = SHOP_CHARS.find(x => x.id === id);
  if (!c) return;
  const a = avatarState();
  if (!a.chars.includes(id)) {
    const s = smartState();
    if ((s.coins || 0) < c.price) {
      toast('الشخصية دي محتاجة ' + (c.price - (s.coins || 0)) + ' عملة كمان', 'info');
      return;
    }
    const before = avatarPower();
    if (typeof coinsAdd === 'function') coinsAdd(-c.price, null);
    a.chars.push(id);
    a.char = id;
    afterAvatarChange(before);
    toast('فتحت ' + c.name + ' ✓', 'success');
    return;
  }
  const before = avatarPower();
  a.char = id;
  afterAvatarChange(before);
  toast(c.name + ' بقى شخصيتك', 'info');
}

document.addEventListener('DOMContentLoaded', () => {
  const el = document.getElementById('avatarScreen');
  if (el) el.addEventListener('click', e => { if (e.target === el) closeAvatar(); });
});
