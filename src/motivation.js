/* ==========================================================
   التشجيع والتحفيز — رسائل بالمصري، مبنية على تقدّمك الفعلي
   ملاحظة: بتعتمد على متغيّرات app.js العامة (state, catOf, todayStr, ...)
   ========================================================== */
const MOTIV_MILESTONES = [3, 7, 14, 21, 30, 60, 100, 200, 365];
const CHEER_PRESETS = [
  'عاش يا بطل، كمّل كده',
  'شايفك ماشي صح، متقفش',
  'فخور بالتزامك',
  'يلا النهاردة كمان خطوة',
  'ربنا يوفقك، إنت قدها',
  'وحشتنا، ارجع كمّل'
];

/* بنك الرسائل. المتغيّرات: {addr} {habit} {streak} {longest} {done} {total} {left} {pct} {badge} {challenge} {days} {n} */
const MOTIV = {
  reminder: [
    'جه وقت {habit}. خطوة صغيرة دلوقتي بتفرق، كمّل {addr}.',
    '{habit} في ميعاده. اللي بيبدأ بدري بيخلّص مرتاح.',
    'الوقت ده بتاعك. {habit}، وبعدين كمّل يومك.',
    'استمر {addr}. {habit} مستنيك.',
    'مش لازم يكون مثالي، لازم يتعمل. {habit} دلوقتي.',
    'كل مرة بتلتزم فيها بتبني الشخص اللي عايز تبقاه. {habit}.',
    'عاش {addr}. حان وقت {habit}.',
    'دقايق قليلة وتخلّص {habit}، وتبقى سبقت نفسك.',
    'الالتزام بيتعمل في اللحظة دي بالذات. {habit} يلا.',
    'إنت اللي اخترت العادة دي، وإنت اللي هتكمّلها. {habit}.',
    'خلّي {habit} أول حاجة تعملها، والباقي هيمشي أسهل.',
    'ثبات بسيط كل يوم أحسن من حماس مرة واحدة. {habit}.',
    'عندك {streak} يوم ورا بعض. {habit} دلوقتي وتبقى {streak}+1.'
  ],
  done: [
    'عاش يا ريس. {habit} اتسجّلت.',
    'تمام {addr}. {done} من {total} النهاردة.',
    'استمر يا بطل، دي حاجة محترمة.',
    'خطوة كمان في الطريق الصح. {done} من {total}.',
    'كده انت بتبني عادة بجد، مش بس بتجرّب.',
    'حلو. فاضل {left} وتقفل اليوم بإنجاز كامل.',
    'ده الالتزام اللي بيفرق بعد شهر. عاش.',
    'سلسلتك {streak} يوم. متكسرهاش النهاردة.',
    'بسيطة وناجحة. كمّل على نفس الوتيرة.',
    'إنت أقوى من إحساس «بكرة». عاش.'
  ],
  alldone: [
    'خلّصت كل اللي عليك النهاردة {addr}. يوم محترم.',
    'اكتمل اليوم. ارتاح، إنت استحقيت.',
    '{total} من {total}. ده انضباط حقيقي.',
    'يوم كامل من غير تأجيل. عاش يا ريس.'
  ],
  badge: [
    'فتحت شارة «{badge}». ده مش صدفة، ده التزامك.',
    'شارة جديدة: {badge}. استمر يا بطل.',
    'شارة «{badge}» بقت ليك. كمّل.'
  ],
  noach: [
    'لسه مسجّلتش حاجة النهاردة. خمس دقايق وتقفل اليوم بإنجاز.',
    'اليوم لسه فيه وقت. اعمل عادة صغيرة وكفاية.',
    'مش لازم تعمل كل حاجة، اعمل حاجة واحدة بس قبل ما اليوم يخلص.',
    'فاضل من اليوم شوية. خطوة واحدة تكفي تحافظ على السلسلة.',
    'السلسلة بتتحافظ عليها بحاجة صغيرة. عندك لسه فرصة النهاردة.',
    'قبل ما تنام، سجّل إنجاز واحد، وهتنام مرتاح.',
    'يوم من غير إنجاز مش مشكلة، بس ليه تسيبه وانت قادر؟',
    'إنت قريب. حاجة واحدة وتكمّل النهاردة.'
  ],
  noach_streak: [
    'عندك {streak} يوم ورا بعض. حاجة صغيرة النهاردة وتحافظ عليهم.',
    '{streak} يوم تعب. خسارة تقفلهم النهاردة من غير إنجاز واحد.'
  ],
  comeback: [
    'إيه الحكاية {addr}؟ وحشنا التزامك. مش هترجع تكمّل اللي بدأته؟',
    'يوم وقع مش آخر الدنيا. ابدأ النهاردة بخطوة صغيرة وخلاص.',
    'غبت {days} يوم، وده عادي. المهم ترجع من غير ما تلوم نفسك.',
    'كان عندك {streak} يوم ورا بعض. ده لسه فيك، ارجع بحاجة بسيطة.',
    'مفيش حد مثالي. اللي بيفرق إنه بيرجع. ارجع النهاردة.',
    'أطول سلسلة ليك {longest} يوم. وإنت قادر تعدّيها. ابدأ من النهاردة.',
    'مش مستني منك الكثير. عادة واحدة النهاردة وكفاية.'
  ],
  comeback_challenge: [
    'إيه الحكاية، مش هترجع تكمّل تحدي «{challenge}»؟ لسه فاضل منه وقت.',
    'تحدي «{challenge}» مستنيك. يوم واحد يرجّعك على المسار.'
  ],
  milestone: {
    3: ['3 أيام ورا بعض. البداية دايمًا أصعب جزء وإنت عدّيتها. استمر يا بطل.'],
    7: ['أسبوع كامل متواصل، عاش يا ريس. ده بداية عادة حقيقية.'],
    14: ['14 يوم. أسبوعين من الالتزام، ده مش تحمّس، ده انضباط.'],
    21: ['21 يوم متواصل. العادة بدأت تثبت. كمّل.'],
    30: ['شهر كامل بدون انقطاع. دي حاجة قليل اللي يوصلها. فخور بيك.'],
    60: ['60 يوم. إنت بقيت نوع تاني من الناس في الالتزام. استمر.'],
    100: ['100 يوم متواصل. حاجة استثنائية، بجد عاش.'],
    200: ['200 يوم. ده نمط حياة مش عادة.'],
    365: ['سنة كاملة. مفيش كلام يوفي ده حقه. عاش يا بطل.']
  },
  milestone_next: [
    'إمبارح كملت {n} يوم متواصل. النهاردة بتبدأ اليوم رقم {n}+1، متقفلش السلسلة.'
  ],
  greet_morning: [
    'أول خطوة النهاردة هي الأهم، وإنت قادر عليها.',
    'يوم جديد وفرصة جديدة. ابدأ بحاجة صغيرة.',
    'الصبح هو أحسن وقت تكسب فيه اليوم. {habit} أولًا؟'
  ],
  greet_afternoon: [
    'عدّى نص اليوم. إنجاز {done} من {total} لحد دلوقتي.',
    'لسه فيه وقت تكمّل اللي عليك النهاردة.',
    'كمّل {addr}، النص التاني من اليوم لسه ليك.'
  ],
  greet_evening: [
    'المسا ده وقت تقفل اليوم بإنجاز. {left} فاضل.',
    'قبل ما اليوم يخلص، اتأكد إنك سجّلت اللي عملته.',
    'خطوة أخيرة النهاردة وتقفل اليوم مرتاح.'
  ],
  greet_night: [
    'آخر اليوم. اللي عملته النهاردة يحسب، ارتاح.',
    'نام بدري النهاردة، وبكرة نبدأ من جديد.'
  ]
};

