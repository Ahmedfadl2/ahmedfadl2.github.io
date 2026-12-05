/* ==========================================================
   v2.7.0 — مكتبة محتوى الركن البدني والركن الديني
   محتوى متنوع + أيقونات SVG بنفس ستايل التطبيق
   ========================================================== */

/* ---------- أيقونات SVG (خط 1.7، نفس ستايل shopIcon) ---------- */
const PILLAR_ICONS = {
  quran: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H19v3H6.5A2.5 2.5 0 0 1 4 20.5z"/><path d="M9 7.5h6M9 11h4"/>',
  book: '<path d="M5 4h6a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5H5z"/><path d="M19 4h-3a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5H19z"/>',
  beads: '<circle cx="12" cy="6" r="1.6"/><circle cx="17" cy="9" r="1.6"/><circle cx="17.5" cy="15" r="1.6"/><circle cx="12" cy="18" r="1.6"/><circle cx="6.5" cy="15" r="1.6"/><circle cx="7" cy="9" r="1.6"/>',
  dhikr: '<path d="M12 3v3M12 18v3M4.2 7.5l2.6 1.5M17.2 15l2.6 1.5M4.2 16.5l2.6-1.5M17.2 9l2.6-1.5"/><circle cx="12" cy="12" r="3.4"/>',
  dua: '<path d="M8 20c-2.2-1.6-3.5-4-3.5-6.6V8.2a1.6 1.6 0 0 1 3.2 0v3.1"/><path d="M11.2 11.3V6.4a1.6 1.6 0 0 1 3.2 0v4.9"/><path d="M14.4 11.3V7.6a1.6 1.6 0 0 1 3.2 0v6.2c0 2.9-1.6 5.3-4.2 6.2"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/><path d="M17 5.5l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2.5 12h2M19.5 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/>',
  mosque: '<path d="M12 3c2.2 2 3.4 3.6 3.4 5.4 0 1.5-1.2 2.6-3.4 2.6S8.6 9.9 8.6 8.4C8.6 6.6 9.8 5 12 3z"/><path d="M5 21v-7a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v7"/><path d="M10 21v-4a2 2 0 0 1 4 0v4"/>',
  sadaqah: '<path d="M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.7-7 9-7 9z"/>',
  hand: '<path d="M6 12.5V6.8a1.5 1.5 0 0 1 3 0v4.4"/><path d="M9 11.2V5.5a1.5 1.5 0 0 1 3 0v5.7"/><path d="M12 11.2V6.2a1.5 1.5 0 0 1 3 0v5"/><path d="M15 11.5V8a1.5 1.5 0 0 1 3 0v6c0 3.3-2.5 6-6 6s-6-2.7-6-6v-1.5"/>',
  reflect: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v4.5l3 1.8"/>',
  push: '<circle cx="7" cy="7" r="1.9"/><path d="M4 14.5l4-3 4.5 1.5 3-3.5"/><path d="M8 20l2-5 4 1 3 4"/><path d="M15.5 6.5l3 3"/>',
  pull: '<path d="M5 4h14"/><path d="M9 4v4a3 3 0 0 0 6 0V4"/><path d="M12 11v6"/><path d="M9 20h6"/>',
  squat: '<circle cx="12" cy="5" r="1.9"/><path d="M12 7v5l-3 3 1.5 4"/><path d="M12 12l3 3-1 4"/><path d="M9 9l-2.5 3M15 9l2.5 3"/>',
  plank: '<circle cx="17" cy="7" r="1.9"/><path d="M3 16l6-5 6 2 4-2"/><path d="M15 6l3 1"/>',
  run: '<circle cx="14" cy="5" r="1.9"/><path d="M8 20l2.5-4.5L8 12l3-3 3 2 3-1"/><path d="M11 15.5L7 17M13 11l1.5 4.5L17 18"/>',
  walk: '<circle cx="13" cy="5" r="1.9"/><path d="M13 7l-1 5 2.5 2.5L14 20"/><path d="M12 12l-3 3M14.5 9.5l2.5 1.5"/>',
  jump: '<circle cx="12" cy="5" r="1.9"/><path d="M12 7v4"/><path d="M8 11l4-1 4 1"/><path d="M9 20l3-5 3 5"/>',
  burpee: '<circle cx="12" cy="4.5" r="1.8"/><path d="M12 6.5v3"/><path d="M6 12l6-2 6 2"/><path d="M8 20l2-6M16 20l-2-6"/>',
  stretch: '<circle cx="9" cy="6" r="1.9"/><path d="M9 8v5l4 2 3 4"/><path d="M9 13l-3 3M13 9l3-2"/>',
  rest: '<path d="M4 14h16"/><path d="M6 14v-3a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v3"/><path d="M4 18h16"/><path d="M8 10h3"/>',
  core: '<circle cx="12" cy="4.5" r="1.8"/><path d="M12 6.5v6l4 2"/><path d="M12 9l-4 2"/><path d="M8 20l3-6M16 20l-3-6"/>',
  rope: '<path d="M6 6a6 6 0 0 1 12 0"/><path d="M6 6v2M18 6v2"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/>',
  stairs: '<path d="M3 20h5v-5h5v-5h5V5h3"/>'
};

