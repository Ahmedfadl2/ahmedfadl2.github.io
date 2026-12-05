/* ==========================================================
   المنبّه: نغمات التنبيه + قنوات الإشعارات + معاينة الصوت
   ========================================================== */
const APP_VERSION = '2.7.1';
const APP_BUILD = 12;
const APP_DEVELOPER = 'Ahmed Fadl';
const APP_SITE = 'https://ahmedfadl2.github.io/';

const ALARM_TONES = [
  { id: 'rise', label: 'نغمة صاعدة', file: 'tone_rise', hint: 'بتبدأ هادية وتطلع' },
  { id: 'chime', label: 'نغمة هادية', file: 'tone_chime', hint: 'أجراس قصيرة' },
  { id: 'pulse', label: 'نغمة قوية', file: 'tone_pulse', hint: 'نبضات واضحة' },
  { id: 'adhan', label: 'الأذان', file: 'adhan', hint: 'نداء الصلاة كامل' },
  { id: 'silent', label: 'صامت', file: null, hint: 'اهتزاز بدون صوت' }
];

function alarmSettings() {
  const s = state.settings.alarm = Object.assign({ enabled: true, tone: 'rise', fajrAdhan: true }, state.settings.alarm || {});
  if (!ALARM_TONES.some(t => t.id === s.tone)) s.tone = 'rise';
  return s;
}
function alarmToneInfo(id) { return ALARM_TONES.find(t => t.id === id) || ALARM_TONES[0]; }
function alarmIsFajr(r, cat) {
  const id = (r && r.categoryId) || (cat && cat.id) || '';
  const name = (r && r.title) || (cat && cat.name) || '';
  return id === 'fajr' || /فجر/.test(name);
}
/* نغمة كل تنبيه: تخصيص التنبيه نفسه، وإلا الأذان للفجر، وإلا النغمة الافتراضية */
function alarmToneOf(r, cat) {
  const s = alarmSettings();
  if (!s.enabled) return 'normal';
  if (r && r.tone) return r.tone;
  if (s.fajrAdhan && alarmIsFajr(r, cat)) return 'adhan';
  return s.tone;
}
function alarmChannelFor(r, cat) {
  const t = alarmToneOf(r, cat);
  if (t === 'normal') return 'habits';
  if (t === 'silent') return 'habits_quiet';
  return 'habits_alarm_' + t;
}
function alarmChannels() {
  const out = [
    { id: 'habits', name: 'تنبيهات العادات', description: 'تنبيهات التشجيع والمتابعة', importance: 4, visibility: 1, vibration: true, lights: true },
    { id: 'habits_quiet', name: 'تنبيهات صامتة', description: 'من غير صوت', importance: 3, visibility: 1, vibration: true, lights: true }
  ];
  ALARM_TONES.filter(t => t.file).forEach(t => {
    out.push({
      id: 'habits_alarm_' + t.id,
      name: 'منبّه — ' + t.label,
      description: 'تنبيه العادة بصوت عالي',
      importance: 5,
      visibility: 1,
      vibration: true,
      lights: true,
      sound: t.file,
      alarm: true,
      vibrationPattern: [0, 500, 300, 500, 300, 800]
    });
  });
  return out;
}
function alarmToneOptionsHtml(sel) {
  return ALARM_TONES.map(t => `<option value="${t.id}"${t.id === sel ? ' selected' : ''}>${esc(t.label)}</option>`).join('');
}
function alarmToneSelectHtml(sel) {
  return '<option value="">زي الافتراضي</option>' + alarmToneOptionsHtml(sel || '');
}
let alarmPreviewAudio = null;
function alarmPreview(id) {
  const t = alarmToneInfo(id);
  if (!t || !t.file) { toast('النغمة الصامتة مفيهاش صوت', 'info'); return; }
  try {
    if (alarmPreviewAudio) { alarmPreviewAudio.pause(); alarmPreviewAudio = null; }
    alarmPreviewAudio = new Audio('./sounds/' + t.file + '.mp3');
    alarmPreviewAudio.volume = 1;
    alarmPreviewAudio.play().catch(() => toast('المتصفح منع تشغيل الصوت', 'error'));
  } catch (e) { toast('مش قادر يشغّل الصوت هنا', 'error'); }
}
