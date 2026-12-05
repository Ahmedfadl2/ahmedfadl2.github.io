/* ==========================================================
   شخصيتي 3D — عارض شخصية أنمي (three.js محلي، بدون CDN)
   ستايل: cel-shading + خطوط خارجية، جسم بيتبني مع التقدم
   ========================================================== */
const AV3D = {
  ok: false,
  failed: false,
  renderer: null,
  scene: null,
  camera: null,
  root: null,          // مجموعة الشخصية
  body: null,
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
  key: '',             // بصمة الحالة المرسومة
  faceTex: null,
  ramp: null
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

/* ---------- مواد أنمي ---------- */
function avRamp() {
  if (AV3D.ramp) return AV3D.ramp;
  const data = new Uint8Array([70, 140, 205, 255]);
  const tex = new THREE.DataTexture(data, data.length, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  AV3D.ramp = tex;
  return tex;
}

function avToon(color) {
  return new THREE.MeshToonMaterial({ color: new THREE.Color(color), gradientMap: avRamp() });
}

function avGlow(color) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    emissive: new THREE.Color(color),
    emissiveIntensity: 1.7,
    roughness: 0.32,
    metalness: 0
  });
}

let AV_OUTLINE = null;
function avOutlineMat() {
  if (!AV_OUTLINE) {
    AV_OUTLINE = new THREE.MeshBasicMaterial({ color: 0x05100c, side: THREE.BackSide });
  }
  return AV_OUTLINE;
}

function avOutline(mesh) {
  if (!mesh.geometry || mesh.userData.noOutline) return;
  const o = new THREE.Mesh(mesh.geometry, avOutlineMat());
  o.scale.setScalar(1.055);
  o.userData.isOutline = true;
  mesh.add(o);
}

function avOutlineAll(group) {
  const list = [];
  group.traverse(o => { if (o.isMesh && !o.userData.noOutline && !o.userData.isOutline) list.push(o); });
  list.forEach(avOutline);
}

/* ---------- وش الأنمي (كانفس) ---------- */
function av3dFaceTexture() {
  if (AV3D.faceTex) return AV3D.faceTex;
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const x = c.getContext('2d');
  const ink = '#101519';

  const eye = (cx, cy, w, h) => {
    // بياض العين
    x.fillStyle = '#fdfefe';
    x.beginPath(); x.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2); x.fill();
    // القزحية
    x.fillStyle = '#2f7d70';
    x.beginPath(); x.ellipse(cx, cy + h * 0.04, w * 0.29, h * 0.4, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#0e1a18';
    x.beginPath(); x.ellipse(cx, cy + h * 0.06, w * 0.15, h * 0.24, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#ffffff';
    x.beginPath(); x.ellipse(cx - w * 0.11, cy - h * 0.14, w * 0.085, h * 0.11, 0, 0, Math.PI * 2); x.fill();
    // جفن سفلي
    x.strokeStyle = ink; x.lineWidth = 6; x.lineCap = 'round';
    x.beginPath(); x.moveTo(cx - w * 0.4, cy + h * 0.34);
    x.quadraticCurveTo(cx, cy + h * 0.52, cx + w * 0.4, cy + h * 0.3); x.stroke();
    // رموش فوق
    x.lineWidth = 17;
    x.beginPath(); x.moveTo(cx - w / 2, cy - h * 0.06);
    x.quadraticCurveTo(cx, cy - h * 0.62, cx + w / 2, cy - h * 0.12); x.stroke();
  };

  eye(176, 236, 112, 96);
  eye(336, 236, 112, 96);

  // حواجب
  x.strokeStyle = ink; x.lineWidth = 14; x.lineCap = 'round';
  x.beginPath(); x.moveTo(120, 158); x.quadraticCurveTo(176, 138, 232, 160); x.stroke();
  x.beginPath(); x.moveTo(280, 160); x.quadraticCurveTo(336, 138, 392, 158); x.stroke();

  // مناخير
  x.strokeStyle = '#c98d6d'; x.lineWidth = 7; x.lineCap = 'round';
  x.beginPath(); x.moveTo(258, 300); x.lineTo(268, 320); x.stroke();

  // بق
  x.strokeStyle = '#8f5b4c'; x.lineWidth = 8;
  x.beginPath(); x.moveTo(228, 356); x.quadraticCurveTo(256, 372, 284, 356); x.stroke();

  const t = new THREE.CanvasTexture(c);
  if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 2;
  AV3D.faceTex = t;
  return t;
}

/* ---------- المشهد ---------- */
function av3dInit() {
  if (AV3D.renderer) return true;
  if (!av3dSupported()) return false;
  try {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
    camera.position.set(0, 1.0, 3.35);
    camera.lookAt(0, 0.92, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    // إضاءة مسرحية أنمي: مفتاح قوي + تعبئة ناعمة + ريم بنفسجي
    scene.add(new THREE.AmbientLight(0xbfe9dc, 0.62));

    const key = new THREE.DirectionalLight(0xffffff, 2.05);
    key.position.set(2.4, 4.2, 3.0);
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

    const rim = new THREE.DirectionalLight(0x9f7bff, 1.5);
    rim.position.set(-2.6, 2.6, -2.2);
    scene.add(rim);

    const fill = new THREE.DirectionalLight(0xdffff4, 0.75);
    fill.position.set(-0.8, 1.6, 3.0);
    scene.add(fill);

    const glowFill = new THREE.PointLight(0x34d399, 1.1, 5, 2);
    glowFill.position.set(0, 0.35, 1.1);
    scene.add(glowFill);

    // أرضية داكنة
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(3.2, 48),
      new THREE.MeshStandardMaterial({ color: 0x061a15, roughness: 1, metalness: 0 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // قاعدة الرون
    const pedestal = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.13, 40),
      new THREE.MeshStandardMaterial({ color: 0x0d2a22, roughness: 0.6, metalness: 0.3 }));
    base.position.y = 0.065;
    base.castShadow = true; base.receiveShadow = true;
    pedestal.add(base);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.68, 0.045, 40),
      new THREE.MeshStandardMaterial({ color: 0x134238, roughness: 0.45, metalness: 0.45 }));
    top.position.y = 0.155;
    top.receiveShadow = true;
    pedestal.add(top);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.011, 8, 64), avGlow(0x34d399));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.18;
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

