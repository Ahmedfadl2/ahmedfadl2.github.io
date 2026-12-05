/* ==========================================================
   شخصية السبايت: صور أنمي مرسومة بتتدوّر بالسحب
   ستة زوايا × تلات أجسام (رفيع / رياضي / عضلي)
   ========================================================== */
const SPR_ANGLES = ['front', '3q-left', 'side-left', 'back', 'side-right', '3q-right'];
const SPR_BUILDS = ['lean', 'athletic', 'muscular'];

const SPR = {
  root: null,
  stage: null,
  build: null,
  gender: 'male',
  angle: 0,
  drag: null,
  wrap: null,
  gearWrap: null,
  gear: null,
  equipped: null
};

function sprUrl(build, angle) { return './art/char/' + build + '-' + angle + '.webp'; }
function sprBuildFor(t) {
  const v = Math.max(0, Math.min(1, t || 0));
  return v < 0.42 ? 'lean' : (v < 0.78 ? 'athletic' : 'muscular');
}

function sprMakeWrap(build) {
  const wrap = document.createElement('div');
  wrap.className = 'spr-body';
  SPR_ANGLES.forEach(function (a, i) {
    const img = document.createElement('img');
    img.src = sprUrl(build, a);
    img.alt = '';
    img.decoding = 'async';
    img.draggable = false;
    img.style.opacity = i === 0 ? '1' : '0';
    wrap.appendChild(img);
  });
  return wrap;
}

const SPR_SLOTS = ['weapon', 'shield', 'armor', 'clothes', 'head'];

function sprGearSlots() {
  const eq = SPR.equipped || {};
  return SPR_SLOTS.filter(function (s) { return !!eq[s]; });
}

function sprMakeGearWrap() {
  const wrap = document.createElement('div');
  wrap.className = 'spr-gear';
  const slots = sprGearSlots();
  const build = SPR.build || 'lean';
  SPR_ANGLES.forEach(function (a, i) {
    const col = document.createElement('div');
    col.className = 'spr-gcol';
    col.style.opacity = i === 0 ? '1' : '0';
    slots.forEach(function (slot) {
      const img = document.createElement('img');
      img.src = './art/char/gear-' + slot + '-' + build + '-' + a + '.webp';
      img.alt = '';
      img.decoding = 'async';
      img.draggable = false;
      img.onerror = function () { img.style.visibility = 'hidden'; };
      col.appendChild(img);
    });
    wrap.appendChild(col);
  });
  return wrap;
}

function sprPaint() {
  if (!SPR.wrap) return;
  const n = SPR_ANGLES.length;
  const a = ((SPR.angle % n) + n) % n;
  const i0 = Math.floor(a);
  const f = a - i0;
  const i1 = (i0 + 1) % n;
  const layers = SPR.wrap.children;
  for (let i = 0; i < layers.length; i++) {
    layers[i].style.opacity = i === i0 ? String(1 - f) : (i === i1 ? String(f) : '0');
  }
  if (SPR.gearWrap) {
    const g = SPR.gearWrap.children;
    for (let i = 0; i < g.length; i++) {
      g[i].style.opacity = i === i0 ? String(1 - f) : (i === i1 ? String(f) : '0');
    }
  }
}

function sprSetBuild(build) {
  if (!SPR.root || build === SPR.build) return;
  SPR.build = build;
  const next = sprMakeWrap(build);
  SPR.root.appendChild(next);
  // الصورة القديمة تتلاشى
  const old = SPR.wrap;
  SPR.wrap = next;
  next.style.opacity = '0';
  requestAnimationFrame(function () { next.style.opacity = '1'; });
  if (old) setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); }, 320);

  if (SPR.gear) {
    const gnext = sprMakeGearWrap();
    SPR.root.appendChild(gnext);
    const gold = SPR.gearWrap;
    SPR.gearWrap = gnext;
    gnext.style.opacity = '0';
    requestAnimationFrame(function () { gnext.style.opacity = '1'; });
    if (gold) setTimeout(function () { if (gold.parentNode) gold.parentNode.removeChild(gold); }, 320);
  }
  sprPaint();
}

