#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
ANDROID_JAR="${ANDROID_JAR:-/data/user/0/com.termux/files/home/android-sdk/platforms/android-36/android.jar}"
BUILD="$ROOT/build"
OUTPUT="$ROOT/../RAAZ_The_Forgotten.apk"
KEYSTORE="$ROOT/keystore/debug.keystore"
for tool in aapt2 javac d8 apksigner zip; do command -v "$tool" >/dev/null || { echo "Missing: $tool" >&2; exit 1; }; done
[ -f "$ANDROID_JAR" ] || { echo "Missing android.jar" >&2; exit 1; }
rm -rf "$BUILD"; mkdir -p "$BUILD/gen" "$BUILD/classes" "$BUILD/dex" "$BUILD/apk"
echo "[1/6] resources"; aapt2 compile --dir "$ROOT/res" -o "$BUILD/res.zip"
echo "[2/6] link"; aapt2 link -o "$BUILD/base.apk" -I "$ANDROID_JAR" --manifest "$ROOT/AndroidManifest.xml" -R "$BUILD/res.zip" --java "$BUILD/gen" -A "$ROOT/assets" --auto-add-overlay
echo "[3/6] java"; find "$ROOT/java" "$BUILD/gen" -name '*.java' > "$BUILD/sources.txt"
javac -encoding UTF-8 -source 11 -target 11 -classpath "$ANDROID_JAR" -d "$BUILD/classes" @"$BUILD/sources.txt"
echo "[4/6] dex"; d8 --lib "$ANDROID_JAR" --min-api 24 --output "$BUILD/dex" $(find "$BUILD/classes" -name '*.class' | sort)
echo "[5/6] package+align"; cp "$BUILD/base.apk" "$BUILD/apk/unaligned.apk"; (cd "$BUILD/apk" && zip -q -j unaligned.apk ../dex/classes.dex)
python3 "$ROOT/tools/zipalign.py" "$BUILD/apk/unaligned.apk" "$BUILD/apk/aligned.apk"
echo "[6/6] sign+verify"; mkdir -p "$ROOT/keystore"
[ -f "$KEYSTORE" ] || keytool -genkeypair -keystore "$KEYSTORE" -storepass android -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=RAAZ Debug,O=Omnintell Labs,C=IN"
apksigner sign --ks "$KEYSTORE" --ks-pass pass:android --key-pass pass:android --ks-key-alias androiddebugkey --out "$OUTPUT" "$BUILD/apk/aligned.apk"
apksigner verify --verbose "$OUTPUT" | head -6
aapt2 dump badging "$OUTPUT" | sed -n '1,4p'
echo "Built: $OUTPUT"; ls -lh "$OUTPUT"
