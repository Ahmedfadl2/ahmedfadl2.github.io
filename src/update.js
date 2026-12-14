/* ==========================================================
   التحديثات: تنبيه بنسخة جديدة + تحديث التطبيق من جوّه التطبيق
   + تحديث الـ Service Worker لما تبقى فيه نسخة جديدة مستنية
   ========================================================== */
const UPDATE_MANIFEST_URL = 'https://raw.githubusercontent.com/Ahmedfadl2/ahmedfadl2.github.io/main/version.json';
const UPDATE_RELEASE_API_URL = 'https://api.github.com/repos/Ahmedfadl2/ahmedfadl2.github.io/releases/latest';
const UPDATE_CHECK_EVERY_MS = 6 * 60 * 60 * 1000;   // فحص النسخة كل ٦ ساعات
const UPDATE_SW_EVERY_MS = 30 * 60 * 1000;          // فحص الـ Service Worker كل نص ساعة
const UPDATE_SNOOZE_MS = 24 * 60 * 60 * 1000;       // «لاحقًا» تهدّي التنبيه يوم
const UPDATE_KEY_CHECKED = 'updateCheckedAt';
const UPDATE_KEY_MANIFEST = 'updateManifestCache';
const UPDATE_KEY_SNOOZE = 'updateSnoozeUntil';

let updateInstalled = null;   // { version, build } النسخة المثبتة على الجهاز
let updateLatest = null;      // آخر مانيفست وصل من السيرفر
let updateBusy = false;
let swHadController = false;  // عشان ما نعتبرش أول تثبيت «تحديث»
let swWaiting = false;        // فيه نسخة ويب جديدة مستنية
let swReloading = false;

function updateIsNative() {
  try { return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); } catch (e) { return false; }
}
function updateEl(id) { return document.getElementById(id); }
function updateToast(msg, type) { if (typeof toast === 'function') toast(msg, type || 'info'); }

function updateReadCache(key) {
  try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; }
}
function updateWriteCache(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* ignore */ }
}

/* النسخة المثبتة فعليًا: من الـ APK نفسه مش من ملفات الويب */
async function updateInstalledInfo() {
  if (!updateIsNative()) return null;
  try {
    const A = window.Capacitor.Plugins.App;
    if (!A || !A.getInfo) return null;
    const info = await A.getInfo();
    const build = parseInt(info && info.build, 10);
    return { version: (info && info.version) || '', build: isFinite(build) ? build : 0 };
  } catch (e) { return null; }
}

/* تحميل JSON بمهلة. لو النت قطع أو السيرفر رفض، بترجع null وبنسكت */
async function updateFetchJson(url) {
  let ctl = null;
  let timer = null;
  try { if (typeof AbortController === 'function') { ctl = new AbortController(); timer = setTimeout(() => ctl.abort(), 8000); } } catch (e) { ctl = null; }
  try {
    const res = await fetch(url, { cache: 'no-store', signal: ctl ? ctl.signal : undefined });
    if (!res || !res.ok) return null;
    return await res.json();
  } catch (e) {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/* تحميل مانيفست النسخة من version.json */
async function updateFetchManifest() {
  const data = await updateFetchJson(UPDATE_MANIFEST_URL + '?t=' + Date.now());
  if (!data || typeof data.versionCode !== 'number') return null;
  return data;
}

function updateParseSemver(v) {
  const m = String(v || '').trim().match(/^v?(\d+)\.(\d+)\.(\d+)/);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}
function updateSemverNewer(a, b) {
  const pa = updateParseSemver(a);
  const pb = updateParseSemver(b);
  if (!pa || !pb) return false;
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] > pb[i];
  }
  return false;
}

/* آخر ريليز على GitHub مباشرة: لو أحدث من المثبتة، بنبني مانيفست منه
   حتى لو version.json لسه ما اتحدّثش. غير كده null ونرجع للمانيفست. */
