/* ==========================================================
   شخصيتي 3D — عارض الشخصية (three.js محلي، بدون CDN)
   ========================================================== */
const AV3D = {
  ok: false,
  failed: false,
  renderer: null,
  scene: null,
  camera: null,
  root: null,          // مجموعة الشخصية
  bodyGroup: null,
  equipGroup: null,
  pedestal: null,
  canvas: null,
  container: null,
  raf: 0,
  yaw: 0,
  targetYaw: 0,
  dragging: false,
  lastX: 0,
  idleSince: 0,
  lastT: 0,
  mounted: false,
  key: ''              // بصمة الحالة المرسومة
};

function av3dSupported() {
  if (AV3D.ok) return true;
  if (AV3D.failed) return false;
  if (typeof THREE === 'undefined') { AV3D.failed = true; return false; }
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl');
    if (!gl) { AV3D.failed = true; return false; }
    return true;
  } catch (e) { AV3D.failed = true; return false; }
}

/* ---------- مواد ---------- */
function avMat(color, opts) {
  const o = opts || {};
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness: o.rough == null ? 0.72 : o.rough,
    metalness: o.metal == null ? 0.08 : o.metal,
    emissive: new THREE.Color(o.emissive || 0x000000),
    emissiveIntensity: o.emissiveIntensity == null ? 1 : o.emissiveIntensity,
    flatShading: !!o.flat
  });
}

function av3dInit() {
  if (AV3D.renderer) return true;
  if (!av3dSupported()) return false;
  try {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
    camera.position.set(0, 1.04, 3.2);
    camera.lookAt(0, 0.9, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    // إضاءة
    scene.add(new THREE.HemisphereLight(0xb6f7e0, 0x0c2c24, 1.55));

    const key = new THREE.DirectionalLight(0xf6fffc, 2.9);
    key.position.set(2.2, 4.2, 2.8);
    key.castShadow = true;
    key.shadow.mapSize.set(512, 512);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 12;
    key.shadow.camera.left = -2;
    key.shadow.camera.right = 2;
    key.shadow.camera.top = 3;
    key.shadow.camera.bottom = -1;
    key.shadow.bias = -0.0012;
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x8b5cf6, 2.4);
    rim.position.set(-2.6, 2.4, -2.4);
    scene.add(rim);

    const fill = new THREE.PointLight(0x4ce9b2, 2.7, 7, 2);
    fill.position.set(-1.3, 1.15, 1.7);
    scene.add(fill);

    const front = new THREE.DirectionalLight(0xe6fff5, 1.7);
    front.position.set(0.6, 1.9, 3.2);
    scene.add(front);

    // أرضية داكنة ناعمة
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(3.2, 48),
      new THREE.MeshStandardMaterial({ color: 0x061a15, roughness: 1, metalness: 0 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    scene.add(floor);

    // قاعدة
    const pedestal = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.84, 0.14, 40), avMat(0x0d2a22, { rough: 0.55, metal: 0.35 }));
    base.position.y = 0.07;
    base.castShadow = true; base.receiveShadow = true;
    pedestal.add(base);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.04, 40), avMat(0x14453a, { rough: 0.4, metal: 0.5 }));
    top.position.y = 0.16;
    top.receiveShadow = true;
    pedestal.add(top);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.63, 0.012, 8, 64),
      new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x34d399, emissiveIntensity: 1.6, roughness: 0.3 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.185;
    pedestal.add(ring);
    scene.add(pedestal);

    AV3D.scene = scene;
    AV3D.camera = camera;
    AV3D.renderer = renderer;
    AV3D.pedestal = pedestal;
    AV3D.canvas = renderer.domElement;
    AV3D.canvas.className = 'av3d-canvas';
    AV3D.ok = true;
    return true;
  } catch (e) {
    AV3D.failed = true;
    return false;
  }
}

/* ---------- بناء الشخصية ---------- */
function av3dLimb(len, r1, r2, mat) {
  const g = new THREE.CylinderGeometry(r2, r1, len, 8, 1);
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true;
  return m;
}

