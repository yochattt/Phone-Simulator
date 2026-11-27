#!/usr/bin/env bash
# Builds PhoneSimulator.apk from web/ + android/ with the Android build-tools
# directly (aapt2 -> javac -> d8 -> zipalign -> apksigner), so no Gradle needed.
set -euo pipefail
cd "$(dirname "$0")"
ROOT="$(pwd)"

SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-$HOME/android-sdk}}"
BT="$SDK/build-tools/34.0.0"
ANDROID_JAR="$SDK/platforms/android-34/android.jar"
export JAVA_HOME="${JAVA_HOME:-$HOME/jdk}"
export PATH="$JAVA_HOME/bin:$PATH"

OUT="$ROOT/android/build"
APK="$ROOT/PhoneSimulator.apk"
KS="$ROOT/android/debug.keystore"

[ -x "$BT/aapt2" ] || { echo "error: aapt2 not found at $BT (set ANDROID_SDK_ROOT)"; exit 1; }
[ -f "$ANDROID_JAR" ] || { echo "error: android.jar not found at $ANDROID_JAR"; exit 1; }

rm -rf "$OUT"
mkdir -p "$OUT/classes" "$OUT/assets" "$OUT/dex"

echo "==> assets"
cp -R "$ROOT/web/." "$OUT/assets/"

# version/minSdk/targetSdk come from the manifest only
echo "==> resources"
"$BT/aapt2" compile --dir "$ROOT/android/res" -o "$OUT/res.zip"
"$BT/aapt2" link \
  -o "$OUT/base.apk" \
  -I "$ANDROID_JAR" \
  --manifest "$ROOT/android/AndroidManifest.xml" \
  -A "$OUT/assets" \
  "$OUT/res.zip"

echo "==> java"
find "$ROOT/android/src" -name '*.java' > "$OUT/sources.txt"
javac -encoding UTF-8 -nowarn -source 8 -target 8 \
  -bootclasspath "$ANDROID_JAR" \
  -d "$OUT/classes" @"$OUT/sources.txt"
jar cf "$OUT/classes.jar" -C "$OUT/classes" .

echo "==> dex"
"$BT/d8" --lib "$ANDROID_JAR" --min-api 24 --output "$OUT/dex" "$OUT/classes.jar"

echo "==> package"
cp "$OUT/base.apk" "$OUT/unsigned.apk"
(cd "$OUT/dex" && zip -q -X "$OUT/unsigned.apk" classes.dex)
"$BT/zipalign" -f -p 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"

echo "==> sign"
if [ ! -f "$KS" ]; then
  keytool -genkeypair \
    -keystore "$KS" \
    -storepass android -keypass android \
    -alias androiddebugkey \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Android Debug,O=Android,C=US" > /dev/null 2>&1
fi
"$BT/apksigner" sign \
  --ks "$KS" --ks-pass pass:android --key-pass pass:android \
  --ks-key-alias androiddebugkey \
  --min-sdk-version 24 \
  --v4-signing-enabled false \
  --out "$APK" "$OUT/aligned.apk"

"$BT/apksigner" verify "$APK"
echo "built: $APK ($(du -h "$APK" | cut -f1))"
