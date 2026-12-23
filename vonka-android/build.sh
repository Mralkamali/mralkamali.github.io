#!/bin/bash
# Builds the Vonka Menu app from ../vonka.
# Needs: apt install default-jdk-headless aapt apksigner zipalign dalvik-exchange libandroid-23-java
# KEYSTORE must be the same file every time, or the display refuses the update until the old app is removed.
# Raise android:versionCode in AndroidManifest.xml for each new version.
set -euo pipefail
cd "$(dirname "$0")"
KEYSTORE=${KEYSTORE:-$PWD/vonka.keystore}
SDK=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf build; mkdir -p build/{classes,assets,gen}
[ -f "$KEYSTORE" ] || keytool -genkeypair -keystore "$KEYSTORE" -storepass vonkamenu -alias vonka -keyalg RSA -keysize 2048 -validity 20000 -dname "CN=Vonka Menu"
cp -r ../vonka build/assets/menu
aapt package -f -M AndroidManifest.xml -S res -A build/assets -I $SDK -0 mp4 -0 webp -0 arsc -F build/app.apk
javac -nowarn -source 8 -target 8 -encoding UTF-8 -cp $SDK -d build/classes $(find src stubs -name '*.java')
rm -r build/classes/android
dalvik-exchange --dex --min-sdk-version=21 --output=build/classes.dex build/classes
(cd build && aapt add app.apk classes.dex)
zipalign -f 4 build/app.apk build/aligned.apk
apksigner sign --ks "$KEYSTORE" --ks-pass pass:vonkamenu --min-sdk-version 21 --out build/VonkaMenu.apk build/aligned.apk
echo "build/VonkaMenu.apk"
