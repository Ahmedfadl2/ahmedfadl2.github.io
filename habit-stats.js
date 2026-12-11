/* ==========================================================
   إحصائيات كل عادة: سلسلة، أطول سلسلة، نسبة التزام، وهيت ماب
   كل الحساب من history (مفتاح r_<id>_<date>) — مش من r.done،
   عشان اليوم يفضل محسوب حتى لو ألغى الإنجاز بعدين.
   ========================================================== */

function habitSet(id) {
  const set = new Set();
  (state.history || []).forEach((h) => {
    const k = String(h.key || "");
    if (k.indexOf("r_" + id + "_") === 0 && h.date) set.add(h.date);
  });
  return set;
}
function habitDueOn(r, ds) {
  const dow = new Date(ds + "T00:00:00").getDay();
  if (r.repeat === "weekly") return (r.days || []).includes(dow);
  if (r.repeat === "once") return r.date === ds;
  return true;
}
function habitStats(id) {
  const r = state.reminders.find((x) => x.id === id);
  if (!r) return null;
  const set = habitSet(id);
  const days = Array.from(set).sort();
  const best = achBestRun(set);
  const cur = achCurrentRun(set);
  // نسبة الالتزام: الأيام اللي كانت مستحقة من أول نشاط لحد النهاردة
  let due = 0, hit = 0;
  const rest = state.restDays || {};
  if (days.length) {
    const from = new Date(days[0] + "T00:00:00");
    const today = new Date(todayStr() + "T00:00:00");
    let d = new Date(from);
    let guard = 0;
    while (d <= today && guard++ < 1200) {
      const ds = todayStr(d);
      if (habitDueOn(r, ds) && !rest[ds]) {
        due += 1;
        if (set.has(ds)) hit += 1;
      }
      d = addDays(d, 1);
    }
  }
  return {
    id, title: r.title || catOf(r.categoryId).name, cat: catOf(r.categoryId),
    total: days.length, best, cur,
    rate: due ? Math.round(hit / due * 100) : 0,
    due, hit, first: days[0] || null, last: days[days.length - 1] || null,
    set
  };
}
function habitHeatmapHtml(st, weeks) {
  const n = weeks || 16;
  const rest = state.restDays || {};
  const r = state.reminders.find((x) => x.id === st.id);
  const today = new Date(todayStr() + "T00:00:00");
  const start = addDays(today, -(n * 7 - 1));
  const shift = start.getDay();
  const from = addDays(start, -shift);
  const cells = [];
  const cur = new Date(from);
  let guard = 0;
  while (cur <= today && guard++ < n * 7 + 14) {
    const ds = todayStr(cur);
    const done = st.set.has(ds);
    const isRest = !!rest[ds];
    const due = r ? habitDueOn(r, ds) : true;
    let cls = "hs-c0";
    if (done) cls = "hs-c3";
    else if (isRest) cls = "hs-rest";
    else if (!due) cls = "hs-off";
    const title = ds + " · " + (done ? "تم" : isRest ? "راحة" : due ? "فايت" : "مش مستحق");
    cells.push('<i class="' + cls + '" title="' + title + '"></i>');
    cur.setDate(cur.getDate() + 1);
  }
  return '<div class="hs-hm">' + cells.join("") + "</div>";
}
function habitRowHtml(st) {
  const cat = st.cat;
  return `
    <div class="hs-item" data-hs="${esc(st.id)}">
      <button class="hs-row" type="button" data-hs-toggle="${esc(st.id)}">
        <span class="hs-ico" style="background:${cat.color}1a;color:${cat.color}">${cat.icon}</span>
        <span class="hs-main">
          <span class="hs-title">${esc(st.title)}</span>
          <span class="hs-sub">سلسلة ${st.cur}${st.cur ? " 🔥" : ""} · أطول ${st.best} · ${st.total} إنجاز</span>
        </span>
        <span class="hs-rate ${st.rate >= 70 ? "good" : st.rate >= 40 ? "mid" : "low"}">${st.rate}%</span>
        <span class="hs-chev">›</span>
      </button>
      <div class="hs-panel" data-hs-panel="${esc(st.id)}" hidden>
        ${habitHeatmapHtml(st)}
        <div class="hs-facts">
          <span><b>${st.hit}</b> من <b>${st.due}</b> يوم مستحق</span>
          <span>آخر إنجاز: <b>${st.last ? shortDate(st.last) : "—"}</b></span>
        </div>
      </div>
    </div>`;
}
function shortDate(ds) {
  try {
    return new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "short" }).format(new Date(ds + "T00:00:00"));
  } catch (e) { return ds; }
}
function renderHabitStats() {
  const box = document.getElementById("habitStatsBox");
  if (!box) return;
  const list = (state.reminders || []).filter((r) => r.enabled !== false || Object.keys(r.done || {}).length);
  if (!list.length) {
    box.innerHTML = `<div class="empty"><span class="big">🔁</span>لسه مفيش عادات — ضيف أول تنبيه وهتلاقي هنا سلسلته وخريطته</div>`;
    return;
  }
  const stats = list.map((r) => habitStats(r.id)).filter(Boolean);
  stats.sort((a, b) => b.cur - a.cur || b.total - a.total);
  box.innerHTML = stats.map(habitRowHtml).join("");
  box.querySelectorAll("[data-hs-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.hsToggle;
      const panel = box.querySelector('[data-hs-panel="' + id + '"]');
      if (!panel) return;
      const open = !panel.hasAttribute("hidden");
      if (open) panel.setAttribute("hidden", "");
      else panel.removeAttribute("hidden");
      btn.classList.toggle("open", !open);
    });
  });
}
document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => { try { renderHabitStats(); } catch (e) {} }, 400);
});
