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
const REST_LIMIT_PER_MONTH = 2;
function restDays() {
  return state.restDays = state.restDays || {};
}
function restUsedThisMonth() {
  const ym = todayStr().slice(0, 7);
  return Object.keys(restDays()).filter((d) => d.slice(0, 7) === ym).length;
}
function extraRest() {
  return state.smart && state.smart.extraRest || 0;
}
function extraRestCredit(n) {
  const s = state.smart = state.smart || {};
  s.extraRest = Math.max(0, (s.extraRest || 0) + (n || 1));
  save();
  return s.extraRest;
}
function restLeft() {
  return Math.max(0, REST_LIMIT_PER_MONTH + extraRest() - restUsedThisMonth());
}
function isRestDay(ds) {
  return !!restDays()[ds || todayStr()];
}
function toggleRestDay(ds) {
  const day = ds || todayStr();
  const r = restDays();
  if (r[day]) {
    delete r[day];
    recomputeStats();
    save();
    renderAll();
    toast("تم إلغاء يوم الراحة", "info");
    return;
  }
  if (state.history.some((h) => h.date === day)) {
    toast("اليوم فيه إنجاز بالفعل — مش محتاج راحة", "error");
    return;
  }
  if (restLeft() <= 0) {
    toast("خلصت أيام الراحة الشهر ده (2 في الشهر)", "error");
    return;
  }
  r[day] = { at: Date.now() };
  recomputeStats();
  save();
  renderAll();
  toast("يوم راحة محسوب — سلسلتك محفوظة 🌙", "success");
}
function renderRestChip() {
  const b = document.getElementById("restBtn");
  if (!b) return;
  const on = isRestDay();
  const left = restLeft();
  b.textContent = on ? "🌙 يوم راحة (متسجّل)" : `🌙 يوم راحة (${left} متاح)`;
  b.classList.toggle("on", on);
  b.classList.toggle("dim", !on && left === 0);
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function buildShareCard() {
  const W = 1080, H = 1350;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d");
  try {
    x.direction = "rtl";
  } catch (e) {
  }
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#12b981");
  g.addColorStop(1, "#046c4e");
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  const rg = x.createRadialGradient(W * 0.82, H * 0.1, 0, W * 0.82, H * 0.1, 620);
  rg.addColorStop(0, "rgba(255,255,255,.22)");
  rg.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = rg;
  x.fillRect(0, 0, W, H);
  x.textAlign = "center";
  x.fillStyle = "#ffffff";
  x.font = '800 58px Cairo, "Segoe UI", Tahoma, sans-serif';
  x.fillText("العادات الذرية", W / 2, 158);
  x.globalAlpha = 0.78;
  x.font = '600 30px Cairo, "Segoe UI", Tahoma, sans-serif';
  x.fillText("عادات صغيرة، فرق كبير", W / 2, 214);
  x.globalAlpha = 1;
  const st = state.stats.currentStreak || 0;
  x.font = '800 260px Cairo, "Segoe UI", Tahoma, sans-serif';
  x.fillText(String(st), W / 2, 560);
  x.font = '700 52px Cairo, "Segoe UI", Tahoma, sans-serif';
  x.fillText("يوم متواصل", W / 2, 646);
  const days = weeklyRange(0);
  const pts = weeklyPointsFor(days);
  const done = days.filter((d) => pts[d] > 0).length;
  x.globalAlpha = 0.85;
  x.font = '600 34px Cairo, "Segoe UI", Tahoma, sans-serif';
  x.fillText(done + " من 7 أيام فيها إنجاز", W / 2, 726);
  x.globalAlpha = 1;
  const n = 7, bw = 96, gap = 22;
  const total = n * bw + (n - 1) * gap;
  const sx = (W - total) / 2, y = 790;
  days.forEach((d, i) => {
    const has = pts[d] > 0;
    const rest = isRestDay(d);
    const px = sx + i * (bw + gap);
    x.fillStyle = has ? "#ffffff" : rest ? "rgba(255,255,255,.34)" : "rgba(255,255,255,.15)";
    roundRect(x, px, y, bw, bw, 24);
    x.fill();
    x.fillStyle = has ? "#047857" : "#ffffff";
    if (has) {
      x.font = '800 46px Cairo, "Segoe UI", Tahoma, sans-serif';
      x.fillText("✓", px + bw / 2, y + bw / 2 + 17);
    } else if (rest) {
      x.font = '700 40px Cairo, "Segoe UI", Tahoma, sans-serif';
      x.fillText("🌙", px + bw / 2, y + bw / 2 + 15);
    } else {
      x.font = '700 30px Cairo, "Segoe UI", Tahoma, sans-serif';
      x.fillText(weeklyDayName(d).slice(0, 3), px + bw / 2, y + bw / 2 + 11);
    }
  });
  const nm = typeof motivName === "function" ? motivName() : "";
  if (nm) {
    x.font = '800 54px Cairo, "Segoe UI", Tahoma, sans-serif';
    x.fillText(nm, W / 2, 1060);
  }
  x.globalAlpha = 0.8;
  x.font = '600 32px Cairo, "Segoe UI", Tahoma, sans-serif';
  x.fillText((state.stats.totalPoints || 0) + " نقطة إجمالًا", W / 2, nm ? 1120 : 1070);
  x.globalAlpha = 1;
  x.fillStyle = "rgba(255,255,255,.16)";
  roundRect(x, W / 2 - 250, H - 190, 500, 92, 46);
  x.fill();
  x.fillStyle = "#ffffff";
  x.font = '700 30px Cairo, "Segoe UI", Tahoma, sans-serif';
  x.fillText("ahmedfadl2.github.io", W / 2, H - 132);
  return c;
}
function shareProgress() {
  let dataUrl = "";
  try {
    dataUrl = buildShareCard().toDataURL("image/png");
  } catch (e) {
  }
  const txt = `أنا في ${state.stats.currentStreak} يوم متواصل 🔥 وجامع ${state.stats.totalPoints} نقطة على تطبيق العادات الذرية 🌱
https://ahmedfadl2.github.io/`;
  const box = document.getElementById("shareContent");
  box.innerHTML = `
    ${dataUrl ? `<img class="share-preview" src="${dataUrl}" alt="بطاقة تقدمي">` : ""}
    ${dataUrl ? `<a class="btn primary block" id="shareDlBtn" download="habits-${todayStr()}.png" href="${dataUrl}" style="margin-bottom:8px">⬇️ حفظ الصورة</a>` : ""}
    ${dataUrl ? `<button class="btn block" id="shareCardBtn" style="margin-bottom:8px">📤 مشاركة الصورة</button>` : ""}
    <button class="btn block" id="shareWaBtn">💬 مشاركة على واتساب (نص)</button>`;
  openModal("shareModal");
  const wa = document.getElementById("shareWaBtn");
  if (wa) wa.onclick = () => window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank");
  const sb = document.getElementById("shareCardBtn");
  if (sb) sb.onclick = () => __async(this, null, function* () {
    try {
      const blob = yield new Promise((res) => buildShareCard().toBlob(res, "image/png"));
      const file = new File([blob], "habits-" + todayStr() + ".png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        yield navigator.share({ files: [file], text: txt });
      } else if (navigator.share) {
        yield navigator.share({ text: txt });
      } else {
        toast("الجهاز مش بيدعم المشاركة — استخدم حفظ الصورة", "info");
      }
    } catch (e) {
    }
  });
}
