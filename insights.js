/* ==========================================================
   نظرة عامة على الإحصائيات: القوة، خط الالتزام، وأبرز الأرقام
   ========================================================== */

let __insightChart = null;

function insightsData() {
  const today = new Date();
  const since = todayStr(addDays(today, -29));
  let due = 0, hit = 0;
  for (let i = 0; i < 30; i++) {
    const ds = todayStr(addDays(today, -i));
    let list = [];
    try { list = dueOn(ds); } catch (e) { list = []; }
    due += list.length;
    hit += list.filter((r) => r.done && r.done[ds]).length;
  }
  const adherence = due ? hit / due : 0;
  const streakPart = Math.min(30, state.stats.currentStreak || 0) / 30;
  const activeDays = new Set((state.history || []).filter((h) => h.date && h.date >= since).map((h) => h.date)).size;
  const activePart = Math.min(30, activeDays) / 30;
  const score = Math.round((adherence * 0.5 + streakPart * 0.3 + activePart * 0.2) * 100);

  // 8 أسابيع، كل أسبوع من السبت للجمعة (نفس ترتيب أيام التطبيق)
  const weeks = [];
  for (let w = 7; w >= 0; w--) {
    const end = addDays(today, -w * 7);
    const start = addDays(end, -6);
    const from = todayStr(start), to = todayStr(end);
    const n = (state.history || []).filter((h) => h.date >= from && h.date <= to).length;
    weeks.push({ from, to, n, label: new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "short" }).format(start) });
  }
  const stats = (state.reminders || []).map((r) => habitStats(r.id)).filter(Boolean).filter((s) => s.due >= 3);
  stats.sort((a, b) => b.rate - a.rate);
  const best = stats[0] || null;
  const last = stats.length > 1 ? stats[stats.length - 1] : null;
  const worst = last && best && last.rate < best.rate ? last : null;
  return {
    score, adherence: Math.round(adherence * 100), activeDays, weeks,
    best, worst, due, hit,
    level: score >= 80 ? "قوة عالية" : score >= 55 ? "قوة كويسة" : score >= 30 ? "في الطريق" : "بداية"
  };
}

function insightsHtml(d) {
  const color = d.score >= 80 ? "var(--success)" : d.score >= 55 ? "var(--p1)" : d.score >= 30 ? "var(--warn)" : "var(--danger)";
  const row = (k, v) => `<div class="in-row"><span>${k}</span><b>${v}</b></div>`;
  return `
    <div class="in-strength glass">
      <div class="in-ring">
        <svg viewBox="0 0 110 110" width="96" height="96" aria-hidden="true">
          <circle cx="55" cy="55" r="46" fill="none" stroke="var(--soft2)" stroke-width="9"/>
          <circle cx="55" cy="55" r="46" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round"
            stroke-dasharray="${(2 * Math.PI * 46).toFixed(1)}"
            stroke-dashoffset="${(2 * Math.PI * 46 * (1 - d.score / 100)).toFixed(1)}"
            transform="rotate(-90 55 55)"/>
        </svg>
        <div class="in-ring-num"><b>${d.score}</b><span>القوة</span></div>
      </div>
      <div class="in-strength-main">
        <div class="in-strength-title">${d.level}</div>
        <div class="in-strength-sub">الالتزام ${d.adherence}% · ${d.activeDays} يوم نشاط في آخر 30 يوم</div>
      </div>
    </div>
    <div class="card in-chart-card">
      <div class="in-chart-head"><span>آخر 8 أسابيع</span><b>${d.weeks.reduce((s, w) => s + w.n, 0)} إنجاز</b></div>
      <div class="in-chart-wrap"><canvas id="chartTrend"></canvas></div>
    </div>
    <div class="card in-rows">
      ${d.best ? row("أقوى عادة", `${d.best.cat.icon} ${esc(d.best.title)} · ${d.best.rate}%`) : ""}
      ${d.worst ? row("أضعف عادة", `${d.worst.cat.icon} ${esc(d.worst.title)} · ${d.worst.rate}%`) : ""}
      ${row("إجمالي الإنجازات", String((state.history || []).length))}
      ${row("أطول سلسلة", (state.stats.longestStreak || 0) + " يوم")}
    </div>`;
}

function renderInsights() {
  const box = document.getElementById("insightsBox");
  if (!box) return;
  let d;
  try { d = insightsData(); } catch (e) { console.warn("insights", e); return; }
  box.innerHTML = insightsHtml(d);
  if (typeof Chart === "undefined") return;
  const el = document.getElementById("chartTrend");
  if (!el) return;
  if (__insightChart) { try { __insightChart.destroy(); } catch (e) {} __insightChart = null; }
  try {
    __insightChart = new Chart(el, {
      type: "line",
      data: {
        labels: d.weeks.map((w) => w.label),
        datasets: [{
          data: d.weeks.map((w) => w.n),
          borderColor: getComputedStyle(document.documentElement).getPropertyValue("--p1").trim() || "#10b981",
          backgroundColor: "rgba(16,185,129,.15)",
          fill: true,
          tension: 0.35,
          pointRadius: 3,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: "#64748b", font: { size: 9, family: "Cairo" } } },
          y: { beginAtZero: true, grid: { color: "rgba(148,163,184,.15)" }, ticks: { color: "#64748b", font: { size: 9, family: "Cairo" }, precision: 0 } }
        }
      }
    });
  } catch (e) { console.warn("trend chart", e); }
}

document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => { try { renderInsights(); } catch (e) {} }, 420);
});