function motivAddr() {
  const n = motivName();
  return n ? 'يا ' + n : 'يا بطل';
}
function motivName() {
  let n = (state.settings.displayName || '').trim();
  if (!n && fb && fb.user) n = ((fb.user.displayName || '').trim().split(/\s+/)[0]) || '';
  return n;
}
function motivFill(t, ctx) {
  const c = Object.assign({ addr: motivAddr(), habit: 'العادة', streak: 0, longest: 0, done: 0, total: 0, left: 0, pct: 0, badge: '', challenge: '', days: 1, n: 0 }, ctx || {});
  c.n1 = c.n + 1;
  return t.replace(/\{(\w+)\+1\}/g, (m, k) => String((Number(c[k]) || 0) + 1))
    .replace(/\{(\w+)\}/g, (m, k) => (k in c ? c[k] : ''));
}
const MOTIV_STATS_RE = /\{(streak|done|total|left|pct|longest)\}|\{(streak|n)\+1\}/;
function motivUsable(t, ctx) {
  // قالب فيه أرقام لا يُستخدم إلا لو الأرقام موجودة وحقيقية
  if (/\{streak\}|\{streak\+1\}/.test(t) && !(ctx && ctx.streak >= 2)) return false;
  if (/\{longest\}/.test(t) && !(ctx && ctx.longest >= 3)) return false;
  if (/\{(done|total|left)\}/.test(t) && !(ctx && ctx.total > 0)) return false;
  if (/\{habit\}/.test(t) && !(ctx && ctx.habit)) return false;
  if (/\{badge\}/.test(t) && !(ctx && ctx.badge)) return false;
  if (/\{challenge\}/.test(t) && !(ctx && ctx.challenge)) return false;
  return true;
}

