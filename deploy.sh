#!/usr/bin/env bash
# نشر إصدار جديد من «العادات الذرية» بأمر واحد.
# bump → build → sign → tag → push → upload APK → wait for asset → version.json → landing page
#
# المفاتيح السرية مش في الريبو ومش في GitHub Actions:
#   ~/.habits-deploy.env فيه الأسطر دي (chmod 600):
#     KEYSTORE=/absolute/path/ahmed-habits-signing.keystore
#     KEYSTORE_ALIAS=habits
#     KEYSTORE_PASS_FILE=/absolute/path/keystore-pass.txt   # سطر واحد فيه الباسورد
#     GITHUB_TOKEN=ghp_xxx                                   # token عنده repo scope
#     GITHUB_REPO=Ahmedfadl2/ahmedfadl2.github.io
#     ANDROID_HOME=/path/to/android-sdk
#     JAVA_HOME=/path/to/jdk
set -euo pipefail

REPO_DIR="$(cd "$(dirname "$0")" && pwd)"
ENV_FILE="${HABITS_ENV:-$HOME/.habits-deploy.env}"
[ -f "$ENV_FILE" ] && . "$ENV_FILE"
: "${GITHUB_TOKEN:?GITHUB_TOKEN مش موجود في $ENV_FILE}"
: "${KEYSTORE:?KEYSTORE مش موجود في $ENV_FILE}"
: "${KEYSTORE_ALIAS:=habits}"
: "${GITHUB_REPO:=Ahmedfadl2/ahmedfadl2.github.io}"
: "${ANDROID_HOME:?ANDROID_HOME مش موجود}"
: "${JAVA_HOME:?JAVA_HOME مش موجود}"

BUILD_TOOLS="$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)"
APKSIGNER="$BUILD_TOOLS/apksigner"
PKG="io.github.ahmedfadl2.habits"
APK_NAME="al-3adatal-zariya"

# ---- 1) رقم الإصدار: من الوسيط أو bump تلقائي ----
CUR=$(python3 -c "import json;print(json.load(open('$REPO_DIR/version.json'))['versionName'])")
CUR_CODE=$(python3 -c "import json;print(json.load(open('$REPO_DIR/version.json'))['versionCode'])")
NEW="${1:-}"
if [ -z "$NEW" ]; then
  NEW=$(python3 - "$CUR" <<'PY'
import sys
a=sys.argv[1].split('.'); a=[int(x) for x in a]+[0,0,0]
print(f"{a[0]}.{a[1]}.{a[2]+1}")
PY
)
fi
NEW_CODE=$((CUR_CODE + 1))
NOTES_FILE="${2:-}"
echo "▶ الإصدار: $CUR ($CUR_CODE) → $NEW ($NEW_CODE)"

# ---- 2) مزامنة الويب + رقم الإصدار في كل مكان ----
for f in index.html styles.css app.js today.js smart.js widget.js update.js sw.js alarm.js manifest.json download.html; do
  cp "$REPO_DIR/$f" "$REPO_DIR/native/android/app/src/main/assets/public/$f"
done
python3 - "$REPO_DIR" "$NEW" "$NEW_CODE" <<'PY'
import sys, re, json, pathlib
root, ver, code = pathlib.Path(sys.argv[1]), sys.argv[2], int(sys.argv[3])
p = root/'alarm.js'; s = p.read_text(encoding='utf-8')
s = re.sub(r"const APP_VERSION = '[^']*';", f"const APP_VERSION = '{ver}';", s)
s = re.sub(r"const APP_BUILD = \d+;", f"const APP_BUILD = {code};", s)
p.write_text(s, encoding='utf-8')
p = root/'manifest.json'; s = p.read_text(encoding='utf-8')
p.write_text(re.sub(r'"version":\s*"[^"]*"', f'"version": "{ver}"', s), encoding='utf-8')
for g in ['native/android/app/build.gradle', 'native/android/build.gradle']:
    p = root/g
    if p.exists():
        s = p.read_text(encoding='utf-8')
        s = re.sub(r'versionCode\s+\d+', f'versionCode {code}', s)
        s = re.sub(r'versionName\s+"[^"]+"', f'versionName "{ver}"', s)
        p.write_text(s, encoding='utf-8')
p = root/'sw.js'; s = p.read_text(encoding='utf-8')
m = re.search(r"const CACHE = '([^']*)';", s)
if m:
    base = re.sub(r'v\d+(-\d+)?$', '', m.group(1))
    p.write_text(s.replace(m.group(0), f"const CACHE = '{base}v{code}';"), encoding='utf-8')
print('  ✓ أرقام الإصدارات اتحدّثت')
PY