function av3dBuildBody(gender) {
  const female = gender === 'female';
  const grp = new THREE.Group();

  const skin = avMat(female ? 0xe6c3a2 : 0xd3ae8c, { rough: 0.9 });
  const cloth = avMat(0x17453a, { rough: 0.82 });
  const dark = avMat(0x0c241e, { rough: 0.75 });
  const hair = avMat(0x111e19, { rough: 0.6 });
  const ink = avMat(0x08120f, { rough: 0.4 });
  const rune = new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x2fd39a, emissiveIntensity: 1.6, roughness: 0.35 });

  // حوض + أرجل
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(female ? 0.32 : 0.35, 0.2, 0.21), dark);
  pelvis.position.y = 0.8; pelvis.castShadow = true;
  grp.add(pelvis);

  const hipX = female ? 0.095 : 0.105;
  [-1, 1].forEach(s => {
    const leg = new THREE.Group();
    const thigh = av3dLimb(0.34, female ? 0.077 : 0.084, 0.066, cloth);
    thigh.position.y = -0.17;
    const shin = av3dLimb(0.32, 0.063, 0.05, dark);
    shin.position.y = -0.5;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.2), dark);
    foot.position.set(0, -0.69, 0.045); foot.castShadow = true;
    leg.add(thigh, shin, foot);
    leg.position.set(s * hipX, 0.79, 0);
    grp.add(leg);
  });

  // جسم
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(female ? 0.2 : 0.232, female ? 0.165 : 0.188, 0.46, 14, 1),
    cloth
  );
  torso.position.y = 1.08; torso.castShadow = true;
  grp.add(torso);

  // كتفين مدورين
  const shoulderW = female ? 0.195 : 0.235;
  [-1, 1].forEach(s => {
    const delt = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), cloth);
    delt.position.set(s * (shoulderW - 0.008), 1.285, 0);
    delt.scale.set(1, 0.92, 1.02);
    delt.castShadow = true;
    grp.add(delt);
  });

  // رقبة + راس
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 0.1, 8), skin);
  neck.position.y = 1.37; grp.add(neck);

  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.138, 1), skin);
  head.position.y = 1.5; head.scale.set(1, 1.08, 0.96); head.castShadow = true;
  grp.add(head);

  // عيون + فم عشان الوش يبان
  [-1, 1].forEach(s => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.021, 10, 8), ink);
    e.position.set(s * 0.05, 1.482, 0.128);
    e.scale.set(1, 1.2, 0.55);
    grp.add(e);
  });
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.009, 0.012), avMat(0x8d5f4a, { rough: 0.9 }));
  mouth.position.set(0, 1.437, 0.126);
  grp.add(mouth);

  // شعر
  const hairGrp = new THREE.Group();
  if (female) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.152, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.54), hair);
    cap.position.y = 1.5; cap.castShadow = true;
    hairGrp.add(cap);
    const back = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 12), hair);
    back.position.set(0, 1.47, -0.055); back.scale.set(1.06, 1.02, 0.9); back.castShadow = true;
    hairGrp.add(back);
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.06, 0.5, 10), hair);
    tail.position.set(0, 1.28, -0.11); tail.castShadow = true;
    hairGrp.add(tail);
    [-1, 1].forEach(s => {
      const strand = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.26, 0.08), hair);
      strand.position.set(s * 0.118, 1.44, 0.035);
      strand.rotation.z = s * 0.1;
      hairGrp.add(strand);
    });
  } else {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.153, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), hair);
    cap.position.y = 1.5; cap.castShadow = true;
    hairGrp.add(cap);
    const back = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), hair);
    back.position.set(0, 1.465, -0.062); back.scale.set(1.06, 1, 0.85); back.castShadow = true;
    hairGrp.add(back);
  }
  grp.add(hairGrp);

  // أذرع (مجموعات عشان المعدات تتعلق بيها)
  const arms = {};
  [-1, 1].forEach(s => {
    const side = s < 0 ? 'left' : 'right';
    const arm = new THREE.Group();
    const upper = av3dLimb(0.27, 0.068, 0.056, cloth);
    upper.position.y = -0.135;
    const lower = av3dLimb(0.25, 0.056, 0.048, dark);
    lower.position.y = -0.385;
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.1, 0.07), skin);
    hand.position.y = -0.545; hand.castShadow = true;
    arm.add(upper, lower, hand);
    arm.position.set(s * (shoulderW + 0.028), 1.26, 0);
    arm.rotation.z = s * 0.08;
    grp.add(arm);
    arms[side] = arm;
  });

  // زخرفة مضيئة على الصدر
  const runeBar = new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), rune);
  runeBar.position.set(0, 1.16, 0.21);
  runeBar.scale.set(0.7, 1.1, 0.35);
  grp.add(runeBar);

  return { group: grp, arms, torso, head, skin, cloth, dark, hair, hairGrp, rune, female, shoulderW };
}