/* اختيار لحظي (داخل التطبيق): بدون تكرار لحد ما المجموعة تخلص، ومحفوظ في الحالة */
function motivPick(pool, ctx, key) {
  const m = (state.motiv = state.motiv || { used: {} });
  m.used = m.used || {};
  const list = (typeof pool === 'string' ? MOTIV[pool] : pool) || [];
  const ok = list.map((t, i) => i).filter(i => motivUsable(list[i], ctx));
  if (!ok.length) return '';
  const k = key || (typeof pool === 'string' ? pool : 'x');
  let used = (m.used[k] || []).filter(i => ok.includes(i));
  let fresh = ok.filter(i => !used.includes(i));
  if (!fresh.length) { used = []; fresh = ok.slice(); }
  const i = fresh[Math.floor(Math.random() * fresh.length)];
  used.push(i); m.used[k] = used;
  return motivFill(list[i], ctx);
}
/* اختيار حتمي لإشعار مجدوّل (نفس اليوم = نفس الرسالة، وبيتنقل يوميًا بدون تكرار لحد ما المجموعة تخلص) */
function motivPickFor(pool, ctx, seed, date) {
  const list = (typeof pool === 'string' ? MOTIV[pool] : pool) || [];
  const ok = list.map((t, i) => i).filter(i => motivUsable(list[i], ctx));
  if (!ok.length) return '';
  let h = 0;
  String(seed).split('').forEach(ch => { h = (h * 31 + ch.charCodeAt(0)) >>> 0; });
  const day = Math.floor(new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() / 86400000);
  return motivFill(list[ok[(h + day) % ok.length]], ctx);
}

/* ---------- سياق التقدّم ---------- */
function motivToday() {
  const today = todayStr();
  const items = (typeof remindersForToday === 'function') ? remindersForToday() : [];
  const done = items.filter(r => r.done && r.done[today]).length;
  const total = items.length;
  return { done, total, left: Math.max(0, total - done), pct: total ? Math.round(done / total * 100) : 0 };
}
function motivStreakAtLastActive() {
  const days = Array.from(new Set(state.history.map(h => h.date))).sort();
  if (!days.length) return { streak: 0, last: null };
  let run = 1;
  for (let i = days.length - 1; i > 0; i--) {
    if ((new Date(days[i] + 'T00:00:00') - new Date(days[i - 1] + 'T00:00:00')) === 86400000) run++; else break;
  }
  return { streak: run, last: days[days.length - 1] };
}
function motivDaysSinceActive() {
  const { last } = motivStreakAtLastActive();
  if (!last) return null;
  return Math.round((new Date(todayStr() + 'T00:00:00') - new Date(last + 'T00:00:00')) / 86400000);
}
function motivLaggingChallenge() {
  try {
    const act = state.challenges.filter(c => challengeStatus(c).status === 'active');
    if (!act.length) return null;
    return act.sort((a, b) => {
      const sa = challengeStatus(a), sb = challengeStatus(b);
      return (sa.done / sa.expected) - (sb.done / sb.expected);
    })[0];
  } catch (e) { return null; }
}
function motivSettings() {
  const s = state.settings.motivation = Object.assign({ enabled: true, checkins: true }, state.settings.motivation || {});
  return s;
}
function motivTimeKey(d = new Date()) {
  const h = d.getHours();
  return h < 5 ? 'night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 21 ? 'evening' : 'night';
}

