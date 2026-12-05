# العادات الذرية - Android shell (Capacitor)

Native shell that loads https://ahmedfadl2.github.io/index.html and schedules real local
notifications (AlarmManager via @capacitor/local-notifications). The web code is the same
app.js; the bridge in app.js only activates inside this shell.

Build: Java 21, Android SDK 35, `npm install && npx cap sync android && cd android && ./gradlew assembleRelease`,
then zipalign + apksigner (v1/v2/v3) with the project keystore (alias `habits`).
Never commit the keystore. versionCode 2 / versionName 2.0.0.