/* ---------- المعدات ---------- */
function av3dBuildEquip(item, body, slot) {
  const steel = avMat(0x74988b, { rough: 0.42, metal: 0.35 });
  const gold = avMat(0xc9a24a, { rough: 0.34, metal: 0.5 });
  const glow = new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x34d399, emissiveIntensity: 1.8, roughness: 0.3 });
  const strap = avMat(0x22302a, { rough: 0.88 });
  const t = item ? item.tier : 1;
  const mat = t >= 3 ? gold : steel;
  const g = new THREE.Group();

  if (slot === 'weapon') {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 0.016), mat);
    blade.position.y = 0.35;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.043, 0.12, 4), mat);
    tip.position.y = 0.69; tip.rotation.y = Math.PI / 4;
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.55, 0.019), glow);
    edge.position.y = 0.34;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.036, 0.05), mat);
    guard.position.y = 0.07;
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.17, 8), strap);
    grip.position.y = -0.03;
    const pommel = new THREE.Mesh(new THREE.IcosahedronGeometry(0.033, 0), glow);
    pommel.position.y = -0.13;
    [blade, tip, edge, guard, grip, pommel].forEach(m => { m.castShadow = true; g.add(m); });
    g.position.set(0.05, -0.5, 0.055);
    g.rotation.set(0, 0.28, -0.5);
    body.arms.right.add(g);
    body.arms.right.rotation.z = 0.5;
    body.arms.right.rotation.x = 0;
  } else if (slot === 'shield') {
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.032, 6), mat);
    sh.rotation.x = Math.PI / 2; sh.rotation.z = Math.PI / 6; sh.castShadow = true;
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 8), glow);
    boss.position.z = 0.036; boss.scale.z = 0.55;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.178, 0.011, 6, 6), glow);
    rim.position.z = 0.018;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.03), strap);
    arm.position.set(0.02, 0, -0.05);
    [sh, boss, rim].forEach(m => { m.castShadow = true; g.add(m); });
    g.add(arm);
    g.position.set(-0.055, -0.3, 0.135);
    g.rotation.set(0, -0.62, 0.08);
    body.arms.left.add(g);
    body.arms.left.rotation.z = -0.3;
    body.arms.left.rotation.x = -0.06;
  } else if (slot === 'armor') {
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.262, 0.222, 0.42, 12, 1, true), mat);
    chest.position.y = 1.12; chest.castShadow = true;
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.252, 0.218, 0.3, 14, 1, true, -0.95, 1.9), mat);
    plate.position.y = 1.14; plate.castShadow = true;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.026, 6, 18), mat);
    collar.position.y = 1.33; collar.rotation.x = Math.PI / 2;
    const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.052, 0), glow);
    emblem.position.set(0, 1.14, 0.242); emblem.scale.z = 0.4;
    g.add(chest, plate, collar, emblem);
    [-1, 1].forEach(s => {
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 1.8), mat);
      pad.position.set(s * (body.shoulderW + 0.01), 1.3, 0);
      pad.castShadow = true;
      g.add(pad);
    });
    body.group.add(g);
  } else if (slot === 'clothes') {
    const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.25, 0.66, 14, 1, true), mat);
    tunic.position.y = 1.02; tunic.castShadow = true;
    const mantle = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.262, 0.17, 14, 1, true), mat);
    mantle.position.y = 1.29; mantle.castShadow = true;
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.022, 6, 26), strap);
    belt.position.y = 0.95; belt.rotation.x = Math.PI / 2;
    const hem = new THREE.Mesh(new THREE.TorusGeometry(0.252, 0.009, 5, 28), glow);
    hem.position.y = 0.7; hem.rotation.x = Math.PI / 2;
    const clasp = new THREE.Mesh(new THREE.OctahedronGeometry(0.046, 0), glow);
    clasp.position.set(0, 0.95, 0.255); clasp.scale.z = 0.5;
    g.add(tunic, mantle, belt, hem, clasp);
    body.group.add(g);
  } else if (slot === 'head') {
    if (t >= 3) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 6, 20), mat);
      band.position.y = 1.55; band.rotation.x = Math.PI / 2;
      g.add(band);
      for (let i = 0; i < 6; i++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.13, 4), mat);
        const a = (i / 6) * Math.PI * 2;
        spike.position.set(Math.cos(a) * 0.15, 1.62, Math.sin(a) * 0.15);
        g.add(spike);
      }
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), glow);
      gem.position.set(0, 1.56, 0.135); gem.scale.z = 0.5;
      g.add(gem);
    } else {
      const helm = new THREE.Mesh(new THREE.SphereGeometry(0.162, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.66), mat);
      helm.position.y = 1.5; helm.castShadow = true;
      const crest = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.11, 0.24), glow);
      crest.position.y = 1.64;
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.032, 0.02), avMat(0x08120f, { rough: 0.5 }));
      visor.position.set(0, 1.478, 0.142);
      g.add(helm, crest, visor);
    }
    body.group.add(g);
  }
  if (body.female) { g.scale.x = 0.88; g.scale.z = 0.88; }
  return g;
}