/* ---------- الجسم ---------- */
function avLimb(len, rTop, rBottom, mat, seg) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, len, seg || 10, 1), mat);
  m.castShadow = true;
  return m;
}

function av3dBuildBody(gender, build) {
  const female = gender === 'female';
  const t = Math.max(0, Math.min(1, build == null ? 0 : build));
  const w = female ? 0.9 : 1;          // عرض عام للأنثى
  const grp = new THREE.Group();

  const M = {
    skin: avToon(0xf7d6b8),
    hair: avToon(0x1d222b),
    jacket: avToon(0x212630),
    tee: avToon(0xf3f5f6),
    pants: avToon(0x1c2027),
    shoe: avToon(0xf8f9f9),
    sole: avToon(0xd9dede),
    glow: avGlow(0x34d399)
  };

  // ---- فسيولوجي: العرض بيتغير مع القوة/المستوى ----
  const shoulderW = (0.148 + 0.072 * t) * w;
  const chestR = (0.126 + 0.05 * t) * w;
  const waistR = (0.106 + 0.03 * t) * w;
  const armR = 0.047 + 0.026 * t;
  const hipW = (0.142 + 0.028 * t) * w;
  const stanceX = (0.072 + 0.026 * t) * w;
  const neckR = 0.04 + 0.008 * t;
  const legR = 0.058 + 0.014 * t;

  // ---- أرجل ----
  [-1, 1].forEach(s => {
    const leg = new THREE.Group();
    const thigh = avLimb(0.45, legR, legR * 0.84, M.pants);
    thigh.position.y = -0.225;
    const shin = avLimb(0.40, legR * 0.8, legR * 0.62, M.pants);
    shin.position.y = -0.65;
    // كوتشي
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.072, 0.2), M.shoe);
    shoe.position.set(0, -0.895, 0.035);
    shoe.castShadow = true;
    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), M.shoe);
    toe.position.set(0, -0.9, 0.125);
    toe.scale.set(1, 0.85, 0.9);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.112, 0.028, 0.215), M.sole);
    sole.position.set(0, -0.935, 0.035);
    leg.add(thigh, shin, shoe, toe, sole);
    leg.position.set(s * stanceX, 0.94, 0);
    grp.add(leg);
  });

  // ---- حوض ----
  const hips = new THREE.Mesh(new THREE.BoxGeometry(hipW * 2, 0.15, 0.19), M.pants);
  hips.position.y = 0.97;
  hips.castShadow = true;
  grp.add(hips);

  // ---- جسم (تيشيرت أبيض) ----
  const torso = avLimb(0.4, chestR, waistR, M.tee, 14);
  torso.position.y = 1.21;
  grp.add(torso);

  // كتفين (قماش الجاكيت)
  [-1, 1].forEach(s => {
    const delt = new THREE.Mesh(new THREE.SphereGeometry(0.05 + 0.018 * t, 12, 10), M.jacket);
    delt.position.set(s * (shoulderW - 0.006), 1.4, 0);
    delt.scale.set(1, 0.88, 1.02);
    delt.castShadow = true;
    grp.add(delt);
  });

  // ---- جاكيت بومبر مفتوح من قدام ----
  const jR = chestR + 0.019;
  const jTop = chestR + 0.019;
  const jBottom = waistR + 0.019;
  const panelGeo = (start, len) => new THREE.CylinderGeometry(jTop, jBottom, 0.4, 14, 1, true, start, len);
  const rightPanel = new THREE.Mesh(panelGeo(0.22, Math.PI - 0.22), M.jacket);
  const leftPanel = new THREE.Mesh(panelGeo(Math.PI, Math.PI - 0.22), M.jacket);
  rightPanel.position.y = 1.21; leftPanel.position.y = 1.21;
  rightPanel.castShadow = leftPanel.castShadow = true;
  grp.add(rightPanel, leftPanel);

  // ياقة الجاكيت
  const collar = new THREE.Mesh(new THREE.TorusGeometry(neckR + 0.03, 0.013, 6, 18), M.jacket);
  collar.position.y = 1.43;
  collar.rotation.x = Math.PI / 2;
  grp.add(collar);

  // ---- رقبة + راس ----
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(neckR + 0.004, neckR + 0.012, 0.075, 10), M.skin);
  neck.position.y = 1.5;
  neck.castShadow = true;
  grp.add(neck);

  const headGrp = new THREE.Group();
  headGrp.position.y = 1.585;
  grp.add(headGrp);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 20, 16), M.skin);
  head.scale.set(0.9, 1.16, 0.94);
  head.castShadow = true;
  headGrp.add(head);

  // ودان (إحداثيات محلية لمركز الراس)
  [-1, 1].forEach(sd => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), M.skin);
    ear.position.set(sd * 0.09, -0.004, -0.006);
    ear.scale.set(0.5, 1, 0.85);
    headGrp.add(ear);
  });

  // وش الأنمي: قشرة كروية ملامسة لوش الراس
  const faceMat = new THREE.MeshBasicMaterial({
    map: av3dFaceTexture(), transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3
  });
  const face = new THREE.Mesh(
    new THREE.SphereGeometry(0.1095, 24, 18, Math.PI / 2 - 0.7, 1.4, 0.95, 1.12),
    faceMat
  );
  face.scale.set(0.9, 1.16, 0.94);
  face.userData.noOutline = true;
  face.renderOrder = 3;
  headGrp.add(face);

  // ---- شعر أسود سبايكي ----
  const hairGrp = new THREE.Group();
  hairGrp.position.y = 1.585;
  grp.add(hairGrp);

  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.1145, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.34), M.hair);
  cap.scale.set(1.02, 1.1, 1.04);
  cap.castShadow = true;
  hairGrp.add(cap);

  const backMass = new THREE.Mesh(new THREE.SphereGeometry(0.108, 16, 12), M.hair);
  backMass.position.set(0, -0.006, -0.036);
  backMass.scale.set(1.06, 1.06, 0.88);
  backMass.castShadow = true;
  hairGrp.add(backMass);

  let seed = 23;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const spike = (dir, len, rad) => {
    const d = dir.clone().normalize();
    const cone = new THREE.Mesh(new THREE.ConeGeometry(rad, len, 5), M.hair);
    cone.position.copy(d).multiplyScalar(0.106);
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
    cone.position.addScaledVector(d, len * 0.32);
    cone.castShadow = true;
    hairGrp.add(cone);
  };
  for (let i = 0; i < 26; i++) {
    const phi = rnd() * Math.PI * 2;
    const theta = 0.1 + rnd() * 0.78;
    spike(new THREE.Vector3(
      Math.sin(theta) * Math.cos(phi),
      Math.cos(theta),
      Math.sin(theta) * Math.sin(phi)
    ), 0.06 + rnd() * 0.085, 0.017 + rnd() * 0.014);
  }
  for (let i = 0; i < 6; i++) {
    const px = -0.08 + i * 0.032;
    spike(new THREE.Vector3(px * 3.2, 0.95 - i * 0.05, 1), 0.055 + (i % 2) * 0.02, 0.016);
  }
  if (female) {
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.03, 0.44, 8), M.hair);
    tail.position.set(0, -0.26, -0.09);
    tail.castShadow = true;
    hairGrp.add(tail);
    [-1, 1].forEach(sd => {
      const strand = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.22, 0.062), M.hair);
      strand.position.set(sd * 0.096, -0.07, 0.02);
      strand.rotation.z = sd * 0.08;
      hairGrp.add(strand);
    });
  }

  // ---- أذرع ----
  const arms = {};
  const armAngle = 0.06 + 0.055 * t;
  [-1, 1].forEach(s => {
    const side = s < 0 ? 'left' : 'right';
    const arm = new THREE.Group();
    const upper = avLimb(0.33, armR, armR * 0.86, M.jacket);
    upper.position.y = -0.165;
    const lower = avLimb(0.30, armR * 0.82, armR * 0.68, M.jacket);
    lower.position.y = -0.485;
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(armR * 0.7, 0.012, 6, 14), M.jacket);
    cuff.position.y = -0.625;
    cuff.rotation.x = Math.PI / 2;
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.078, 0.052), M.skin);
    hand.position.y = -0.68;
    hand.castShadow = true;
    arm.add(upper, lower, cuff, hand);
    arm.position.set(s * (shoulderW + 0.004), 1.38, 0);
    arm.rotation.z = s * armAngle;
    grp.add(arm);
    arms[side] = arm;
  });

  // زخرفة الرون على الصدر (بتلمع من بين الجاكيت)
  const runeBar = new THREE.Mesh(new THREE.OctahedronGeometry(0.028, 0), M.glow);
  runeBar.position.set(0, 1.27, chestR + 0.008);
  runeBar.scale.set(0.75, 1.15, 0.4);
  runeBar.userData.noOutline = true;
  grp.add(runeBar);

  avOutlineAll(grp);

  return {
    group: grp, arms, torso, head, hairGrp, face,
    female, w, build: t,
    shoulderW, chestR, waistR, hipW, neckR,
    mats: M
  };
}