function sprSetGear(on) {
  if (!SPR.root) return;
  if (on === !!SPR.gear) return;
  if (!on) {
    SPR.gear = false;
    if (SPR.gearWrap) {
      const g = SPR.gearWrap;
      SPR.gearWrap = null;
      g.style.opacity = '0';
      setTimeout(function () { if (g.parentNode) g.parentNode.removeChild(g); }, 320);
    }
    sprPaint();
    return;
  }
  // نتأكد إن صورة المعدات موجودة قبل ما نضيفها
  const probe = new Image();
  probe.onload = function () { if (SPR.root && !SPR.gear) { SPR.gear = true; sprAddGearWrap(); } };
  probe.onerror = function () { SPR.gearMissing = true; };
  const sl = sprGearSlots();
  if (!sl.length) return;
  probe.src = './art/char/gear-' + sl[0] + '-' + (SPR.build || 'lean') + '-' + SPR_ANGLES[0] + '.webp';
}

function sprAddGearWrap() {
  if (!SPR.root || SPR.gearWrap) return;
  SPR.gearWrap = sprMakeGearWrap();
  SPR.gearWrap.style.opacity = '0';
  SPR.root.appendChild(SPR.gearWrap);
  requestAnimationFrame(function () { if (SPR.gearWrap) SPR.gearWrap.style.opacity = '1'; });
  sprPaint();
}

function sprMount(container, state3d) {
  if (!container) return false;
  const gender = state3d && state3d.gender === 'female' ? 'female' : 'male';
  if (gender === 'female') return false; // جسم الأنثى لسه بالمجسم ثلاثي الأبعاد
  unmountAvatarSprite();

  const root = document.createElement('div');
  root.className = 'spr-root';
  root.innerHTML = '<div class="spr-pedestal"><i class="spr-glow"></i><i class="spr-disc"></i>' +
    '<svg class="spr-runes" viewBox="0 0 240 240" aria-hidden="true">' +
    '<circle cx="120" cy="120" r="104" fill="none" stroke="rgba(110,231,183,.55)" stroke-width="2" stroke-dasharray="10 14"/>' +
    '<circle cx="120" cy="120" r="92" fill="none" stroke="rgba(52,211,153,.28)" stroke-width="1.4" stroke-dasharray="3 9"/>' +
    '</svg></div>';

  SPR.stage = container;
  SPR.root = root;
  SPR.gender = gender;
  SPR.angle = 0;
  SPR.build = null;
  SPR.gear = null;
  SPR.gearWrap = null;

  const build = sprBuildFor(state3d && state3d.build);
  SPR.build = build;
  SPR.wrap = sprMakeWrap(build);
  root.appendChild(SPR.wrap);

  container.appendChild(root);
  container.classList.add('av3d-on');
  sprPaint();
  sprBind(container);
  SPR.equipped = null;
  return true;
}

function sprBind(container) {
  const PX_PER_STEP = 78;
  let startX = 0, startAngle = 0, moved = false;

  function down(e) {
    if (e.button != null && e.button !== 0) return;
    SPR.drag = { id: e.pointerId };
    startX = e.clientX;
    startAngle = SPR.angle;
    moved = false;
    container.classList.add('grabbing');
    if (container.setPointerCapture) { try { container.setPointerCapture(e.pointerId); } catch (err) {} }
  }
  function move(e) {
    if (!SPR.drag || SPR.drag.id !== e.pointerId) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 3) moved = true;
    SPR.angle = startAngle + dx / PX_PER_STEP;
    sprPaint();
    if (moved && e.cancelable) e.preventDefault();
  }
  function up(e) {
    if (!SPR.drag || SPR.drag.id !== e.pointerId) return;
    SPR.drag = null;
    container.classList.remove('grabbing');
    // يثبت على أقرب زاوية لو قريب منها
    const n = SPR_ANGLES.length;
    const a = ((SPR.angle % n) + n) % n;
    const near = Math.round(a);
    if (Math.abs(a - near) < 0.12) SPR.angle = near;
    sprPaint();
  }
  container.addEventListener('pointerdown', down);
  container.addEventListener('pointermove', move, { passive: false });
  container.addEventListener('pointerup', up);
  container.addEventListener('pointercancel', up);
}

function sprUpdate(state3d) {
  if (!SPR.root || !state3d) return;
  sprSetBuild(sprBuildFor(state3d.build));
  SPR.equipped = null;
}

function mountAvatarSprite(container, state3d) {
  return sprMount(container, state3d);
}

function unmountAvatarSprite() {
  if (SPR.root && SPR.root.parentNode) SPR.root.parentNode.removeChild(SPR.root);
  SPR.root = null;
  SPR.wrap = null;
  SPR.gearWrap = null;
  SPR.gear = null;
  SPR.drag = null;
  SPR.stage = null;
}

if (typeof window !== 'undefined') {
  window.mountAvatarSprite = mountAvatarSprite;
  window.unmountAvatarSprite = unmountAvatarSprite;
  window.sprUpdate = sprUpdate;
}
