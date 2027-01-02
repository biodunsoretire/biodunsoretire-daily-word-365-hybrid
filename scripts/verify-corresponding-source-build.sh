#!/usr/bin/env bash
# Rebuild from the exact extracted Corresponding Source archive in a clean tree.
# External third-party build inputs are supplied from the separately pinned CI checkouts.
set -euo pipefail

if [[ "$#" -ne 5 ]]; then
  echo "Usage: $0 <source-archive.tar.gz> <pwa-source> <webster-source> <isbe-archive-source> <isbe-headings-source>" >&2
  exit 2
fi

ARCHIVE="$(realpath "$1")"
PWA_SOURCE="$(realpath "$2")"
WEBSTER_SOURCE="$(realpath "$3")"
ISBE_ARCHIVE_SOURCE="$(realpath "$4")"
ISBE_HEADINGS_SOURCE="$(realpath "$5")"
TEMP_ROOT="$(mktemp -d)"
trap 'rm -rf "$TEMP_ROOT"' EXIT

tar -xzf "$ARCHIVE" -C "$TEMP_ROOT"
cd "$TEMP_ROOT/source"

echo "Clean source archive extracted. Running npm ci."
npm ci --no-audit --no-fund

node scripts/generate-bsb-paragraph-map.mjs "$PWA_SOURCE/offline-library"
node scripts/verify-study-resource-sources.mjs "$WEBSTER_SOURCE" "$ISBE_ARCHIVE_SOURCE" "$ISBE_HEADINGS_SOURCE"
python scripts/supplement-henry-ccel.py "$PWA_SOURCE"
node scripts/generate-henry-paragraph-map.mjs "$PWA_SOURCE/offline-library"
npm test
npm run build
test -s www/docs/INSTALLATION-INFORMATION.md
test -s www/docs/CORRESPONDING-SOURCE-MANIFEST.md

node scripts/generate-npm-notices.mjs ./www
mkdir -p www/third-party-licenses
cp src/licenses/Apache-2.0.txt www/third-party-licenses/Apache-2.0.txt
printf '\n## Android runtime dependency notice\n\nThe previously completed PR #54 Android dependency audit recorded 122 of 123 runtime Maven coordinates as Apache License 2.0; the remaining com.google.guava:listenablefuture:1.0 POM omitted a licence declaration but the upstream Guava project is Apache-2.0 licensed. The full Apache-2.0 text is included at third-party-licenses/Apache-2.0.txt. This carried-forward inventory is not a substitute for reviewing the exact current APK runtime graph.\n' >> www/THIRD-PARTY-NOTICES.md
printf '\n## Android runtime dependency notice\n\nThe previously completed PR #54 Android dependency audit recorded 122 of 123 runtime Maven coordinates as Apache License 2.0; the remaining com.google.guava:listenablefuture:1.0 POM omitted a licence declaration but the upstream Guava project is Apache-2.0 licensed. The full Apache-2.0 text is included at third-party-licenses/Apache-2.0.txt. This carried-forward inventory is not a substitute for reviewing the exact current APK runtime graph.\n' >> www/THIRD-PARTY-NOTICES.md

test -s www/licenses/GPL-3.0.txt
cmp LICENSE www/licenses/GPL-3.0.txt
node scripts/copy-audited-translation-packs.mjs "$PWA_SOURCE/offline-library" ./www/offline-library/bible
node scripts/copy-audited-commentary-packs.mjs "$PWA_SOURCE" ./www/offline-library/commentaries
node scripts/generate-resource-notices.mjs ./www/offline-library/bible ./www/offline-library
node -e "const m=require('./www/offline-library/resource-manifest.json'); if(m.editions.length!==17 || !m.resources.length || !m.studyResources || m.studyResources.length!==5) throw Error('Resource manifest assertion failed'); const s=m.studyResources.find(x=>x.id==='STRONGS'); if(!s || !/^[a-f0-9]{64}$/.test(s.packaged?.sha256||'')) throw Error('Strong lexicon asset hash missing'); if(!m.studyResources.some(x=>x.id==='WEBSTER1828' && x.immutableSource?.fileCount===14)) throw Error('Webster source lock missing'); if(!m.studyResources.some(x=>x.id==='ISBE1915' && x.immutableSource?.articles?.gitBlobSha)) throw Error('ISBE source lock missing');"

npx cap add android
node scripts/verify-android-toolchain.mjs
DW365_ANDROID_VERSION_CODE=613 node scripts/set-android-version.mjs
node scripts/install-native-tts.mjs
grep -q "DailyWordWidgetProvider" android/app/src/main/AndroidManifest.xml
test -s android/app/src/main/res/xml/dw365_daily_widget_info.xml
test -s android/app/src/main/res/layout/dw365_daily_widget.xml
npx cap sync android
node scripts/verify-commentary-assets.mjs
(
  cd android
  ./gradlew assembleDebug --stacktrace
)
python3 scripts/verify-apk-web-assets.py android/app/build/outputs/apk/debug/app-debug.apk
BUILD_TOOLS="$(find "$ANDROID_HOME/build-tools" -mindepth 1 -maxdepth 1 -type d | sort -V | tail -n 1)"
BADGING="$("$BUILD_TOOLS/aapt" dump badging android/app/build/outputs/apk/debug/app-debug.apk | head -n 1)"
echo "$BADGING" | grep -F "name='io.github.biodunsoretire.dailyword365hybrid'"
echo "$BADGING" | grep -F "versionCode='613' versionName='2.1.8'"

echo "PASS: Android debug APK rebuilt from the extracted Corresponding Source archive and all generated web assets match byte-for-byte."
