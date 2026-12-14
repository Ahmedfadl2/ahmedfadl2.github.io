var __async = (__this, __arguments, generator) => {
  return new Promise((resolve, reject) => {
    var fulfilled = (value) => {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    };
    var rejected = (value) => {
      try {
        step(generator.throw(value));
      } catch (e) {
        reject(e);
      }
    };
    var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
    step((generator = generator.apply(__this, __arguments)).next());
  });
};
const UPDATE_MANIFEST_URL = "https://raw.githubusercontent.com/Ahmedfadl2/ahmedfadl2.github.io/main/version.json";
const UPDATE_RELEASE_API_URL = "https://api.github.com/repos/Ahmedfadl2/ahmedfadl2.github.io/releases/latest";
const UPDATE_CHECK_EVERY_MS = 6 * 60 * 60 * 1e3;
const UPDATE_SW_EVERY_MS = 30 * 60 * 1e3;
const UPDATE_SNOOZE_MS = 24 * 60 * 60 * 1e3;
const UPDATE_KEY_CHECKED = "updateCheckedAt";
const UPDATE_KEY_MANIFEST = "updateManifestCache";
const UPDATE_KEY_SNOOZE = "updateSnoozeUntil";
let updateInstalled = null;
let updateLatest = null;
let updateBusy = false;
let swHadController = false;
let swWaiting = false;
let swReloading = false;
function updateIsNative() {
  try {
    return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  } catch (e) {
    return false;
  }
}
function updateEl(id) {
  return document.getElementById(id);
}
function updateToast(msg, type) {
  if (typeof toast === "function") toast(msg, type || "info");
}
function updateReadCache(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch (e) {
    return null;
  }
}
function updateWriteCache(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
  }
}
function updateInstalledInfo() {
  return __async(this, null, function* () {
    if (!updateIsNative()) return null;
    try {
      const A = window.Capacitor.Plugins.App;
      if (!A || !A.getInfo) return null;
      const info = yield A.getInfo();
      const build = parseInt(info && info.build, 10);
      return { version: info && info.version || "", build: isFinite(build) ? build : 0 };
    } catch (e) {
      return null;
    }
  });
}
function updateFetchJson(url) {
  return __async(this, null, function* () {
    let ctl = null;
    let timer = null;
    try {
      if (typeof AbortController === "function") {
        ctl = new AbortController();
        timer = setTimeout(() => ctl.abort(), 8e3);
      }
    } catch (e) {
      ctl = null;
    }
    try {
      const res = yield fetch(url, { cache: "no-store", signal: ctl ? ctl.signal : void 0 });
      if (!res || !res.ok) return null;
      return yield res.json();
    } catch (e) {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  });
}
function updateFetchManifest() {
  return __async(this, null, function* () {
    const data = yield updateFetchJson(UPDATE_MANIFEST_URL + "?t=" + Date.now());
    if (!data || typeof data.versionCode !== "number") return null;
    return data;
  });
}
function updateParseSemver(v) {
  const m = String(v || "").trim().match(/^v?(\d+)\.(\d+)\.(\d+)/);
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
function updateManifestFromRelease(rel, installed) {
  if (!rel || !installed || !installed.version) return null;
  const tag = String(rel.tag_name || "").trim();
  const versionName = tag.replace(/^v/i, "");
  if (!updateSemverNewer(versionName, installed.version)) return null;
  const assets = Array.isArray(rel.assets) ? rel.assets : [];
  const apk = assets.find((a) => a && /\.apk$/i.test(String(a.name || "")) && a.browser_download_url);
  if (!apk) return null;
  const notes = String(rel.body || "").split(/\r?\n/).map((line) => line.replace(/^\s*(?:[-*+]|#+)\s*/, "").trim()).filter(Boolean).slice(0, 5);
  return {
    versionName,
    versionCode: (Number(installed.build) || 0) + 1,
    apkUrl: apk.browser_download_url,
    notes
  };
}
function updateFetchReleaseManifest(installed) {
  return __async(this, null, function* () {
    if (!installed || !installed.version) return null;
    const rel = yield updateFetchJson(UPDATE_RELEASE_API_URL);
    return updateManifestFromRelease(rel, installed);
  });
}
function updateFetchLatest(installed) {
  return __async(this, null, function* () {
    const fromRelease = yield updateFetchReleaseManifest(installed);
    if (fromRelease) return fromRelease;
    return updateFetchManifest();
  });
}
function updateHasNewer() {
  if (!updateLatest || !updateInstalled) return false;
  if (!updateLatest.versionCode) return false;
  return updateLatest.versionCode > updateInstalled.build;
}
function updateIsSnoozed() {
  const until = Number(localStorage.getItem(UPDATE_KEY_SNOOZE) || 0);
  return until > Date.now();
}
function showUpdateBanner(mode) {
  const b = updateEl("updateBanner");
  if (!b) return;
  const title = updateEl("ubTitle");
  const sub = updateEl("ubSub");
  const notes = updateEl("ubNotes");
  const btn = updateEl("ubUpdateBtn");
  if (!title || !sub || !notes || !btn) return;
  if (mode === "apk") {
    const v = updateLatest && updateLatest.versionName || "";
    title.textContent = "\u0641\u064A\u0647 \u062A\u062D\u062F\u064A\u062B \u062C\u062F\u064A\u062F";
    sub.textContent = v ? "\u0627\u0644\u0646\u0633\u062E\u0629 " + v + " \u0646\u0632\u0644\u062A" : "\u0646\u0633\u062E\u0629 \u062C\u062F\u064A\u062F\u0629 \u0646\u0632\u0644\u062A";
    notes.innerHTML = "";
    (updateLatest && updateLatest.notes || []).slice(0, 5).forEach((n) => {
      const li = document.createElement("li");
      li.textContent = n;
      notes.appendChild(li);
    });
    notes.hidden = !notes.children.length;
    btn.textContent = "\u062A\u062D\u062F\u064A\u062B \u0627\u0644\u0622\u0646";
  } else {
    title.textContent = "\u0641\u064A\u0647 \u062A\u062D\u062F\u064A\u062B \u062C\u0627\u0647\u0632";
    sub.textContent = "\u0627\u0636\u063A\u0637 \u062A\u062D\u062F\u064A\u062B \u0639\u0634\u0627\u0646 \u062A\u0641\u062A\u062D \u0622\u062E\u0631 \u0646\u0633\u062E\u0629";
    notes.innerHTML = "";
    notes.hidden = true;
    btn.textContent = "\u062A\u062D\u062F\u064A\u062B";
  }
  b.dataset.mode = mode;
  b.hidden = false;
  const later = updateEl("ubLaterBtn");
  if (later) later.hidden = false;
}
function hideUpdateBanner() {
  const b = updateEl("updateBanner");
  if (b) {
    b.hidden = true;
    b.dataset.mode = "";
  }
}
function renderUpdateState() {
  if (updateHasNewer() && !updateIsSnoozed()) {
    showUpdateBanner("apk");
    return;
  }
  if (swWaiting) {
    showUpdateBanner("sw");
    return;
  }
  hideUpdateBanner();
}
function openUpdateUrl(url) {
  return __async(this, null, function* () {
    if (!url) return false;
    if (updateIsNative()) {
      try {
        const B = window.Capacitor.Plugins.Browser;
        if (B && B.open) {
          yield B.open({ url, windowName: "_system" });
          return true;
        }
      } catch (e) {
      }
    }
    try {
      window.open(url, "_blank", "noopener");
      return true;
    } catch (e) {
      return false;
    }
  });
}
function updateInstaller() {
  try {
    return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.ApkInstaller || null;
  } catch (e) {
    return null;
  }
}
function installUpdateInApp(url) {
  return __async(this, null, function* () {
    const P = updateInstaller();
    if (!P || !P.installUpdate) return { ok: false, reason: "no_plugin" };
    try {
      let can = null;
      if (P.canInstall) {
        try {
          can = yield P.canInstall();
        } catch (e) {
          can = null;
        }
      }
      if (can && can.allowed === false) return { ok: false, reason: "permission" };
      const r = yield P.installUpdate({ url });
      if (r && r.ok) return { ok: true };
      return { ok: false, reason: r && r.error || "failed" };
    } catch (e) {
      return { ok: false, reason: "permission" };
    }
  });
}
const GUIDE_STEPS = {
  inapp: [
    "\u0627\u0644\u062A\u0646\u0632\u064A\u0644 \u0634\u063A\u0627\u0644 \u062F\u0644\u0648\u0642\u062A\u064A \u062C\u0648\u0651\u0647 \u0627\u0644\u062A\u0637\u0628\u064A\u0642\u060C \u0627\u0633\u062A\u0646\u0649 \u062B\u0627\u0646\u064A\u0629.",
    "\u0644\u0645\u0627 \u064A\u062E\u0644\u0635\u060C \u0623\u0646\u062F\u0631\u0648\u064A\u062F \u0647\u064A\u0641\u062A\u062D \u0645\u0631\u0628\u0639 \u0627\u0644\u062A\u062B\u0628\u064A\u062A \u0639\u0644\u0649 \u0637\u0648\u0644.",
    "\u0627\u0636\u063A\u0637 \xAB\u062A\u062B\u0628\u064A\u062A\xBB. \u0627\u0644\u0646\u0633\u062E\u0629 \u0627\u0644\u062C\u062F\u064A\u062F\u0629 \u0628\u062A\u062A\u062B\u0628\u062A \u0641\u0648\u0642 \u0627\u0644\u0642\u062F\u064A\u0645\u0629 \u0648\u0643\u0644 \u0628\u064A\u0627\u0646\u0627\u062A\u0643 \u0628\u062A\u0641\u0636\u0644 \u0632\u064A \u0645\u0627 \u0647\u064A."
  ],
  permission: [
    "\u0623\u0646\u062F\u0631\u0648\u064A\u062F \u0645\u0634 \u0633\u0627\u0645\u062D \u0644\u0644\u062A\u0637\u0628\u064A\u0642 \u0625\u0646\u0647 \u064A\u062B\u0628\u0651\u062A \u0646\u0633\u062E\u0629 \u062C\u062F\u064A\u062F\u0629 \u0644\u0648\u062D\u062F\u0647.",
    "\u0627\u0636\u063A\u0637 \u0627\u0644\u0632\u0631 \u062A\u062D\u062A \u0648\u0627\u0633\u0645\u062D \xAB\u0627\u0644\u062A\u062B\u0628\u064A\u062A \u0645\u0646 \u0647\u0630\u0627 \u0627\u0644\u0645\u0635\u062F\u0631\xBB.",
    "\u0627\u0631\u062C\u0639 \u0644\u0644\u062A\u0637\u0628\u064A\u0642 \u0648\u0627\u0636\u063A\u0637 \xAB\u062A\u062D\u062F\u064A\u062B \u0627\u0644\u0622\u0646\xBB \u062A\u0627\u0646\u064A\u060C \u0648\u0647\u064A\u0643\u0645\u0651\u0644 \u0644\u0648\u062D\u062F\u0647."
  ],
  browser: [
    "\u0646\u0632\u0651\u0644 \u0645\u0644\u0641 \u0627\u0644\u062A\u0637\u0628\u064A\u0642 (APK) \u0645\u0646 \u0627\u0644\u0635\u0641\u062D\u0629 \u0627\u0644\u0644\u064A \u0647\u062A\u0641\u062A\u062D.",
    "\u0644\u0645\u0627 \u064A\u062E\u0644\u0635 \u0627\u0644\u062A\u0646\u0632\u064A\u0644\u060C \u0627\u0641\u062A\u062D \u0627\u0644\u0625\u0634\u0639\u0627\u0631 \u0627\u0644\u0644\u064A \u0641\u0648\u0642 \u0623\u0648 \u0627\u0644\u0645\u0644\u0641 \u0645\u0646 \u0645\u062C\u0644\u062F \u0627\u0644\u062A\u0646\u0632\u064A\u0644\u0627\u062A.",
    "\u0644\u0648 \u0638\u0647\u0631\u062A \u0631\u0633\u0627\u0644\u0629 \xAB\u0627\u0644\u062A\u062B\u0628\u064A\u062A \u0645\u0646 \u0645\u0635\u0627\u062F\u0631 \u063A\u064A\u0631 \u0645\u0639\u0631\u0648\u0641\u0629\xBB\u060C \u0627\u0633\u0645\u062D \u0644\u0644\u0645\u062A\u0635\u0641\u062D \u0625\u0646\u0647 \u064A\u062B\u0628\u0651\u062A.",
    "\u0627\u0636\u063A\u0637 \xAB\u062A\u062B\u0628\u064A\u062A\xBB. \u0627\u0644\u0646\u0633\u062E\u0629 \u0627\u0644\u062C\u062F\u064A\u062F\u0629 \u0628\u062A\u062A\u062B\u0628\u062A \u0641\u0648\u0642 \u0627\u0644\u0642\u062F\u064A\u0645\u0629 \u0648\u0643\u0644 \u0628\u064A\u0627\u0646\u0627\u062A\u0643 \u0628\u062A\u0641\u0636\u0644 \u0632\u064A \u0645\u0627 \u0647\u064A."
  ]
};
function showInstallGuide(opened, mode) {
  const m = updateEl("updateGuideModal");
  const kind = mode || "browser";
  const lead = updateEl("guideLead");
  const steps = updateEl("guideSteps");
  const allow = updateEl("allowInstallBtn");
  const again = updateEl("updateOpenAgainBtn");
  if (lead) {
    lead.textContent = kind === "inapp" ? "\u0628\u0646\u0646\u0632\u0651\u0644 \u0627\u0644\u0646\u0633\u062E\u0629 \u0627\u0644\u062C\u062F\u064A\u062F\u0629 \u062C\u0648\u0651\u0647 \u0627\u0644\u062A\u0637\u0628\u064A\u0642\u060C \u0648\u0645\u0634 \u0645\u062D\u062A\u0627\u062C \u062A\u0641\u062A\u062D \u0627\u0644\u0645\u062A\u0635\u0641\u062D." : kind === "permission" ? "\u0645\u062D\u062A\u0627\u062C\u064A\u0646 \u0625\u0630\u0646 \u0645\u0631\u0629 \u0648\u0627\u062D\u062F\u0629 \u0628\u0633 \u0639\u0634\u0627\u0646 \u0646\u062B\u0628\u0651\u062A \u0627\u0644\u062A\u062D\u062F\u064A\u062B \u0645\u0646 \u062C\u0648\u0651\u0647 \u0627\u0644\u062A\u0637\u0628\u064A\u0642." : "\u0644\u0648 \u0627\u0644\u062A\u0646\u0632\u064A\u0644 \u0627\u0644\u062C\u0648\u0651\u0627\u0646\u064A \u0645\u0634 \u0645\u062A\u0627\u062D\u060C \u0647\u0646\u0643\u0645\u0651\u0644 \u0645\u0646 \u0627\u0644\u0645\u062A\u0635\u0641\u062D.";
  }
  if (steps) steps.innerHTML = (GUIDE_STEPS[kind] || GUIDE_STEPS.browser).map((t) => "<li>" + escHtml(t) + "</li>").join("");
  if (allow) allow.classList.toggle("hidden", kind !== "permission");
  if (again) again.classList.toggle("hidden", kind === "inapp");
  if (m && typeof openModal === "function") openModal("updateGuideModal");
  if (!opened && kind === "browser") updateToast("\u0645\u0642\u062F\u0631\u062A\u0634 \u0623\u0641\u062A\u062D \u0627\u0644\u0645\u062A\u0635\u0641\u062D\u060C \u062C\u0631\u0651\u0628 \u062A\u0627\u0646\u064A", "error");
}
function escHtml(t) {
  return String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}
function updateBannerAction() {
  return __async(this, null, function* () {
    const b = updateEl("updateBanner");
    const mode = b && b.dataset.mode || (updateHasNewer() ? "apk" : "sw");
    if (mode === "sw") {
      applySwUpdate();
      return;
    }
    const url = updateLatest && updateLatest.apkUrl || "";
    if (!url) {
      updateToast("\u0631\u0627\u0628\u0637 \u0627\u0644\u062A\u062D\u062F\u064A\u062B \u0645\u0634 \u0645\u062A\u0627\u062D \u062F\u0644\u0648\u0642\u062A\u064A\u060C \u062C\u0631\u0651\u0628 \u0628\u0639\u062F \u0634\u0648\u064A\u0629", "error");
      return;
    }
    if (updateBusy) return;
    updateBusy = true;
    try {
      if (updateIsNative()) {
        updateToast("\u0628\u0646\u0646\u0632\u0651\u0644 \u0627\u0644\u062A\u062D\u062F\u064A\u062B\u2026", "info");
        const res = yield installUpdateInApp(url);
        if (res.ok) {
          updateBusy = false;
          showInstallGuide(true, "inapp");
          return;
        }
        if (res.reason === "permission" || res.reason === "needs_permission") {
          updateBusy = false;
          showInstallGuide(false, "permission");
          return;
        }
      }
      const opened = yield openUpdateUrl(url);
      updateBusy = false;
      showInstallGuide(opened, "browser");
    } catch (e) {
      updateBusy = false;
      const opened = yield openUpdateUrl(url);
      showInstallGuide(opened, "browser");
    }
  });
}
function checkForUpdate(force) {
  return __async(this, null, function* () {
    const cached = updateReadCache(UPDATE_KEY_MANIFEST);
    if (cached) updateLatest = cached;
    const last = Number(localStorage.getItem(UPDATE_KEY_CHECKED) || 0);
    const due = !!force || Date.now() - last > UPDATE_CHECK_EVERY_MS;
    if (!updateInstalled) updateInstalled = yield updateInstalledInfo();
    if (due) {
      const fresh = yield updateFetchLatest(updateInstalled);
      if (fresh) {
        updateLatest = fresh;
        updateWriteCache(UPDATE_KEY_MANIFEST, fresh);
        try {
          localStorage.setItem(UPDATE_KEY_CHECKED, String(Date.now()));
        } catch (e) {
        }
      }
    }
    renderUpdateState();
  });
}
function checkForUpdateManual() {
  return __async(this, null, function* () {
    const st = updateEl("aboutUpdateState");
    if (st) st.textContent = "\u0628\u064A\u062F\u0648\u0651\u0631...";
    yield checkForUpdate(true);
    if (!updateInstalled) {
      if (st) st.textContent = "";
      updateToast("\u0645\u0634 \u0642\u0627\u062F\u0631 \u0623\u0642\u0631\u0627 \u0646\u0633\u062E\u0629 \u0627\u0644\u062A\u0637\u0628\u064A\u0642\u060C \u062C\u0631\u0651\u0628 \u062A\u0641\u062A\u062D \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0645\u0646 \u062C\u062F\u064A\u062F", "error");
      return;
    }
    if (updateHasNewer()) {
      if (st) st.textContent = "\u0641\u064A\u0647 \u0646\u0633\u062E\u0629 " + (updateLatest && updateLatest.versionName || "\u062C\u062F\u064A\u062F\u0629");
      updateToast("\u0641\u064A\u0647 \u062A\u062D\u062F\u064A\u062B \u062C\u062F\u064A\u062F \u2713", "info");
    } else {
      if (st) st.textContent = "\u0625\u0646\u062A \u0639\u0644\u0649 \u0622\u062E\u0631 \u0646\u0633\u062E\u0629";
      updateToast("\u0625\u0646\u062A \u0639\u0644\u0649 \u0622\u062E\u0631 \u0646\u0633\u062E\u0629 \u2713", "success");
    }
  });
}
function applySwUpdate() {
  const done = () => {
    swReloading = false;
    location.reload();
  };
  try {
    navigator.serviceWorker.getRegistration().then((reg) => {
      const w = reg && (reg.waiting || reg.installing);
      if (!w) {
        done();
        return;
      }
      swReloading = true;
      try {
        w.postMessage({ type: "SKIP_WAITING" });
      } catch (e) {
      }
      setTimeout(() => {
        if (swReloading) done();
      }, 1500);
    }).catch(() => done());
  } catch (e) {
    done();
  }
}
function initServiceWorkerUpdates() {
  if (updateIsNative()) return;
  if (!("serviceWorker" in navigator)) return;
  swHadController = !!navigator.serviceWorker.controller;
  try {
    navigator.serviceWorker.register("./sw.js").then((reg) => {
      if (reg.waiting && swHadController) {
        swWaiting = true;
        renderUpdateState();
      }
      reg.addEventListener("updatefound", () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener("statechange", () => {
          if (nw.state === "installed" && navigator.serviceWorker.controller) {
            swWaiting = true;
            renderUpdateState();
          }
        });
      });
      setInterval(() => {
        try {
          reg.update();
        } catch (e) {
        }
      }, UPDATE_SW_EVERY_MS);
    }).catch(() => {
    });
  } catch (e) {
  }
  try {
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (swReloading) {
        swReloading = false;
        location.reload();
        return;
      }
      if (!swHadController) {
        swHadController = true;
        return;
      }
      swWaiting = true;
      renderUpdateState();
    });
  } catch (e) {
  }
}
function bindUpdateUi() {
  const btn = updateEl("ubUpdateBtn");
  if (btn) btn.addEventListener("click", updateBannerAction);
  const later = updateEl("ubLaterBtn");
  if (later) later.addEventListener("click", () => {
    const b = updateEl("updateBanner");
    const mode = b && b.dataset.mode || "";
    if (mode === "apk") {
      try {
        localStorage.setItem(UPDATE_KEY_SNOOZE, String(Date.now() + UPDATE_SNOOZE_MS));
      } catch (e) {
      }
    }
    hideUpdateBanner();
  });
  const again = updateEl("updateOpenAgainBtn");
  if (again) again.addEventListener("click", () => __async(null, null, function* () {
    const url = updateLatest && updateLatest.apkUrl || "";
    if (!url) {
      updateToast("\u0631\u0627\u0628\u0637 \u0627\u0644\u062A\u062D\u062F\u064A\u062B \u0645\u0634 \u0645\u062A\u0627\u062D \u062F\u0644\u0648\u0642\u062A\u064A", "error");
      return;
    }
    yield openUpdateUrl(url);
  }));
  const allow = updateEl("allowInstallBtn");
  if (allow) allow.addEventListener("click", () => __async(null, null, function* () {
    const P = updateInstaller();
    if (!P || !P.openSettings) {
      updateToast("\u0627\u0641\u062A\u062D \u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0648\u0627\u0633\u0645\u062D \u0628\u0627\u0644\u062A\u062B\u0628\u064A\u062A", "error");
      return;
    }
    try {
      yield P.openSettings();
    } catch (e) {
      updateToast("\u0645\u0642\u062F\u0631\u062A\u0634 \u0623\u0641\u062A\u062D \u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A", "error");
    }
  }));
  const manual = updateEl("checkUpdateBtn");
  if (manual) manual.addEventListener("click", checkForUpdateManual);
  initServiceWorkerUpdates();
  checkForUpdate(false);
  setInterval(() => {
    checkForUpdate(false);
  }, UPDATE_SW_EVERY_MS);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bindUpdateUi);
else bindUpdateUi();