/* ---------- المعدات ---------- */
function av3dBuildEquip(item, body, slot) {
  const steel = avToon(0x9fb3ad);
  const gold = avToon(0xd2b25f);
  const glow = avGlow(0x34d399);
  const strap = avToon(0x222a2b);
  const t = item ? item.tier : 1;
  const mat = t >= 3 ? gold : steel;
  const g = new THREE.Group();
  const sx = body.female ? 0.9 : 1;

  if (slot === 'weapon') {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.6, 0.016), mat);
    blade.position.y = 0.36;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.12, 4), mat);
    tip.position.y = 0.72; tip.rotation.y = Math.PI / 4;
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.58, 0.019), glow);
    edge.position.y = 0.35;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.034, 0.046), mat);
    guard.position.y = 0.055;
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.16, 8), strap);
    grip.position.y = -0.03;
    const pommel = new THREE.Mesh(new THREE.IcosahedronGeometry(0.03, 0), glow);
    pommel.position.y = -0.12;
    [blade, tip, edge, guard, grip, pommel].forEach(m => { m.castShadow = true; m.userData.noOutline = true; g.add(m); });
    g.position.set(0.04, -0.64, 0.05);
    g.rotation.set(0, 0.3, -0.5);
    body.arms.right.add(g);
    body.arms.right.rotation.z = 0.46;
    body.arms.right.rotation.x = 0;
  } else if (slot === 'shield') {
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.03, 6), mat);
    sh.rotation.x = Math.PI / 2; sh.rotation.z = Math.PI / 6; sh.castShadow = true;
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 8), glow);
    boss.position.z = 0.034; boss.scale.z = 0.55;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.01, 6, 6), glow);
    rim.position.z = 0.017;
    const strapM = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.12, 0.03), strap);
    strapM.position.set(0.02, 0, -0.045);
    [sh, boss, rim].forEach(m => { m.castShadow = true; m.userData.noOutline = true; g.add(m); });
    g.add(strapM);
    g.position.set(-0.03, -0.5, 0.12);
    g.rotation.set(0, -0.6, 0.08);
    body.arms.left.add(g);
    body.arms.left.rotation.z = -0.3;
    body.arms.left.rotation.x = -0.05;
  } else if (slot === 'armor') {
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(body.chestR + 0.032, body.waistR + 0.03, 0.4, 14, 1, true), mat);
    chest.position.y = 1.21; chest.castShadow = true;
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(body.chestR + 0.042, body.waistR + 0.036, 0.3, 14, 1, true, -0.95, 1.9), mat);
    plate.position.y = 1.24; plate.castShadow = true;
    const collarA = new THREE.Mesh(new THREE.TorusGeometry(body.neckR + 0.05, 0.022, 6, 18), mat);
    collarA.position.y = 1.42; collarA.rotation.x = Math.PI / 2;
    const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), glow);
    emblem.position.set(0, 1.27, body.chestR + 0.055); emblem.scale.z = 0.45;
    emblem.userData.noOutline = true;
    g.add(chest, plate, collarA, emblem);
    [-1, 1].forEach(s => {
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.075 + 0.02 * (body.build || 0), 12, 8, 0, Math.PI * 2, 0, Math.PI / 1.7), mat);
      pad.position.set(s * (body.shoulderW + 0.012), 1.41, 0);
      pad.castShadow = true;
      g.add(pad);
    });
    body.group.add(g);
  } else if (slot === 'clothes') {
    const rTop = body.chestR + 0.028;
    const rBottom = body.waistR + 0.06;
    const coatGeo = (st, len) => new THREE.CylinderGeometry(rTop, rBottom, 0.52, 16, 1, true, st, len);
    const coatR = new THREE.Mesh(coatGeo(0.26, Math.PI - 0.26), mat);
    const coatL = new THREE.Mesh(coatGeo(Math.PI, Math.PI - 0.26), mat);
    coatR.position.y = 1.08; coatL.position.y = 1.08;
    coatR.castShadow = coatL.castShadow = true;
    const mantle = new THREE.Mesh(new THREE.CylinderGeometry(body.chestR + 0.016, body.chestR + 0.058, 0.15, 16, 1, true), mat);
    mantle.position.y = 1.37; mantle.castShadow = true;
    const belt = new THREE.Mesh(new THREE.TorusGeometry(body.waistR + 0.062, 0.019, 6, 24), strap);
    belt.position.y = 0.94; belt.rotation.x = Math.PI / 2;
    const hem = new THREE.Mesh(new THREE.TorusGeometry(rBottom, 0.008, 5, 30), glow);
    hem.position.y = 0.82; hem.rotation.x = Math.PI / 2;
    hem.userData.noOutline = true;
    const clasp = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), glow);
    clasp.position.set(0, 0.94, body.waistR + 0.066); clasp.scale.z = 0.5;
    clasp.userData.noOutline = true;
    g.add(coatR, coatL, mantle, belt, hem, clasp);
    body.group.add(g);
  } else if (slot === 'head') {
    if (t >= 3) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.113, 0.02, 6, 20), mat);
      band.position.y = 1.68; band.rotation.x = Math.PI / 2;
      g.add(band);
      for (let i = 0; i < 6; i++) {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.11, 4), mat);
        const a = (i / 6) * Math.PI * 2;
        sp.position.set(Math.cos(a) * 0.113, 1.74, Math.sin(a) * 0.113);
        g.add(sp);
      }
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.03, 0), glow);
      gem.position.set(0, 1.69, 0.1); gem.scale.z = 0.5;
      gem.userData.noOutline = true;
      g.add(gem);
    } else {
      const helm = new THREE.Mesh(new THREE.SphereGeometry(0.122, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), mat);
      helm.position.y = 1.62; helm.castShadow = true;
      const crest = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.09, 0.2), glow);
      crest.position.y = 1.73;
      crest.userData.noOutline = true;
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.026, 0.02), avToon(0x0b1210));
      visor.position.set(0, 1.605, 0.108);
      g.add(helm, crest, visor);
    }
    body.group.add(g);
  }
  if (sx !== 1 && (slot === 'armor' || slot === 'clothes')) { /* العرض متظبط من أبعاد الجسم */ }
  avOutlineAll(g);
  return g;
}

