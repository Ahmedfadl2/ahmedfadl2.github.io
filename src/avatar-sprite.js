/* ==========================================================
   شخصية السبايت: صور أنمي مرتّبة، بتتدوّر بالسحب
   ستة زوايا × تلات أجسام (رفيع / رياضي / عضلي)

   ملاحظة مهمة: كل التنسيقات الحرجة بتتحط inline من هنا، مش
   معتمدة على styles.css، عشان لو نسخة الـ CSS على الجهاز قديمة
   الشخصية تظهر برضه.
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
  loaded: false,
  watchdog: 0
};

const SPR_VER = '13';
function sprUrl(build, angle, bust, clothes) {
  if (clothes) return './art/char-clothed/' + clothes + '-' + build + '-' + angle + '.webp' + (bust ? '?v=' + SPR_VER : '');
  return './art/char/' + build + '-' + angle + '.webp' + (bust ? '?v=' + SPR_VER : '');
}

// ===== طبقة المعدات: كل خانة صورة مستقلة فوق/تحت الجسم =====
const SPR_GEAR = ['weapon', 'shield', 'armor', 'head'];
const SPR_GPREFIX = { weapon: 'w', shield: 's', armor: 'a', head: 'h' };
// الزوايا اللي السلاح فيها ورا الجسم: الصورة بتتحط تحت الجسم عشان يتقص
const SPR_BEHIND = { back: 1, 'side-right': 1, '3q-right': 1 };

function sprGearUrl(slot, item, build, angle) {
  return './art/gear/' + SPR_GPREFIX[slot] + '-' + item + '-' + build + '-' + angle + '.webp?v=' + SPR_VER;
}

function sprGearImg(slot, item, build, angle, i) {
  const img = document.createElement('img');
  img.alt = '';
  img.decoding = 'async';
  img.draggable = false;
  img.setAttribute('data-angle', String(i));
  sprStyle(img, {
    position: 'absolute', left: '50%', bottom: '0', height: '100%', width: 'auto',
    transform: 'translateX(-50%)', opacity: i === 0 ? '1' : '0',
    transition: 'opacity .1s linear', pointerEvents: 'none', userSelect: 'none'
  });
  img.onerror = function () { img.style.display = 'none'; };
  img.src = sprGearUrl(slot, item, build, angle);
  return img;
}

function sprGearLayer(eq, build) {
  const back = document.createElement('div');
  const front = document.createElement('div');
  [back, front].forEach(function (w) {
    sprStyle(w, { position: 'absolute', left: '0', right: '0', bottom: '12px', height: '306px', pointerEvents: 'none' });
  });
  SPR_GEAR.forEach(function (slot) {
    const item = eq && eq[slot];
    if (!item) return;
    SPR_ANGLES.forEach(function (a, i) {
      const host = (slot === 'weapon' && SPR_BEHIND[a]) ? back : front;
      host.appendChild(sprGearImg(slot, item, build, a, i));
    });
  });
  return { back: back, front: front };
}

function sprBuildFor(t) {
  const v = Math.max(0, Math.min(1, t || 0));
  return v < 0.42 ? 'lean' : (v < 0.78 ? 'athletic' : 'muscular');
}

function sprStyle(el, o) {
  for (const k in o) el.style[k] = o[k];
  return el;
}

function sprMakeWrap(build, clothes) {
  const wrap = document.createElement('div');
  wrap.className = 'spr-body';
  sprStyle(wrap, {
    position: 'absolute', left: '0', right: '0', bottom: '12px', height: '306px',
    transition: 'opacity .3s ease', opacity: '1'
  });
  SPR_ANGLES.forEach(function (a, i) {
    const img = document.createElement('img');
    img.alt = '';
    img.decoding = 'async';
    img.draggable = false;
    sprStyle(img, {
      position: 'absolute', left: '50%', bottom: '0', height: '100%', width: 'auto',
      transform: 'translateX(-50%)', opacity: i === 0 ? '1' : '0',
      transition: 'opacity .1s linear', pointerEvents: 'none', userSelect: 'none'
    });
    img.onload = function () { SPR.loaded = true; };
    img.onerror = function () {
      // محاولة تانية ببارامتر مختلف: بيفلت من أي نسخة قديمة متكاشة غلط
      if (!img.getAttribute('data-retried')) {
        img.setAttribute('data-retried', '1');
        img.src = sprUrl(build, a, true, clothes);
      } else {
        img.setAttribute('data-failed', '1');
        try {
          localStorage.setItem('sprDiag', JSON.stringify({
            at: new Date().toISOString(), src: img.src, ua: navigator.userAgent,
            reason: 'image error after retry'
          }));
        } catch (e) {}
      }
    };
    img.src = sprUrl(build, a, false, clothes);
    wrap.appendChild(img);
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
  if (SPR.root) {
    const gear = SPR.root.querySelectorAll('img[data-angle]');
    for (let i = 0; i < gear.length; i++) {
      const k = +gear[i].getAttribute('data-angle');
      gear[i].style.opacity = k === i0 ? String(1 - f) : (k === i1 ? String(f) : '0');
    }
  }
}

function sprSetBuild(build) {
  if (!SPR.root || build === SPR.build) return;
  SPR.build = build;
  const next = sprMakeWrap(build);
  SPR.root.appendChild(next);
  const old = SPR.wrap;
  SPR.wrap = next;
  next.style.opacity = '0';
  requestAnimationFrame(function () { next.style.opacity = '1'; });
  if (old) setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); }, 320);
  sprPaint();
}

function sprPedestal() {
  const ped = document.createElement('div');
  sprStyle(ped, { position: 'absolute', left: '50%', bottom: '0', transform: 'translateX(-50%)', width: '250px', height: '84px' });
  const glow = document.createElement('i');
  sprStyle(glow, {
    position: 'absolute', left: '50%', bottom: '6px', transform: 'translateX(-50%)',
    width: '210px', height: '44px', borderRadius: '50%',
    background: 'radial-gradient(50% 50% at 50% 50%, rgba(16,185,129,.5), rgba(16,185,129,0) 70%)',
    filter: 'blur(2px)'
  });
  const disc = document.createElement('i');
  sprStyle(disc, {
    position: 'absolute', left: '50%', bottom: '14px', transform: 'translateX(-50%)',
    width: '196px', height: '38px', borderRadius: '50%',
    background: 'linear-gradient(180deg, rgba(6,78,59,.95), rgba(2,44,34,.95))',
    boxShadow: '0 0 0 1px rgba(110,231,183,.35), 0 -6px 18px rgba(16,185,129,.28) inset'
  });
  const ring = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  ring.setAttribute('viewBox', '0 0 240 240');
  ring.setAttribute('aria-hidden', 'true');
  sprStyle(ring, {
    position: 'absolute', left: '50%', bottom: '-26px', transform: 'translateX(-50%)',
    width: '250px', height: '250px', opacity: '.85',
    animation: 'sprSpin 42s linear infinite'
  });
  ring.innerHTML = '<circle cx="120" cy="120" r="104" fill="none" stroke="rgba(110,231,183,.55)" stroke-width="2" stroke-dasharray="10 14"/>' +
    '<circle cx="120" cy="120" r="92" fill="none" stroke="rgba(52,211,153,.28)" stroke-width="1.4" stroke-dasharray="3 9"/>';
  ped.appendChild(glow); ped.appendChild(disc); ped.appendChild(ring);
  return ped;
}

function sprStaticFallback() {
  // صورة ثابتة بدل ما الشاشة تفضل فاضية
  if (!SPR.stage) return false;
  const stage = SPR.stage;
  const img = document.createElement('img');
  img.alt = '';
  sprStyle(img, {
    position: 'absolute', left: '50%', bottom: '26px', transform: 'translateX(-50%)',
    height: '290px', width: 'auto', pointerEvents: 'none'
  });
  img.src = sprUrl(SPR.build || 'lean', 'front', true);
  img.onerror = function () { img.style.display = 'none'; };
  stage.appendChild(img);
  return true;
}

function sprFallbackBack() {
  // لو الصور ماوصلتش: نرجع للمجسم القديم، ولو هو كمان مش شغال نرجّع الكارت القديم
  if (!SPR.stage) return;
  const stage = SPR.stage;
  unmountAvatarSprite();
  let ok = false;
  if (typeof mountAvatar3D === 'function') {
    try { ok = mountAvatar3D(stage, SPR.lastState || {}); } catch (e) { ok = false; }
  }
  if (!ok) stage.classList.remove('av3d-on');
}

function sprMount(container, state3d) {
  if (!container) return false;
  const gender = state3d && state3d.gender === 'female' ? 'female' : 'male';
  unmountAvatarSprite();

  SPR.lastState = state3d || {};
  SPR.stage = container;
  SPR.gender = gender;
  SPR.angle = 0;
  SPR.loaded = false;

  const root = document.createElement('div');
  root.className = 'spr-root';
  sprStyle(root, { position: 'absolute', left: '0', top: '0', right: '0', bottom: '0', display: 'block', pointerEvents: 'none' });

  let build = sprBuildFor(state3d && state3d.build);
  if (gender === 'female') build = 'f-' + build;
  SPR.build = build;
  const eq = (state3d && state3d.equipped) || {};
  SPR.wrap = sprMakeWrap(build, eq.clothes);
  const gear = sprGearLayer(eq, build);
  root.appendChild(sprPedestal());
  root.appendChild(gear.back);
  root.appendChild(SPR.wrap);
  root.appendChild(gear.front);

  SPR.root = root;
  container.appendChild(root);
  container.classList.add('av3d-on');
  sprPaint();
  sprBind(container);

  // حرس: لو مفيش ولا صورة اتحمّلت بعد ٢.٥ ثانية، منسيبش الشاشة فاضية
  clearTimeout(SPR.watchdog);
  SPR.watchdog = setTimeout(function () {
    if (!SPR.loaded) {
      try {
        localStorage.setItem('sprDiag', JSON.stringify({
          at: new Date().toISOString(), ua: navigator.userAgent, reason: 'watchdog: no image loaded'
        }));
      } catch (e) {}
      if (!sprStaticFallback()) sprFallbackBack();
    }
  }, 2500);
  return true;
}

function sprBind(container) {
  const PX_PER_STEP = 78;
  let startX = 0, startAngle = 0;

  function down(e) {
    if (e.button != null && e.button !== 0) return;
    SPR.drag = { id: e.pointerId };
    startX = e.clientX;
    startAngle = SPR.angle;
    container.classList.add('grabbing');
    if (container.setPointerCapture) { try { container.setPointerCapture(e.pointerId); } catch (err) {} }
  }
  function move(e) {
    if (!SPR.drag || SPR.drag.id !== e.pointerId) return;
    const dx = e.clientX - startX;
    SPR.angle = startAngle + dx / PX_PER_STEP;
    sprPaint();
    if (Math.abs(dx) > 3 && e.cancelable) e.preventDefault();
  }
  function up(e) {
    if (!SPR.drag || SPR.drag.id !== e.pointerId) return;
    SPR.drag = null;
    container.classList.remove('grabbing');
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
}

function mountAvatarSprite(container, state3d) {
  return sprMount(container, state3d);
}

function unmountAvatarSprite() {
  clearTimeout(SPR.watchdog);
  if (SPR.root && SPR.root.parentNode) SPR.root.parentNode.removeChild(SPR.root);
  SPR.root = null;
  SPR.wrap = null;
  SPR.drag = null;
  SPR.stage = null;
}

if (typeof window !== 'undefined') {
  window.mountAvatarSprite = mountAvatarSprite;
  window.unmountAvatarSprite = unmountAvatarSprite;
  window.sprUpdate = sprUpdate;
}