function pillarIcon(name, size) {
  const s = size || 22;
  const p = PILLAR_ICONS[name] || PILLAR_ICONS.dhikr;
  return '<svg class="ico-svg" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
}

/* ---------- الركن الديني: ٣٢ تحدي في ٦ فئات ---------- */
const DEEN_CATS = {
  quran: { name: 'القرآن', color: '#34d399' },
  dhikr: { name: 'الذكر والتسبيح', color: '#38bdf8' },
  dua: { name: 'الدعاء', color: '#a78bfa' },
  salah: { name: 'الصلاة', color: '#fbbf24' },
  sadaqah: { name: 'الصدقة والإحسان', color: '#fb7185' },
  reflect: { name: 'تأمل وسكينة', color: '#6ee7b7' }
};

const DEEN_LIBRARY = [
  { id: 'q_page', cat: 'quran', icon: 'quran', name: 'اقرأ صفحة من القرآن', points: 10 },
  { id: 'q_2pages', cat: 'quran', icon: 'quran', name: 'اقرأ صفحتين من القرآن', points: 12 },
  { id: 'q_surah', cat: 'quran', icon: 'book', name: 'اقرأ سورة قصيرة كاملة', points: 14 },
  { id: 'q_baqarah', cat: 'quran', icon: 'book', name: 'اقرأ ٢٠ آية من سورة البقرة', points: 13 },
  { id: 'q_kahf', cat: 'quran', icon: 'book', name: 'اقرأ جزء من سورة الكهف', points: 14 },
  { id: 'q_listen', cat: 'quran', icon: 'quran', name: 'استمع لصفحة من القرآن', points: 9 },
  { id: 'q_memorize', cat: 'quran', icon: 'quran', name: 'احفظ آية جديدة ورددها ٧ مرات', points: 12 },
  { id: 'd_subhan100', cat: 'dhikr', icon: 'beads', name: 'سبحان الله ١٠٠ مرة', points: 10 },
  { id: 'd_hamd100', cat: 'dhikr', icon: 'beads', name: 'الحمد لله ١٠٠ مرة', points: 10 },
  { id: 'd_istighfar100', cat: 'dhikr', icon: 'beads', name: 'استغفار ١٠٠ مرة', points: 10 },
  { id: 'd_salawat100', cat: 'dhikr', icon: 'beads', name: 'الصلاة على النبي ١٠٠ مرة', points: 10 },
  { id: 'd_tahlil50', cat: 'dhikr', icon: 'beads', name: 'لا إله إلا الله ٥٠ مرة', points: 9 },
  { id: 'd_subhan33', cat: 'dhikr', icon: 'dhikr', name: 'سبحان الله والحمد لله ٣٣ مرة', points: 9 },
  { id: 'd_morning', cat: 'dhikr', icon: 'sun', name: 'أذكار الصباح', points: 12 },
  { id: 'd_evening', cat: 'dhikr', icon: 'moon', name: 'أذكار المساء', points: 12 },
  { id: 'd_sleep', cat: 'dhikr', icon: 'moon', name: 'أذكار النوم', points: 9 },
  { id: 'du_sayyid', cat: 'dua', icon: 'dua', name: 'اقرأ سيد الاستغفار مرة واحدة', points: 10 },
  { id: 'du_parents', cat: 'dua', icon: 'hand', name: 'ادعُ لوالديك', points: 10 },
  { id: 'du_muslim', cat: 'dua', icon: 'hand', name: 'ادعُ لمسلم لا تعرفه', points: 10 },
  { id: 'du_masjid', cat: 'dua', icon: 'mosque', name: 'دعاء دخول المسجد', points: 8 },
  { id: 'du_hardship', cat: 'dua', icon: 'dua', name: 'دعاء الكرب مرة واحدة', points: 9 },
  { id: 's_duha', cat: 'salah', icon: 'sun', name: 'صلّ ركعتي الضحى', points: 14 },
  { id: 's_witr', cat: 'salah', icon: 'moon', name: 'صلّ الوتر قبل النوم', points: 14 },
  { id: 's_rawatib', cat: 'salah', icon: 'mosque', name: 'صلّ السنن الرواتب', points: 13 },
  { id: 's_duha2', cat: 'salah', icon: 'sun', name: 'صلّ على النبي ١٠٠ مرة بعد الفجر', points: 11 },
  { id: 'c_sadaqah', cat: 'sadaqah', icon: 'sadaqah', name: 'تصدّق ولو بالقليل', points: 12 },
  { id: 'c_smile', cat: 'sadaqah', icon: 'sadaqah', name: 'ابتسم في وجه أخيك', points: 8 },
  { id: 'c_help', cat: 'sadaqah', icon: 'hand', name: 'ساعد حد محتاج من غير ما يطلب', points: 11 },
  { id: 'c_sila', cat: 'sadaqah', icon: 'hand', name: 'اتصل بقريب وصله رحمه', points: 11 },
  { id: 'c_water', cat: 'sadaqah', icon: 'sadaqah', name: 'اسقِ حد ماء أو قدّم له أكل', points: 10 },
  { id: 'r_5min', cat: 'reflect', icon: 'reflect', name: 'اقعد ٥ دقايق ساكت تحاسب نفسك', points: 9 },
  { id: 'r_ni3am', cat: 'reflect', icon: 'reflect', name: 'اكتب ٣ نِعم أنعم الله بيها عليك', points: 9 },
  { id: 'r_tafsir', cat: 'reflect', icon: 'book', name: 'اقرأ تفسير آية واحدة', points: 11 },
  { id: 'r_istighfar_silent', cat: 'reflect', icon: 'reflect', name: 'استغفر ١٠ مرات في سكوت تام', points: 8 }
];

