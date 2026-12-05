# العادات الذرية - Android shell (Capacitor)

Native shell that loads https://ahmedfadl2.github.io/index.html and schedules real local
notifications (AlarmManager via @capacitor/local-notifications). The web code is the same
app.js; the bridge in app.js only activates inside this shell.

Build: Java 21, Android SDK 35, `npm install && npx cap sync android && cd android && ./gradlew assembleRelease`,
then zipalign + apksigner (v1/v2/v3) with the project keystore (alias `habits`).
Never commit the keystore. versionCode 5 / versionName 2.3.0.

## v2.1.0 — أصوات المنبّه

- `android/app/src/main/res/raw/`: `tone_rise.mp3`, `tone_chime.mp3`, `tone_pulse.mp3` (مصنوعة لهذا التطبيق) و`adhan.mp3` (تسجيل CC0 1.0 من ويكيميديا كومنز — Aishatu98، https://commons.wikimedia.org/wiki/File:Adhan.ogg).
- `patches/NotificationChannelManager.java`: نسخة معدّلة من ملف البلجن `@capacitor/local-notifications` بتدعم خيارين جداد في `createChannel`: `alarm` (يخلي القناة تستخدم `AudioAttributes.USAGE_ALARM`) و`vibrationPattern`. لازم تتحط مكان الملف الأصلي في `node_modules` قبل البناء.
- كل نغمة ليها قناة إشعارات مستقلة (`habits_alarm_<tone>`) بأهمية عالية، و`habits` للتنبيهات العادية، و`habits_quiet` للصامت.

## v2.2.0 — إشعار التحديث من جوّه التطبيق

- `version.json` في جذر الموقع هو مصدر الحقيقة لآخر نسخة: `versionName`, `versionCode`, `apkUrl`, `publishedAt`, `notes`.
- `update.js` بيقرا المانيفست عند الفتح وكل ٦ ساعات (وبيحفظ آخر مانيفست في localStorage، ولو النت مقطوع بيسكت خالص)، وبيقارن `versionCode` بالنسخة المثبتة فعليًا من `@capacitor/app` (`App.getInfo().build`).
- لو فيه نسخة أحدث بيظهر بانر «فيه تحديث جديد» بملاحظات النسخة وزر «تحديث الآن» بيفتح `apkUrl` في المتصفح الخارجي (Browser plugin بـ `windowName: '_system'`) وبعدها بيظهر دليل التثبيت خطوة بخطوة.
- نفس الملف بيتعامل مع نسخة الويب الجديدة: لما الـ Service Worker يبقى فيه نسخة مستنية بيظهر بانر «فيه تحديث جاهز» بزر بيعمل SKIP_WAITING + reload.
- `sw.js` بيجيب `version.json` من الشبكة دايمًا (مش من الكاش) عشان الفحص يبقى صحيح.

### إزاي تنزّل نسخة جديدة (الترتيب مهم)

1. زوّد `versionCode` بواحد وحدّث `versionName` في `native/android/app/build.gradle`.
2. حدّث `APP_VERSION` و`APP_BUILD` في `alarm.js`، و`version` في `manifest.json`.
3. زوّد اسم الكاش في `sw.js` (`atomic-habits-v2-N`) عشان الأجهزة تسيب النسخة القديمة.
4. ابني الـ APK ووقّعه بنفس الـ keystore، وسمّيه `releases/al-3adatal-zariya-v<version>.apk`.
5. اعمل commit وtag `v<version>` وادفع التاج، الـ workflow هيعمل الـ release ويرفع الـ APK اللي اسمه على اسم التاج.
6. استنى لحد ما رابط الـ APK يشتغل فعلاً، وبعد كده حدّث `version.json` (`versionName`, `versionCode`, `apkUrl`, `notes`, `publishedAt`) وادفع على main. ده اللي بيخلّي البانر يظهر عند الناس.

## v2.3.0 — ودجت + تثبيت التحديث من جوّه التطبيق

- **ودجت الشاشة الرئيسية** (`HabitWidgetProvider.java`, `res/layout/widget_habits.xml`, `res/xml/widget_info.xml`): بتعرض أول 4 عادات لليوم، والضغط على أي عادة بيفتح التطبيق على `habitsapp://check?id=<reminderId>` والويب بيعلّمها. البيانات بتيجي من `HabitWidgetPlugin.update` (JSON في SharedPreferences + تحديث الودجت). الـ intent filters للـ `habitsapp://check` و`habitsapp://open` في `AndroidManifest.xml`.
- **تثبيت التحديث من جوّه التطبيق** (`ApkInstallerPlugin.java`): `canInstall` / `openSettings` / `installUpdate`. بينزّل الـ APK في cacheDir ويبعته لمثبّت أندرويد عن طريق FileProvider، من غير متصفح. محتاج إذن `REQUEST_INSTALL_PACKAGES` وسماح المستخدم «التثبيت من هذا المصدر» (بنفتحه من `ACTION_MANAGE_UNKNOWN_APP_SOURCES`). لو البلجن مش موجود أو الإذن مرفوض، الويب بيرجع لتنزيل المتصفح.
- الودجت مش محتاجة صلاحية زيادة، ومش بتعمل أي حاجة لوحدها: كل ضغطة بتفتح التطبيق.
