# العادات الذرية - Android shell (Capacitor)

Native shell that loads https://ahmedfadl2.github.io/index.html and schedules real local
notifications (AlarmManager via @capacitor/local-notifications). The web code is the same
app.js; the bridge in app.js only activates inside this shell.

Build: Java 21, Android SDK 35, `npm install && npx cap sync android && cd android && ./gradlew assembleRelease`,
then zipalign + apksigner (v1/v2/v3) with the project keystore (alias `habits`).
Never commit the keystore. versionCode 2 / versionName 2.0.0.

## v2.1.0 — أصوات المنبّه

- `android/app/src/main/res/raw/`: `tone_rise.mp3`, `tone_chime.mp3`, `tone_pulse.mp3` (مصنوعة لهذا التطبيق) و`adhan.mp3` (تسجيل CC0 1.0 من ويكيميديا كومنز — Aishatu98، https://commons.wikimedia.org/wiki/File:Adhan.ogg).
- `patches/NotificationChannelManager.java`: نسخة معدّلة من ملف البلجن `@capacitor/local-notifications` بتدعم خيارين جداد في `createChannel`: `alarm` (يخلي القناة تستخدم `AudioAttributes.USAGE_ALARM`) و`vibrationPattern`. لازم تتحط مكان الملف الأصلي في `node_modules` قبل البناء.
- كل نغمة ليها قناة إشعارات مستقلة (`habits_alarm_<tone>`) بأهمية عالية، و`habits` للتنبيهات العادية، و`habits_quiet` للصامت.