/* ---------- الركن البدني: ١٨ تمرين بمستويات ---------- */
const PHYS_LIBRARY = [
  { id: 'push', name: 'ضغط', unit: 'عدة', icon: 'push', points: 12, target: { beginner: 10, mid: 20, pro: 35 } },
  { id: 'pull', name: 'عقلة', unit: 'عدة', icon: 'pull', points: 14, target: { beginner: 3, mid: 6, pro: 10 } },
  { id: 'squat', name: 'سكوات', unit: 'عدة', icon: 'squat', points: 12, target: { beginner: 15, mid: 30, pro: 50 } },
  { id: 'plank', name: 'بلانك', unit: 'ثانية', icon: 'plank', points: 10, target: { beginner: 30, mid: 60, pro: 90 } },
  { id: 'run', name: 'جري', unit: 'دقيقة', icon: 'run', points: 12, target: { beginner: 10, mid: 18, pro: 30 } },
  { id: 'walk', name: 'مشي', unit: 'دقيقة', icon: 'walk', points: 9, target: { beginner: 15, mid: 25, pro: 40 } },
  { id: 'jacks', name: 'نط في المكان', unit: 'عدة', icon: 'jump', points: 10, target: { beginner: 30, mid: 60, pro: 100 } },
  { id: 'burpee', name: 'بربي', unit: 'عدة', icon: 'burpee', points: 14, target: { beginner: 5, mid: 10, pro: 20 } },
  { id: 'lunge', name: 'لانجز', unit: 'عدة', icon: 'squat', points: 11, target: { beginner: 12, mid: 24, pro: 40 } },
  { id: 'situp', name: 'بطن', unit: 'عدة', icon: 'core', points: 12, target: { beginner: 15, mid: 30, pro: 50 } },
  { id: 'mountain', name: 'ماونتن كلايمبر', unit: 'عدة', icon: 'plank', points: 12, target: { beginner: 20, mid: 40, pro: 60 } },
  { id: 'superman', name: 'سوبرمان', unit: 'عدة', icon: 'stretch', points: 10, target: { beginner: 10, mid: 20, pro: 30 } },
  { id: 'bridge', name: 'جسر المؤخرة', unit: 'عدة', icon: 'core', points: 10, target: { beginner: 15, mid: 25, pro: 40 } },
  { id: 'wall', name: 'قعدة الحيطة', unit: 'ثانية', icon: 'squat', points: 11, target: { beginner: 30, mid: 60, pro: 90 } },
  { id: 'rope', name: 'نط الحبل', unit: 'عدة', icon: 'rope', points: 12, target: { beginner: 50, mid: 100, pro: 180 } },
  { id: 'stairs', name: 'طلع سلم', unit: 'دقيقة', icon: 'stairs', points: 11, target: { beginner: 5, mid: 10, pro: 15 } },
  { id: 'stretch', name: 'تمدد وإطالة', unit: 'دقيقة', icon: 'stretch', points: 9, target: { beginner: 5, mid: 8, pro: 12 } },
  { id: 'rest', name: 'يوم راحة واستشفاء', unit: 'يوم', icon: 'rest', points: 8, target: { beginner: 1, mid: 1, pro: 1 } }
];