/* ---------- تركيب الحالة ---------- */
function av3dApply(state3d) {
  const gender = state3d.gender;
  const equipped = state3d.equipped || {};
  const key = gender + '|' + SHOP_SLOTS.map(s => equipped[s.id] || '-').join(',');
  if (AV3D.key === key && AV3D.root) return;
  AV3D.key = key;

  if (AV3D.root) {
    AV3D.scene.remove(AV3D.root);
    AV3D.root.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  }
  const body = av3dBuildBody(gender);
  const headItem = equipped.head ? shopItem(equipped.head) : null;
  if (headItem && body.hairGrp) body.hairGrp.visible = !(headItem.tier < 3);
  const root = new THREE.Group();
  root.add(body.group);
  root.position.y = 0.11;
  AV3D.scene.add(root);
  AV3D.root = root;
  AV3D.body = body;

  SHOP_SLOTS.forEach(s => {
    const id = equipped[s.id];
    if (!id) return;
    const item = shopItem(id);
    if (item) av3dBuildEquip(item, body, s.id);
  });
}

/* ---------- الحلقة ---------- */
function av3dResize() {
  if (!AV3D.renderer || !AV3D.container) return;
  const w = AV3D.container.clientWidth || 300;
  const h = AV3D.container.clientHeight || 320;
  AV3D.renderer.setSize(w, h, false);
  AV3D.camera.aspect = w / h;
  AV3D.camera.updateProjectionMatrix();
}

function av3dTick(t) {
  if (!AV3D.mounted) return;
  AV3D.raf = requestAnimationFrame(av3dTick);
  if (document.hidden) return;
  const dt = Math.min(0.05, (t - (AV3D.lastT || t)) / 1000);
  AV3D.lastT = t;

  if (!AV3D.dragging && t - AV3D.idleSince > 2200) AV3D.targetYaw += dt * 0.45;
  AV3D.yaw += (AV3D.targetYaw - AV3D.yaw) * Math.min(1, dt * 9);

  if (AV3D.root) {
    AV3D.root.rotation.y = AV3D.yaw;
    // تنفس هادي
    const s = 1 + Math.sin(t / 900) * 0.006;
    AV3D.body.group.scale.y = s;
    AV3D.root.position.y = 0.11;
  }
  if (AV3D.renderer) AV3D.renderer.render(AV3D.scene, AV3D.camera);
}

function av3dBindPointer(el) {
  const down = e => {
    AV3D.dragging = true;
    AV3D.lastX = (e.touches ? e.touches[0].clientX : e.clientX);
    el.classList.add('grabbing');
  };
  const move = e => {
    if (!AV3D.dragging) return;
    const x = (e.touches ? e.touches[0].clientX : e.clientX);
    AV3D.targetYaw += (x - AV3D.lastX) * 0.012;
    AV3D.lastX = x;
    if (e.cancelable) e.preventDefault();
  };
  const up = () => {
    if (!AV3D.dragging) return;
    AV3D.dragging = false;
    AV3D.idleSince = performance.now();
    el.classList.remove('grabbing');
  };
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move, { passive: false });
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  el.addEventListener('pointerleave', up);
}

/* ---------- الواجهة ---------- */
function mountAvatar3D(container, state3d) {
  if (!container) return false;
  if (!av3dInit()) {
    container.classList.add('av3d-off');
    return false;
  }
  AV3D.container = container;
  if (!AV3D.canvas.parentNode) container.appendChild(AV3D.canvas);
  else if (AV3D.canvas.parentNode !== container) container.appendChild(AV3D.canvas);

  av3dApply(state3d);
  av3dResize();
  container.classList.add('av3d-on');

  if (!AV3D.mounted) {
    AV3D.mounted = true;
    AV3D.idleSince = performance.now();
    av3dBindPointer(container);
    window.addEventListener('resize', av3dResize);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { cancelAnimationFrame(AV3D.raf); }
      else if (AV3D.mounted) { AV3D.lastT = performance.now(); AV3D.raf = requestAnimationFrame(av3dTick); }
    });
    AV3D.raf = requestAnimationFrame(av3dTick);
  }
  return true;
}

function unmountAvatar3D() {
  AV3D.mounted = false;
  cancelAnimationFrame(AV3D.raf);
}