/* ---------- رسائل داخل التطبيق ---------- */
function motivCheer(kind, extra) {
  if (!motivSettings().enabled) return;
  const t = motivToday();
  const ctx = Object.assign({ streak: state.stats.currentStreak, longest: state.stats.longestStreak }, t, extra || {});
  const msg = motivPick(kind, ctx);
  if (msg) setTimeout(() => toast(msg, 'success'), 500);
}
function motivAfterDone(cat, reminderTitle) {
  if (!motivSettings().enabled) return;
  const st = state.stats.currentStreak;
  const mm = (state.motiv = state.motiv || { used: {} });
  mm.milestones = mm.milestones || {};
  if (MOTIV_MILESTONES.includes(st) && !mm.milestones[st]) {
    mm.milestones[st] = Date.now();
    const lines = MOTIV.milestone[st] || ['{streak} يوم متواصل. استمر يا بطل.'];
    setTimeout(() => toast('🔥 ' + motivFill(lines[0], { streak: st }), 'success'), 600);
    return;
  }
  const t = motivToday();
  const habit = reminderTitle || (cat && cat.name) || '';
  if (t.total > 0 && t.left === 0) motivCheer('alldone', { habit });
  else motivCheer('done', { habit });
}

/* بطاقة الرئيسية: تحية حسب الوقت + تقدّم اليوم + رسالة المتابعة لو غبت + تشجيع الأصدقاء */
function renderMotivation() {
  const el = document.getElementById('motivCard');
  if (!el) return;
  if (!motivSettings().enabled) { el.style.display = 'none'; return; }
  el.style.display = '';
  const t = motivToday();
  const days = motivDaysSinceActive();
  const ctxBase = Object.assign({ streak: state.stats.currentStreak, longest: state.stats.longestStreak }, t);
  const today = todayStr();
  const m = (state.motiv = state.motiv || { used: {} });
  // نخزّن رسالة اليوم/الفترة عشان ما تتغيّر مع كل إعادة رسم
  const slot = today + '_' + motivTimeKey();
  let line;
  let tone = 'greet';
  if (days !== null && days >= 1 && state.stats.longestStreak >= 1 && t.done === 0) {
    const ch = motivLaggingChallenge();
    const last = motivStreakAtLastActive();
    const ctx = Object.assign({}, ctxBase, { days, streak: last.streak, challenge: ch ? ch.title : '' });
    if (!m.msg || m.msg.slot !== slot + '_cb') m.msg = { slot: slot + '_cb', text: motivPick(ch && Math.random() < 0.5 ? 'comeback_challenge' : 'comeback', ctx) };
    line = m.msg.text; tone = 'checkin';
  } else {
    const key = 'greet_' + motivTimeKey();
    const habit = (remindersForToday().find(r => !(r.done && r.done[today])) || {}).title || '';
    if (!m.msg || m.msg.slot !== slot) m.msg = { slot, text: motivPick(key, Object.assign({}, ctxBase, { habit })) };
    line = m.msg.text;
  }
  const nm = motivName();
  const hello = { morning: 'صباح الخير', afternoon: 'أهلًا', evening: 'مساء الخير', night: 'مساء الخير' }[motivTimeKey()];
  const st = state.stats.currentStreak;
  el.className = 'motiv-card ' + tone;
  el.innerHTML = `
    <div class="motiv-top">
      <div class="motiv-hello">${esc(hello)}${nm ? '، ' + esc(nm) : ''}</div>
      <div class="motiv-streak" title="السلسلة الحالية">${st > 0 ? st + ' 🔥' : 'ابدأ سلسلتك'}</div>
    </div>
    <div class="motiv-line">${esc(line || '')}</div>
    ${t.total > 0 ? `<div class="motiv-prog"><div class="motiv-bar"><i style="width:${t.pct}%"></i></div><span>${t.done} من ${t.total} النهاردة</span></div>` : ''}
    <div id="cheerInbox"></div>`;
  renderCheerInbox();
}

