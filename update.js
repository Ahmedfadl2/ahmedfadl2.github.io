/* ==========================================================
   التحديثات: تنبيه بنسخة جديدة + تحديث التطبيق من جوّه التطبيق
   + تحديث الـ Service Worker لما تبقى فيه نسخة جديدة مستنية
   ========================================================== */
const UPDATE_MANIFEST_URL = './version.json';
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

/* تحميل مانيفست النسخة. لو النت قطع، بترجع null وبنسكت */
async function updateFetchManifest() {
  let ctl = null;
  let timer = null;
  try { if (typeof AbortController === 'function') { ctl = new AbortController(); timer = setTimeout(() => ctl.abort(), 8000); } } catch (e) { ctl = null; }
  try {
    const res = await fetch(UPDATE_MANIFEST_URL + '?t=' + Date.now(), { cache: 'no-store', signal: ctl ? ctl.signal : undefined });
    if (!res || !res.ok) return null;
    const data = await res.json();
    if (!data || typeof data.versionCode !== 'number') return null;
    return data;
  } catch (e) {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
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

function showInstallGuide(opened) {
  const m = updateEl('updateGuideModal');
  if (m && typeof openModal === 'function') openModal('updateGuideModal');
  if (!opened) updateToast('مقدرتش أفتح المتصفح، جرّب تاني', 'error');
}

async function updateBannerAction() {
  const b = updateEl('updateBanner');
  const mode = (b && b.dataset.mode) || (updateHasNewer() ? 'apk' : 'sw');
  if (mode === 'sw') { applySwUpdate(); return; }
  const url = (updateLatest && updateLatest.apkUrl) || '';
  if (!url) { updateToast('رابط التحديث مش متاح دلوقتي، جرّب بعد شوية', 'error'); return; }
  if (updateBusy) return;
  updateBusy = true;
  const opened = await openUpdateUrl(url);
  updateBusy = false;
  showInstallGuide(opened);
}

/* ==========================================================
   فحص النسخة
   ========================================================== */
async function checkForUpdate(force) {
  const cached = updateReadCache(UPDATE_KEY_MANIFEST);
  if (cached) updateLatest = cached;
  const last = Number(localStorage.getItem(UPDATE_KEY_CHECKED) || 0);
  const due = !!force || (Date.now() - last) > UPDATE_CHECK_EVERY_MS;
  if (due) {
    const fresh = await updateFetchManifest();
    if (fresh) {
      updateLatest = fresh;
      updateWriteCache(UPDATE_KEY_MANIFEST, fresh);
      try { localStorage.setItem(UPDATE_KEY_CHECKED, String(Date.now())); } catch (e) { /* ignore */ }
    }
    // فشل التحميل (نت مقطوع) أو ملف مش موجود: بنكمل بالمانيفست المحفوظ وبنسكت
  }
  if (!updateInstalled) updateInstalled = await updateInstalledInfo();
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
  const manual = updateEl('checkUpdateBtn');
  if (manual) manual.addEventListener('click', checkForUpdateManual);
  initServiceWorkerUpdates();
  checkForUpdate(false);
  setInterval(() => { checkForUpdate(false); }, UPDATE_SW_EVERY_MS);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindUpdateUi);
else bindUpdateUi();