function pad2(n) { return n < 10 ? '0' + n : '' + n; }

/* ---------- تدوير بدون تكرار: نستبعد آخر N يوم من السجل ---------- */
function pillarRecentIds(kind, dateStr, days) {
  const st = pillarsState();
  const hist = st[kind] && st[kind].hist ? st[kind].hist : {};
  const out = [];
  const d = new Date(dateStr + 'T12:00:00');
  for (let i = 1; i <= (days || 10); i++) {
    const p = new Date(d.getTime() - i * 86400000);
    const k = p.getFullYear() + '-' + pad2(p.getMonth() + 1) + '-' + pad2(p.getDate());
    const ids = hist[k];
    if (Array.isArray(ids)) ids.forEach(function (x) { out.push(x); });
  }
  return out;
}

function pillarRemember(kind, dateStr, ids) {
  const st = pillarsState();
  if (!st[kind] || typeof st[kind] !== 'object') st[kind] = {};
  if (!st[kind].hist || typeof st[kind].hist !== 'object') st[kind].hist = {};
  st[kind].hist[dateStr] = ids.slice();
  // نحتفظ بآخر ٤٥ يوم بس
  const keys = Object.keys(st[kind].hist).sort();
  while (keys.length > 45) delete st[kind].hist[keys.shift()];
}

function pickDailyNoRepeat(list, date, n, avoid, seedSalt) {
  const avoidSet = {};
  (avoid || []).forEach(function (x) { avoidSet[x] = true; });
  let pool = list.filter(function (x) { return !avoidSet[x.id]; });
  if (pool.length < n) pool = list.slice();
  let seed = pillarSeed(date + (seedSalt || ''));
  const out = [];
  const used = {};
  let guard = 0;
  while (out.length < Math.min(n, pool.length) && guard++ < 400) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    const idx = seed % pool.length;
    if (used[idx]) continue;
    used[idx] = true;
    out.push(pool[idx]);
  }
  return out;
}
