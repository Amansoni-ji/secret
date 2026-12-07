#!/usr/bin/env bash
# Builds Haat.apk without Gradle: aapt2 -> javac -> dx -> zipalign -> apksigner.
# Needs: aapt2, dalvik-exchange (dx), zipalign, apksigner, JDK, android.jar (Ubuntu packages).
# The web app is copied fresh from ../haat on every build.
set -euo pipefail
cd "$(dirname "$0")"
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
VERSION_CODE=22   # bump on every release, or Android refuses to update over the old install
VERSION_NAME=3.1

rm -rf build app/assets && mkdir -p build/res build/classes build/gen out app/assets/fonts

echo "[1/7] web app -> assets"
cp ../haat/{app.html,app.js,mobile.js,mobile.css,index.html,styles.css,app-icon.svg,app.webmanifest} app/assets/
cp fonts/*.woff2 app/assets/fonts/
{ for w in 400 500 600 700; do echo "@font-face{font-family:'Inter';font-style:normal;font-weight:$w;font-display:swap;src:url(inter-latin-$w-normal.woff2) format('woff2')}"; done; } > app/assets/fonts/inter.css
python3 - <<'PY'
import re
p='app/assets/app.html'; s=open(p).read()
s=re.sub(r'<link rel="preconnect"[^>]*>\n?','',s)
s=re.sub(r'<link rel="stylesheet" href="https://fonts.googleapis.com[^>]*>','<link rel="stylesheet" href="fonts/inter.css">',s)
assert 'googleapis' not in s
open(p,'w').write(s)
p='app/assets/index.html'; s=open(p).read()
s=re.sub(r'<link rel="preconnect"[^>]*>\n?','',s)
s=re.sub(r'<link rel="stylesheet" href="https://fonts.googleapis.com[^>]*>','<link rel="stylesheet" href="fonts/inter.css">',s)
assert 'googleapis' not in s
open(p,'w').write(s)
PY

echo "[2/7] compile resources"
aapt2 compile --dir app/res -o build/res/res.zip

echo "[3/7] link"
aapt2 link -o build/base.apk -I "$JAR" --manifest app/AndroidManifest.xml -A app/assets build/res/res.zip \
  --java build/gen --min-sdk-version 24 --target-sdk-version 34 \
  --version-code $VERSION_CODE --version-name $VERSION_NAME -0 woff2

echo "[4/7] javac"
javac -source 8 -target 8 -nowarn -Xlint:-options -encoding UTF-8 -bootclasspath "$JAR" -classpath "$JAR" -d build/classes $(find app/src build/gen -name '*.java')

echo "[5/7] dex"
dalvik-exchange --dex --min-sdk-version=24 --output=build/classes.dex build/classes

echo "[6/7] package + align"
( cd build && python3 -c "
import zipfile
src=zipfile.ZipFile('base.apk'); dst=zipfile.ZipFile('unsigned.apk','w')
for i in src.infolist():
    zi=zipfile.ZipInfo(i.filename, date_time=(2026,1,1,0,0,0)); zi.compress_type=i.compress_type; zi.external_attr=0
    dst.writestr(zi, src.read(i.filename))
zi=zipfile.ZipInfo('classes.dex', date_time=(2026,1,1,0,0,0)); zi.compress_type=zipfile.ZIP_DEFLATED
dst.writestr(zi, open('classes.dex','rb').read()); dst.close()
" )
zipalign -f -p 4 build/unsigned.apk build/aligned.apk

echo "[7/7] sign"
if [ ! -f release.keystore ]; then
  python3 -c "import secrets;print(secrets.token_urlsafe(18))" > keystore-password.txt
  PASS=$(cat keystore-password.txt)
  keytool -genkeypair -keystore release.keystore -storetype PKCS12 -alias haat -keyalg RSA -keysize 2048 \
    -validity 10000 -storepass "$PASS" -keypass "$PASS" -dname "CN=Haat, C=IN" 2>/dev/null
fi
PASS=$(cat keystore-password.txt)
apksigner sign --v2-signing-enabled true --v3-signing-enabled true --ks release.keystore --ks-key-alias haat \
  --ks-pass "pass:$PASS" --key-pass "pass:$PASS" --out out/Haat.apk build/aligned.apk
apksigner verify -v out/Haat.apk | head -4
ls -la out/Haat.apk
echo "BUILD OK"