function updateManifestFromRelease(rel, installed) {
  if (!rel || !installed || !installed.version) return null;
  const tag = String(rel.tag_name || '').trim();
  const versionName = tag.replace(/^v/i, '');
  if (!updateSemverNewer(versionName, installed.version)) return null;
  const assets = Array.isArray(rel.assets) ? rel.assets : [];
  const apk = assets.find(a => a && /\.apk$/i.test(String(a.name || '')) && a.browser_download_url);
  if (!apk) return null;
  const notes = String(rel.body || '')
    .split(/\r?\n/)
    .map(line => line.replace(/^\s*(?:[-*+]|#+)\s*/, '').trim())
    .filter(Boolean)
    .slice(0, 5);
  return {
    versionName: versionName,
    versionCode: (Number(installed.build) || 0) + 1,
    apkUrl: apk.browser_download_url,
    notes: notes
  };
}
async function updateFetchReleaseManifest(installed) {
  if (!installed || !installed.version) return null;
  const rel = await updateFetchJson(UPDATE_RELEASE_API_URL);
  return updateManifestFromRelease(rel, installed);
}

/* أحدث نسخة: الريليز المباشر الأول، وversion.json هو الرجوع الآمن */
async function updateFetchLatest(installed) {
  const fromRelease = await updateFetchReleaseManifest(installed);
  if (fromRelease) return fromRelease;
  return updateFetchManifest();
}

/* هل فيه نسخة أحدث من المثبتة؟ */
function updateHasNewer() {
  if (!updateLatest || !updateInstalled) return false;
  if (!updateLatest.versionCode) return false;
  return updateLatest.versionCode > updateInstalled.build;
}
function updateIsSnoozed() {
  const until = Number(localStorage.getItem(UPDATE_KEY_SNOOZE) || 0);
  return until > Date.now();
}

/* ==========================================================
   البانر
   ========================================================== */
function showUpdateBanner(mode) {
  const b = updateEl('updateBanner');
  if (!b) return;
  const title = updateEl('ubTitle');
  const sub = updateEl('ubSub');
  const notes = updateEl('ubNotes');
  const btn = updateEl('ubUpdateBtn');
  if (!title || !sub || !notes || !btn) return;
  if (mode === 'apk') {
    const v = (updateLatest && updateLatest.versionName) || '';
    title.textContent = 'فيه تحديث جديد';
    sub.textContent = v ? ('النسخة ' + v + ' نزلت') : 'نسخة جديدة نزلت';
    notes.innerHTML = '';
    ((updateLatest && updateLatest.notes) || []).slice(0, 5).forEach(n => {
      const li = document.createElement('li');
      li.textContent = n;
      notes.appendChild(li);
    });
    notes.hidden = !notes.children.length;
    btn.textContent = 'تحديث الآن';
  } else {
    title.textContent = 'فيه تحديث جاهز';
    sub.textContent = 'اضغط تحديث عشان تفتح آخر نسخة';
    notes.innerHTML = '';
    notes.hidden = true;
    btn.textContent = 'تحديث';
  }
  b.dataset.mode = mode;
  b.hidden = false;
  const later = updateEl('ubLaterBtn');
  if (later) later.hidden = false;
}
function hideUpdateBanner() {
  const b = updateEl('updateBanner');
  if (b) { b.hidden = true; b.dataset.mode = ''; }
}

/* ترتيب الأولوية: نسخة التطبيق الجديدة أهم من نسخة الويب */
function renderUpdateState() {
  if (updateHasNewer() && !updateIsSnoozed()) { showUpdateBanner('apk'); return; }
  if (swWaiting) { showUpdateBanner('sw'); return; }
  hideUpdateBanner();
}

/* ==========================================================
   فتح رابط التحديث + دليل التثبيت
   ========================================================== */
async function openUpdateUrl(url) {
  if (!url) return false;
  if (updateIsNative()) {
    try {
      const B = window.Capacitor.Plugins.Browser;
      if (B && B.open) { await B.open({ url: url, windowName: '_system' }); return true; }
    } catch (e) { /* بنكمّل بالمتصفح العادي */ }
  }
  try { window.open(url, '_blank', 'noopener'); return true; } catch (e) { return false; }
}

function updateInstaller() {
  try { return (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.ApkInstaller) || null; } catch (e) { return null; }
}
async function installUpdateInApp(url) {
  const P = updateInstaller();
  if (!P || !P.installUpdate) return { ok: false, reason: 'no_plugin' };
  try {
    let can = null;
    if (P.canInstall) { try { can = await P.canInstall(); } catch (e) { can = null; } }
    if (can && can.allowed === false) return { ok: false, reason: 'permission' };
    const r = await P.installUpdate({ url: url });
    if (r && r.ok) return { ok: true };
    return { ok: false, reason: (r && r.error) || 'failed' };
  } catch (e) {
    return { ok: false, reason: 'permission' };
  }
}
const GUIDE_STEPS = {
  inapp: [
    'التنزيل شغال دلوقتي جوّه التطبيق، استنى ثانية.',
    'لما يخلص، أندرويد هيفتح مربع التثبيت على طول.',
    'اضغط «تثبيت». النسخة الجديدة بتتثبت فوق القديمة وكل بياناتك بتفضل زي ما هي.'
  ],
  permission: [
    'أندرويد مش سامح للتطبيق إنه يثبّت نسخة جديدة لوحده.',
    'اضغط الزر تحت واسمح «التثبيت من هذا المصدر».',
    'ارجع للتطبيق واضغط «تحديث الآن» تاني، وهيكمّل لوحده.'
  ],
  browser: [
    'نزّل ملف التطبيق (APK) من الصفحة اللي هتفتح.',
    'لما يخلص التنزيل، افتح الإشعار اللي فوق أو الملف من مجلد التنزيلات.',
    'لو ظهرت رسالة «التثبيت من مصادر غير معروفة»، اسمح للمتصفح إنه يثبّت.',
    'اضغط «تثبيت». النسخة الجديدة بتتثبت فوق القديمة وكل بياناتك بتفضل زي ما هي.'
  ]
};
function showInstallGuide(opened, mode) {
  const m = updateEl('updateGuideModal');
  const kind = mode || 'browser';
  const lead = updateEl('guideLead');
  const steps = updateEl('guideSteps');
  const allow = updateEl('allowInstallBtn');
  const again = updateEl('updateOpenAgainBtn');
  if (lead) {
    lead.textContent = kind === 'inapp'
      ? 'بننزّل النسخة الجديدة جوّه التطبيق، ومش محتاج تفتح المتصفح.'
      : kind === 'permission'
        ? 'محتاجين إذن مرة واحدة بس عشان نثبّت التحديث من جوّه التطبيق.'
        : 'لو التنزيل الجوّاني مش متاح، هنكمّل من المتصفح.';
  }
  if (steps) steps.innerHTML = (GUIDE_STEPS[kind] || GUIDE_STEPS.browser).map(t => '<li>' + escHtml(t) + '</li>').join('');
  if (allow) allow.classList.toggle('hidden', kind !== 'permission');
  if (again) again.classList.toggle('hidden', kind === 'inapp');
  if (m && typeof openModal === 'function') openModal('updateGuideModal');
  if (!opened && kind === 'browser') updateToast('مقدرتش أفتح المتصفح، جرّب تاني', 'error');
}
function escHtml(t) {
  return String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

async function updateBannerAction() {
  const b = updateEl('updateBanner');
  const mode = (b && b.dataset.mode) || (updateHasNewer() ? 'apk' : 'sw');
  if (mode === 'sw') { applySwUpdate(); return; }
  const url = (updateLatest && updateLatest.apkUrl) || '';
  if (!url) { updateToast('رابط التحديث مش متاح دلوقتي، جرّب بعد شوية', 'error'); return; }
  if (updateBusy) return;
  updateBusy = true;
  try {
    if (updateIsNative()) {
      updateToast('بننزّل التحديث…', 'info');
      const res = await installUpdateInApp(url);
      if (res.ok) { updateBusy = false; showInstallGuide(true, 'inapp'); return; }
      if (res.reason === 'permission' || res.reason === 'needs_permission') {
        updateBusy = false;
        showInstallGuide(false, 'permission');
        return;
      }
    }
    const opened = await openUpdateUrl(url);
    updateBusy = false;
    showInstallGuide(opened, 'browser');
  } catch (e) {
    updateBusy = false;
    const opened = await openUpdateUrl(url);
    showInstallGuide(opened, 'browser');
  }
}

/* ==========================================================
   فحص النسخة
   ========================================================== */
async function checkForUpdate(force) {
  const cached = updateReadCache(UPDATE_KEY_MANIFEST);
  if (cached) updateLatest = cached;
  const last = Number(localStorage.getItem(UPDATE_KEY_CHECKED) || 0);
  const due = !!force || (Date.now() - last) > UPDATE_CHECK_EVERY_MS;
  if (!updateInstalled) updateInstalled = await updateInstalledInfo();
  if (due) {
    const fresh = await updateFetchLatest(updateInstalled);
    if (fresh) {
      updateLatest = fresh;
      updateWriteCache(UPDATE_KEY_MANIFEST, fresh);
      try { localStorage.setItem(UPDATE_KEY_CHECKED, String(Date.now())); } catch (e) { /* ignore */ }
    }
    // فشل التحميل (نت مقطوع) أو ملف مش موجود: بنكمل بالمانيفست المحفوظ وبنسكت
  }
  renderUpdateState();
}

/* زر «تحقق من التحديثات» في صفحة حول التطبيق */
async function checkForUpdateManual() {
  const st = updateEl('aboutUpdateState');
  if (st) st.textContent = 'بيدوّر...';
  await checkForUpdate(true);
  if (!updateInstalled) {
    if (st) st.textContent = '';
    updateToast('مش قادر أقرا نسخة التطبيق، جرّب تفتح التطبيق من جديد', 'error');
    return;
  }
  if (updateHasNewer()) {
    if (st) st.textContent = 'فيه نسخة ' + ((updateLatest && updateLatest.versionName) || 'جديدة');
    updateToast('فيه تحديث جديد ✓', 'info');
  } else {
    if (st) st.textContent = 'إنت على آخر نسخة';
    updateToast('إنت على آخر نسخة ✓', 'success');
  }
}

/* ==========================================================
   Service Worker: نسخة ويب جديدة مستنية
   ========================================================== */
function applySwUpdate() {
  const done = () => { swReloading = false; location.reload(); };
  try {
    navigator.serviceWorker.getRegistration().then(reg => {
      const w = reg && (reg.waiting || reg.installing);
      if (!w) { done(); return; }
      swReloading = true;
      try { w.postMessage({ type: 'SKIP_WAITING' }); } catch (e) { /* ignore */ }
      setTimeout(() => { if (swReloading) done(); }, 1500);
    }).catch(() => done());
  } catch (e) { done(); }
}

function initServiceWorkerUpdates() {
  // التطبيق بيشتغل من ملفاته المدمجة، فمش محتاج Service Worker
  if (updateIsNative()) return;
  if (!('serviceWorker' in navigator)) return;
  swHadController = !!navigator.serviceWorker.controller;
  try {
    navigator.serviceWorker.register('./sw.js').then(reg => {
      if (reg.waiting && swHadController) { swWaiting = true; renderUpdateState(); }
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            swWaiting = true;
            renderUpdateState();
          }
        });
      });
      setInterval(() => { try { reg.update(); } catch (e) { /* ignore */ } }, UPDATE_SW_EVERY_MS);
    }).catch(() => { /* ignore */ });
  } catch (e) { /* ignore */ }
  try {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (swReloading) { swReloading = false; location.reload(); return; }
      if (!swHadController) { swHadController = true; return; }  // أول تثبيت مش تحديث
      swWaiting = true;
      renderUpdateState();
    });
  } catch (e) { /* ignore */ }
}