/* ---------- تشجيع الأصدقاء (بيتخزّن داخل وثيقة الصداقة، فمفيش تعديل مطلوب في قواعد Firebase) ---------- */
let cheerTarget = null;
let cheerInboxData = [];
function openCheerModal(friendshipId, friendName) {
  cheerTarget = { id: friendshipId, name: friendName };
  document.getElementById('cheerTo').textContent = 'تشجيع لـ ' + (friendName || 'صديقك');
  document.getElementById('cheerPresets').innerHTML = CHEER_PRESETS.map((p, i) => `<button class="cheer-chip" data-cheer="${i}">${esc(p)}</button>`).join('');
  document.getElementById('cheerText').value = '';
  openModal('cheerModal');
}
async function sendCheer(text) {
  text = String(text || '').trim().slice(0, 80);
  if (!text) { toast('اكتب رسالة قصيرة أو اختار واحدة', 'error'); return; }
  if (!fb.ready || !fb.user || !cheerTarget) { toast('سجّل دخولك الأول', 'error'); return; }
  try {
    const ref = fb.db.collection('friendships').doc(cheerTarget.id);
    const snap = await ref.get();
    const d = snap.data() || {};
    const to = (d.users || []).find(u => u !== fb.user.uid);
    const from = state.settings.displayName || fb.user.displayName || (fb.user.email || '').split('@')[0] || 'صديق';
    const list = (d.cheers || []).slice(-19);
    list.push({ id: uid(), from: fb.user.uid, fromName: from, to, text, at: Date.now() });
    await ref.update({ cheers: list });
    closeModal('cheerModal');
    toast('وصلت رسالتك لـ ' + (cheerTarget.name || 'صديقك') + ' ✓', 'success');
  } catch (e) { toast('تعذّر الإرسال، جرّب تاني', 'error'); }
}
async function loadCheers() {
  if (!fb.ready || !fb.user) { cheerInboxData = []; return []; }
  try {
    const snap = await fb.db.collection('friendships').where('users', 'array-contains', fb.user.uid).get();
    const m = (state.motiv = state.motiv || { used: {} });
    const seen = m.cheersSeen || {};
    const out = [];
    snap.docs.forEach(doc => (doc.data().cheers || []).forEach(c => {
      if (c.to === fb.user.uid && !seen[c.id]) out.push(c);
    }));
    out.sort((a, b) => a.at - b.at);
    cheerInboxData = out;
    return out;
  } catch (e) { return []; }
}
function renderCheerInbox() {
  const box = document.getElementById('cheerInbox');
  if (!box) return;
  const c = cheerInboxData[cheerInboxData.length - 1];
  if (!c) { box.innerHTML = ''; return; }
  box.innerHTML = `<div class="cheer-in"><div class="cheer-from">💌 ${esc(c.fromName || 'صديق')}</div>
    <div class="cheer-text">${esc(c.text)}</div>
    <button class="btn sm ghost" id="cheerDismiss">تمام ✓</button></div>`;
  const b = document.getElementById('cheerDismiss');
  if (b) b.addEventListener('click', () => {
    const m = (state.motiv = state.motiv || { used: {} });
    m.cheersSeen = m.cheersSeen || {};
    cheerInboxData.forEach(x => { m.cheersSeen[x.id] = 1; });
    const keys = Object.keys(m.cheersSeen); if (keys.length > 100) keys.slice(0, keys.length - 100).forEach(k => delete m.cheersSeen[k]);
    cheerInboxData = []; save(); renderCheerInbox();
  });
}
async function refreshCheers() {
  const before = cheerInboxData.length;
  await loadCheers();
  renderCheerInbox();
  if (cheerInboxData.length > before) {
    const c = cheerInboxData[cheerInboxData.length - 1];
    toast('💌 ' + (c.fromName || 'صديق') + ': ' + c.text, 'success');
  }
}