/* ---------- تركيب الحالة ---------- */
function av3dApply(state3d) {
  const gender = state3d.gender === 'female' ? 'female' : 'male';
  const equipped = state3d.equipped || {};
  const build = Math.max(0, Math.min(1, state3d.build == null ? 0 : state3d.build));
  const bKey = build.toFixed(2);
  const key = gender + '|' + bKey + '|' + SHOP_SLOTS.map(s => equipped[s.id] || '-').join(',');
  if (AV3D.key === key && AV3D.root) return;
  AV3D.key = key;

  if (AV3D.root) {
    AV3D.scene.remove(AV3D.root);
    AV3D.root.traverse(o => { if (o.geometry && !o.geometry.userData.kept) o.geometry.dispose(); });
  }

  const body = av3dBuildBody(gender, build);
  const headItem = equipped.head ? shopItem(equipped.head) : null;
  if (headItem && body.hairGrp) body.hairGrp.visible = !(headItem.tier < 3);

  const root = new THREE.Group();
  root.add(body.group);
  SHOP_SLOTS.forEach(s => {
    const id = equipped[s.id];
    if (!id) return;
    const it = shopItem(id);
    if (!it) return;
    av3dBuildEquip(it, body, s.id);
  });
  root.position.y = 0.11;
  AV3D.scene.add(root);
  AV3D.root = root;
  AV3D.body = body;
  AV3D.yaw = AV3D.targetYaw;
  AV3D.idleSince = performance.now();
}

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

  if (!AV3D.dragging && t - AV3D.idleSince > 2400) AV3D.targetYaw += dt * 0.42;
  AV3D.yaw += (AV3D.targetYaw - AV3D.yaw) * Math.min(1, dt * 9);

  if (AV3D.root) {
    AV3D.root.rotation.y = AV3D.yaw;
    if (AV3D.body) {
      const s = 1 + Math.sin(t / 950) * 0.005;
      AV3D.body.group.scale.y = s;
    }
  }
  if (AV3D.renderer) AV3D.renderer.render(AV3D.scene, AV3D.camera);
}