/* ==========================================================
   الربط
   ========================================================== */
function bindUpdateUi() {
  const btn = updateEl('ubUpdateBtn');
  if (btn) btn.addEventListener('click', updateBannerAction);
  const later = updateEl('ubLaterBtn');
  if (later) later.addEventListener('click', () => {
    const b = updateEl('updateBanner');
    const mode = (b && b.dataset.mode) || '';
    if (mode === 'apk') {
      try { localStorage.setItem(UPDATE_KEY_SNOOZE, String(Date.now() + UPDATE_SNOOZE_MS)); } catch (e) { /* ignore */ }
    }
    hideUpdateBanner();
  });
  const again = updateEl('updateOpenAgainBtn');
  if (again) again.addEventListener('click', async () => {
    const url = (updateLatest && updateLatest.apkUrl) || '';
    if (!url) { updateToast('رابط التحديث مش متاح دلوقتي', 'error'); return; }
    await openUpdateUrl(url);
  });
  const allow = updateEl('allowInstallBtn');
  if (allow) allow.addEventListener('click', async () => {
    const P = updateInstaller();
    if (!P || !P.openSettings) { updateToast('افتح إعدادات التطبيق واسمح بالتثبيت', 'error'); return; }
    try { await P.openSettings(); } catch (e) { updateToast('مقدرتش أفتح الإعدادات', 'error'); }
  });
  const manual = updateEl('checkUpdateBtn');
  if (manual) manual.addEventListener('click', checkForUpdateManual);
  initServiceWorkerUpdates();
  checkForUpdate(false);
  setInterval(() => { checkForUpdate(false); }, UPDATE_SW_EVERY_MS);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindUpdateUi);
else bindUpdateUi();