function motivSettingsHtml() {
  const s = motivSettings();
  return `<div class="set-row"><div><div class="set-label">رسائل التشجيع</div><div class="set-desc">رسائل بالمصري تعتمد على تقدّمك، في التنبيهات وفي التطبيق</div></div><div class="switch ${s.enabled ? 'on' : ''}" id="motivSwitch"><i></i></div></div>
  <div class="set-row"><div><div class="set-label">رسائل المتابعة لو غبت</div><div class="set-desc">رسالة هادية بحد أقصى مرة في اليوم ولمدة 3 أيام بس بعد آخر إنجاز</div></div><div class="switch ${s.checkins ? 'on' : ''}" id="motivCheckSwitch"><i></i></div></div>`;
}

/* ---------- إشعارات مجدولة (للتطبيق الأصلي) ---------- */
function motivReminderBody(r, cat, d, fresh) {
  const ctx = { habit: r.title || cat.name };
  if (fresh) { ctx.streak = state.stats.currentStreak; }
  if (!motivSettings().enabled) return 'حان وقت ' + ctx.habit;
  return motivPickFor('reminder', ctx, r.id, d) || ('حان وقت ' + ctx.habit);
}
function motivNoAchBody(d, fresh) {
  if (!motivSettings().enabled) return 'لسه فاضل وقت. اعمل عادة صغيرة قبل ما اليوم يخلص';
  const pool = (fresh && state.stats.currentStreak >= 2) ? MOTIV.noach.concat(MOTIV.noach_streak) : MOTIV.noach;
  return motivPickFor(pool, { streak: fresh ? state.stats.currentStreak : 0 }, 'noach', d) || MOTIV.noach[0];
}
/* رسائل متابعة للأيام الجاية (لو مفيش إنجاز لحد ما الوقت يجي). بتتلغي وتتعاد جدولتها أول ما تسجّل إنجاز. */
function motivExtraOccurrences(now) {
  const out = [];
  const s = motivSettings();
  if (!s.enabled) return out;
  const days = Array.from(new Set(state.history.map(h => h.date)));
  if (!days.length) return out;
  const last = motivStreakAtLastActive();
  const sinceLast = motivDaysSinceActive();
  const today = todayStr();
  const doneToday = state.history.some(h => h.date === today);
  // 1) متابعة بعد الغياب: صباح اليوم التالي لو اليوم عدّى من غير إنجاز، بحد أقصى 3 أيام بعد آخر إنجاز
  if (s.checkins) {
    for (let i = 1; i <= 3; i++) {
      const gap = (doneToday ? 0 : (sinceLast || 0)) + i; // أيام فاتت لحد صباح اليوم i من دلوقتي
      const sl = (sinceLast || 0) + i - (doneToday ? 0 : 0);
      if (doneToday) break;
      if (sl > 3 || sl < 1) continue;
      const d = new Date(); d.setDate(d.getDate() + i); d.setHours(11, 0, 0, 0);
      if (d.getTime() <= now + 2000) continue;
      const ch = motivLaggingChallenge();
      const ctx = { days: sl, streak: last.streak, longest: state.stats.longestStreak, challenge: ch ? ch.title : '' };
      const pool = (ch && i % 2 === 0) ? 'comeback_challenge' : 'comeback';
      const body = motivPickFor(pool, ctx, 'cb', d);
      if (body) out.push({ when: d.getTime(), title: '🌱 العادات الذرية', body });
    }
  }
  // 2) صباح اليوم التالي لوصول سلسلة لعلامة فارقة
  const st = state.stats.currentStreak;
  if (doneToday && MOTIV_MILESTONES.includes(st)) {
    const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0);
    if (d.getTime() > now + 2000) out.push({ when: d.getTime(), title: '🔥 ' + st + ' يوم متواصل', body: motivFill(MOTIV.milestone_next[0], { n: st }) });
  }
  return out;
}
