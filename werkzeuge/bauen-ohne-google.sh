#!/bin/bash
# Baut eine Test-APK nur mit Ubuntu-Paketen (aapt, dalvik-exchange, apksigner, zipalign, android-sdk-platform-23). Ohne Google-Kauf, mit Test-Schlüssel.
set -e; cd "$(dirname "$0")/.."; B=bau; rm -rf $B; mkdir -p $B/{gen,klassen,assets}; J=/usr/lib/android-sdk/platforms/android-23/android.jar
cp -r app/src/main/assets/. $B/assets; mkdir -p $B/assets/daten; cp daten/{angebote,grenzen,plz}.json $B/assets/daten/
sed 's|<manifest |<manifest package="com.quoterbackflip.sozialaktiv" |' app/src/main/AndroidManifest.xml > $B/AndroidManifest.xml
aapt package -f -m -J $B/gen -M $B/AndroidManifest.xml -S app/src/main/res -A $B/assets -I $J -F $B/roh.apk --min-sdk-version 26 --target-sdk-version 34 --version-code ${NUMMER:-1} --version-name 0.1.${NUMMER:-1} --auto-add-overlay
javac -nowarn -source 8 -target 8 -bootclasspath $J -d $B/klassen $(find $B/gen app/src/main/java -name '*.java') 2> $B/javac.txt || { cat $B/javac.txt; exit 1; }
dalvik-exchange --dex --min-sdk-version=26 --output=$B/classes.dex $B/klassen
(cd $B && aapt add roh.apk classes.dex >/dev/null); zipalign -f 4 $B/roh.apk $B/gerade.apk
[ -f app/test.keystore ] || keytool -genkeypair -keystore app/test.keystore -storepass android -keypass android -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Sozial aktiv Test" 2>/dev/null
apksigner sign --ks app/test.keystore --ks-pass pass:android --out $B/sozial-aktiv-test.apk $B/gerade.apk; apksigner verify $B/sozial-aktiv-test.apk && ls -la $B/sozial-aktiv-test.apk