function av3dBindPointer(el) {
  const down = e => {
    AV3D.dragging = true;
    AV3D.lastX = e.clientX;
    el.classList.add('grabbing');
  };
  const move = e => {
    if (!AV3D.dragging) return;
    AV3D.targetYaw += (e.clientX - AV3D.lastX) * 0.012;
    AV3D.lastX = e.clientX;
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

/* ---------- التركيب على الصفحة ---------- */
function mountAvatar3D(container, state3d) {
  if (!container) return false;
  if (!av3dInit()) return false;
  try {
    if (AV3D.container && AV3D.container !== container) unmountAvatar3D();
    AV3D.container = container;
    if (!AV3D.canvas.parentNode) container.appendChild(AV3D.canvas);
    container.classList.add('av3d-on');
    av3dResize();
    AV3D.key = '';
    av3dApply(state3d);
    if (!AV3D.mounted) {
      AV3D.mounted = true;
      AV3D.lastT = 0;
      AV3D.raf = requestAnimationFrame(av3dTick);
    }
    if (!AV3D.bound) { av3dBindPointer(container); AV3D.bound = true; }
    if (!AV3D.onResize) {
      AV3D.onResize = () => av3dResize();
      window.addEventListener('resize', AV3D.onResize);
    }
    return true;
  } catch (e) {
    AV3D.failed = true;
    return false;
  }
}

function unmountAvatar3D() {
  AV3D.mounted = false;
  if (AV3D.raf) { cancelAnimationFrame(AV3D.raf); AV3D.raf = 0; }
  if (AV3D.canvas && AV3D.canvas.parentNode) AV3D.canvas.parentNode.removeChild(AV3D.canvas);
  if (AV3D.container) AV3D.container.classList.remove('av3d-on');
  AV3D.container = null;
}
