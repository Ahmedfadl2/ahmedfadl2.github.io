(function () {
  function gapOK() {
    try { return !!(window.CSS && CSS.supports && CSS.supports("gap", "1px")); } catch (e) { return false; }
  }
  function chromeMajor() {
    var m = /Chrome\/(\d+)/.exec(navigator.userAgent || "");
    return m ? parseInt(m[1], 10) : 0;
  }
  function supported() {
    if (!gapOK()) return false;
    var v = chromeMajor();
    if (v && v < 84) return false;
    return true;
  }
  function skip() { try { return localStorage.getItem("wvGateSkip") === "1"; } catch (e) { return false; } }
  function show() {
    var d = document.createElement("div");
    d.id = "wvGate";
    d.setAttribute("dir", "rtl");
    d.style.cssText = "position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;background:#05100d;color:#e6f4ee;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:28px;text-align:center;font-family:system-ui,-apple-system,'Segoe UI',Tahoma,sans-serif";
    var icon = document.createElement("div");
    icon.textContent = "⚠️";
    icon.style.cssText = "font-size:38px;line-height:1";
    var t = document.createElement("div");
    t.style.cssText = "font-size:17px;font-weight:700;line-height:1.7";
    t.textContent = "التطبيق محتاج نسخة أحدث من أندرويد سيستم ويب فيو";
    var p = document.createElement("div");
    p.style.cssText = "font-size:13px;line-height:1.9;color:#9fc4b6;max-width:320px";
    p.textContent = "من غير التحديث ممكن الشاشات تطلع مش مرتبة. التحديث مجاني ومن بلاي ستور.";
    var go = document.createElement("a");
    go.href = "https://play.google.com/store/apps/details?id=com.google.android.webview";
    go.textContent = "افتح بلاي ستور";
    go.style.cssText = "display:inline-block;padding:13px 26px;border-radius:14px;background:#10b981;color:#04231a;font-weight:800;font-size:15px;text-decoration:none";
    var later = document.createElement("button");
    later.type = "button";
    later.textContent = "كمّل برضه";
    later.style.cssText = "background:none;border:0;color:#7ea99b;font-size:12.5px;text-decoration:underline;padding:6px";
    later.onclick = function () { try { localStorage.setItem("wvGateSkip", "1"); } catch (e) {} d.parentNode && d.parentNode.removeChild(d); };
    d.appendChild(icon); d.appendChild(t); d.appendChild(p); d.appendChild(go); d.appendChild(later);
    (document.body || document.documentElement).appendChild(d);
  }
  if (supported() || skip()) return;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", show);
  else show();
})();