# ---- 3) بناء وتوقيع ----
echo "▶ بناء APK…"
(cd "$REPO_DIR/native/android" && JAVA_HOME="$JAVA_HOME" ANDROID_HOME="$ANDROID_HOME" ./gradlew assembleRelease -q)
UNSIGNED="$REPO_DIR/native/android/app/build/outputs/apk/release/app-release-unsigned.apk"
OUT="$REPO_DIR/releases/$APK_NAME-v$NEW.apk"
mkdir -p "$REPO_DIR/releases"
if [ -n "${KEYSTORE_PASS_FILE:-}" ]; then
  "$APKSIGNER" sign --ks "$KEYSTORE" --ks-key-alias "$KEYSTORE_ALIAS" \
    --ks-pass "file:$KEYSTORE_PASS_FILE" --key-pass "file:$KEYSTORE_PASS_FILE" --out "$OUT" "$UNSIGNED"
else
  "$APKSIGNER" sign --ks "$KEYSTORE" --ks-key-alias "$KEYSTORE_ALIAS" --out "$OUT" "$UNSIGNED"
fi
"$APKSIGNER" verify "$OUT" >/dev/null
SHA=$(sha256sum "$OUT" | cut -d' ' -f1)
SIZE=$(stat -c%s "$OUT")
echo "  ✓ اتوقّع: $OUT ($SIZE بايت) sha256=$SHA"

# ---- 4) commit + tag + push ----
echo "▶ git commit + tag v$NEW…"
cd "$REPO_DIR"
git add -A
git commit -q -m "v$NEW" || echo "  (مفيش تغييرات جديدة)"
git tag -f "v$NEW"
git push origin HEAD
git push -f origin "v$NEW"

# ---- 5) إنشاء الـ release ورفع الـ APK ----
echo "▶ رفع الـ APK على GitHub release…"
API="https://api.github.com/repos/$GITHUB_REPO"
AUTH=(-H "Authorization: Bearer $GITHUB_TOKEN" -H "Accept: application/vnd.github+json")
REL_ID=$(curl -sS "${AUTH[@]}" "$API/releases/tags/v$NEW" | python3 -c "import sys,json;d=json.load(sys.stdin);print(d.get('id',''))")
if [ -z "$REL_ID" ]; then
  BODY=$(python3 - "$NOTES_FILE" <<'PY'
import sys, json, pathlib
f = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] else ''
notes = []
if f and pathlib.Path(f).exists():
    notes = [l.strip('- ').strip() for l in pathlib.Path(f).read_text(encoding='utf-8').splitlines() if l.strip()]
print(json.dumps({"tag_name": "", "body": "\n".join('• ' + n for n in notes)}))
PY
)
  REL_ID=$(curl -sS "${AUTH[@]}" -X POST "$API/releases" -d "$BODY" | python3 -c "import sys,json;print(json.load(sys.stdin).get('id',''))")
fi
curl -sS "${AUTH[@]}" -H "Content-Type: application/vnd.android.package-archive" \
  --data-binary "@$OUT" \
  "https://uploads.github.com/repos/$GITHUB_REPO/releases/$REL_ID/assets?name=$(basename "$OUT")" > /tmp/asset.json
ASSET_URL="https://github.com/$GITHUB_REPO/releases/download/v$NEW/$(basename "$OUT")"

# ---- 6) استنى لحد ما الـ asset يشتغل فعلاً ----
echo "▶ مستني الـ APK يبقى متاح…"
for i in $(seq 1 60); do
  CODE=$(curl -s -o /dev/null -w '%{http_code}' -L "$ASSET_URL" || true)
  [ "$CODE" = "200" ] && break
  sleep 5
done
[ "$CODE" = "200" ] || { echo "✖ الـ APK مش متاح ($CODE) — version.json مش هيتحدّث"; exit 1; }
echo "  ✓ الـ APK متاح"

# ---- 7) version.json بعد ما الـ asset يشتغل بس ----
echo "▶ تحديث version.json…"
python3 - "$REPO_DIR" "$NEW" "$NEW_CODE" "$ASSET_URL" "$SHA" "$SIZE" "$NOTES_FILE" <<'PY'
import sys, json, pathlib, datetime
root, ver, code, url, sha, size, notes_file = sys.argv[1:8]
p = pathlib.Path(root)/'version.json'
v = json.loads(p.read_text(encoding='utf-8'))
notes = v.get('notes', [])
nf = pathlib.Path(notes_file) if notes_file else None
if nf and nf.exists():
    notes = [l.strip('- ').strip() for l in nf.read_text(encoding='utf-8').splitlines() if l.strip()]
v.update({
    'versionName': ver, 'versionCode': int(code), 'apkUrl': url,
    'publishedAt': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
    'size': int(size), 'sha256': sha, 'notes': notes,
})
p.write_text(json.dumps(v, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('  ✓ version.json اتحدّث')
PY
git add version.json && git commit -q -m "publish version.json for v$NEW (asset verified)" && git push origin HEAD
echo "✔ خلص: https://ahmedfadl2.github.io/download.html — الإصدار $NEW"
