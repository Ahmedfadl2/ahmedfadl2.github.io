/* ==========================================================
   الملف الشخصي: الجنس (ذكر / أنثى)
   بيغيّر الفئات المقترحة والمحتوى، وبيتخزن محليًا بس
   ========================================================== */
const GENDER_CATS = {
  female: [
    { id: 'skin', name: 'العناية بالبشرة', icon: '🧴', color: '#f472b6', points: 10 },
    { id: 'hair', name: 'الشعر', icon: '💇‍♀️', color: '#a78bfa', points: 10 },
    { id: 'selfcare', name: 'العناية الشخصية', icon: '🌸', color: '#fb7185', points: 10 },
    { id: 'womens_health', name: 'صحتي', icon: '💗', color: '#e879f9', points: 15 },
    { id: 'yoga', name: 'يوغا وتمدد', icon: '🧘‍♀️', color: '#34d399', points: 15 },
    { id: 'water', name: 'شرب مياه', icon: '💧', color: '#38bdf8', points: 10 }
  ],
  male: [
    { id: 'water', name: 'شرب مياه', icon: '💧', color: '#38bdf8', points: 10 },
    { id: 'walk', name: 'مشي', icon: '🚶‍♂️', color: '#22d3ee', points: 10 }
  ]
};

const GENDER_SUGGESTIONS = {
  female: ['فيتامينات أو أدويتي اليومية', 'العناية بالبشرة قبل النوم', 'شرب 8 كوبايات مياه', 'مشي ربع ساعة', 'قراءة صفحة واحدة'],
  male: ['تمرين 10 دقايق', 'قراءة صفحة واحدة', 'شرب مياه كفاية', 'مذاكرة نصف ساعة', 'أذكار الصباح'],
  none: ['قراءة صفحة واحدة', 'تمرين 10 دقايق', 'شرب مياه كفاية', 'مذاكرة نصف ساعة']
};

function genderLabel(g) {
  return g === 'female' ? 'أنثى' : g === 'male' ? 'ذكر' : 'مش محدد';
}

function applyGender(gender, silent) {
  state.settings.gender = gender === 'female' || gender === 'male' ? gender : null;
  const wanted = GENDER_CATS[state.settings.gender] || [];
  // نضيف فئات الجنس المختار
  wanted.forEach(c => {
    if (!state.categories.find(x => x.id === c.id)) state.categories.push(Object.assign({}, c));
  });
  // نشيل فئات النوع التاني لو مفيش تنبيه أو تحدي مستخدمها
  Object.keys(GENDER_CATS).forEach(k => {
    if (k === state.settings.gender) return;
    GENDER_CATS[k].forEach(c => {
      const used = state.reminders.some(r => r.categoryId === c.id) || state.challenges.some(x => x.categoryId === c.id);
      if (used) return;
      if ((GENDER_CATS[state.settings.gender] || []).some(x => x.id === c.id)) return;
      const i = state.categories.findIndex(x => x.id === c.id);
      if (i >= 0) state.categories.splice(i, 1);
    });
  });
  try { save(); } catch (e) { /* ignore */ }
  if (!silent) {
    renderAll();
    toast(state.settings.gender ? 'اتظبطت الاقتراحات على ' + genderLabel(state.settings.gender) : 'اتشالت الفئات الخاصة', 'info');
  }
}

function genderSuggestions() {
  return GENDER_SUGGESTIONS[state.settings.gender] || GENDER_SUGGESTIONS.none;
}

/* ---------- شاشة الاختيار أول مرة ---------- */
function showGenderModal(force) {
  const m = document.getElementById('genderModal');
  if (!m) return;
  m.classList.add('open');
  if (force) m.dataset.force = '1';
  else delete m.dataset.force;
}
function hideGenderModal() {
  const m = document.getElementById('genderModal');
  if (m) m.classList.remove('open');
}
function chooseGender(g) {
  applyGender(g, true);
  state.settings.genderAsked = true;
  save();
  hideGenderModal();
  renderAll();
  toast('تمام يا بطل — الاقتراحات بقت على مقاسك', 'success');
  if (typeof celebrate === 'function') celebrate(false);
}
function initGenderUi() {
  const m = document.getElementById('genderModal');
  if (!m) return;
  m.addEventListener('click', e => {
    const b = e.target.closest('[data-gender]');
    if (b) { chooseGender(b.dataset.gender); return; }
    if (e.target.closest('[data-gender-later]')) {
      state.settings.genderAsked = true;
      save();
      hideGenderModal();
    }
  });
  const row = document.getElementById('genderRow');
  if (row) {
    row.addEventListener('click', e => {
      const b = e.target.closest('[data-setgender]');
      if (b) { applyGender(b.dataset.setgender); renderSettings(); }
    });
  }
  // أول مرة: نسأل قبل ما نبدأ
  if (!state.settings.gender && !state.settings.genderAsked) {
    setTimeout(() => showGenderModal(false), 1200);
  }
}

/* بنستنى تحميل كل السكربتات قبل ما نربط الواجهة */
document.addEventListener('DOMContentLoaded', () => {
  try { initGenderUi(); } catch (e) { /* ignore */ }
});
