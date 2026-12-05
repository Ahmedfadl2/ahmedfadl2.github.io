# العادات الذرية — تنبيهات وتحديات

تطبيق ويب عربي (RTL) لبناء عادات صغيرة، مع تنبيهات، تحديات، نقاط، شارات، مواقيت صلاة، ومزامنة سحابية اختيارية.
يعمل كتطبيق قابل للتثبيت على الهاتف (PWA) ويمكن استخدامه بدون إنترنت بعد أول فتح.

الرابط المباشر: <https://ahmedfadl2.github.io/>

---

## المميزات

| الميزة | الحالة |
| --- | --- |
| ⏰ تنبيهات (يومي / أسبوعي / مرة واحدة) | ✅ |
| 🎯 تحديات + نقاط + مكافأة إكمال | ✅ |
| ⭐ سلسلة أيام + 12 شارة | ✅ |
| 🌙 وضع ليلي + 5 ثيمات ألوان | ✅ |
| 🕌 مواقيت الصلاة تلقائياً (Aladhan API) | ✅ |
| 📊 رسم دائري (Chart.js doughnut) للتوزيع | ✅ |
| ⚡ إشعارات مجدولة (Notification Triggers + بديل بالمؤقّت) | ✅ |
| ☁️ مزامنة Firebase تلقائية | ✅ (بعد ربط المشروع) |
| 🔐 تسجيل دخول (حساب محلي + Google / بريد عبر Firebase) | ✅ |
| 👤 الملف الشخصي + الاسم الظاهر | ✅ |
| 🏆 لوحة المتصدرين (عام + أصدقاء) | ✅ (بعد ربط المشروع) |
| 👥 نظام أصدقاء (إرسال / قبول / رفض / حذف) | ✅ (بعد ربط المشروع) |
| 📈 إحصائيات متقدمة (التزام، أفضل يوم، أفضل نشاط، مقارنة أسبوعية) | ✅ |
| ⏰ تذكير «مفيش إنجاز النهاردة» | ✅ |
| 💾 تصدير / استيراد JSON | ✅ |
| 📲 PWA قابلة للتثبيت + عمل أوفلاين | ✅ |

---

## طريقة التشغيل محلياً

```bash
# من مجلد المشروع
python3 -m http.server 8099
# ثم افتح
http://localhost:8099/index.html
```

> ملاحظة: لا تفتح الملف مباشرة بـ `file://` لأن الـ Service Worker وتسجيل الدخول يحتاجان `http` أو `https`.

---

## الحسابات

- **حساب محلي (بدون إنترنت):** من شاشة البداية → «إنشاء حساب جديد» بالبريد وكلمة المرور. كلمة المرور تُحفظ مشفّرة (PBKDF2-SHA256، 120 ألف دورة) على جهازك فقط، وكل حساب له بياناته المنفصلة.
- **ربط بالسحابة:** بعد ربط Firebase، اضغط على الصورة الشخصية → «الدخول بحساب Google وربط البيانات». من هذه اللحظة بياناتك تتزامن تلقائياً بين الأجهزة، وتظهر في لوحة المتصدرين.
- **بدون حساب:** زر «متابعة بدون حساب» يستخدم التطبيق بالكامل محلياً.

---

## ربط Firebase (خطوات لمرة واحدة)

1. افتح <https://console.firebase.google.com> وأنشئ مشروعاً جديداً.
2. من **Authentication → Sign-in method** فعّل:
   - `Google`
   - `Email/Password`
3. من **Firestore Database** أنشئ قاعدة بيانات (Production mode).
4. من **Project settings → General → Your apps** أضف تطبيق ويب (</>) وانسخ كائن `firebaseConfig`.
5. في التطبيق: **الإعدادات → ☁️ السحابة → ربط** والصق الـ config هناك. (يُحفظ على جهازك فقط، ولا يُرسل في أي محادثة.)
6. من **Authentication → Settings → Authorized domains** أضف `ahmedfadl2.github.io`.
7. الصق قواعد Firestore التالية في تبويب **Rules** ثم Publish:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
    match /publicProfiles/{uid} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == uid;
    }
    match /friendships/{docId} {
      allow read, delete: if request.auth != null && request.auth.uid in resource.data.users;
      allow create: if request.auth != null && request.auth.uid in request.resource.data.users;
      allow update: if request.auth != null && request.auth.uid in resource.data.users;
    }
  }
}
```

بدون Firebase: كل الميزات المحلية تعمل (تنبيهات، تحديات، شارات، مواقيت، إحصائيات، تصدير/استيراد)، والمزامنة والترتيب والأصدقاء يظهرون كـ «يحتاج تسجيل دخول».

---

## تركيب الملفات

```
index.html            واجهة التطبيق (RTL عربي)
styles.css            التنسيقات والثيمات (فاتح/ليلي + 5 ألوان)
app.js                منطق التطبيق (الحالة، النقاط، التنبيهات، Firebase، الحسابات)
sw.js                 Service Worker (تخزين أوفلاين + إشعارات)
manifest.json         بيانات PWA
icon-192.png          أيقونات التطبيق
icon-512.png
icon-maskable-192.png
icon-maskable-512.png
```

### أين تُحفظ البيانات؟
- `localStorage` بمفاتيح:
  - `atomic_habits_v2::<accountId>` — بيانات كل حساب.
  - `atomic_habits_accounts_v2` — الحسابات المحلية (بصمة كلمة المرور فقط).
  - `atomic_habits_firebase_v2` — إعدادات Firebase.
- عند ربط السحابة: نسخة في `users/{uid}` داخل Firestore.

### نقل بيانات النسخة القديمة
إذا كانت نسخة قديمة من التطبيق على نفس الدومين (مفتاح `atomic_habits_v1`)، يتم نقل التنبيهات والتحديات والسجل والشارات تلقائياً في أول تشغيل.

---

## ملاحظات تقنية

- الإشعارات المجدولة تعتمد على `Notification Triggers` (Chrome على أندرويد). على المتصفحات التي لا تدعمها، يتم فحص التنبيهات كل 30 ثانية أثناء فتح التطبيق.
- مواقيت الصلاة من <https://api.aladhan.com> بطريقة الحساب المختارة (افتراضي: الهيئة المصرية العامة للمساحة).
- كل الأيقونات والرسومات محلية، والخط `Cairo` من Google Fonts.
