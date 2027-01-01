# Android source and installation information — review draft

**Release baseline:** Daily Word 365 Android v2.1.7, Build 612, source tag `v2.1.7`, commit `919ef7531ad4b52681e835b4b929a247d92dbce6`.

**Compliance branch:** GPL-3.0-or-later proposal based on that release baseline. This is a technical draft, not yet a verified Corresponding Source offer or legal conclusion that GPLv3 section 6 is satisfied.

## Corresponding source and exact external inputs

The corresponding source package must include the complete source tree for this app, its build scripts, configuration, the npm lockfile, licence texts/notices, and the exact external source inputs needed by the build.

The Android workflow checks out these separate PWA inputs at immutable revisions:

| Purpose | Repository | Pinned commit |
|---|---|---|
| Translation source and BSB paragraph metadata | `biodunsoretire/bible-study-app` | `cc2d01246d9f640b8a56f582da81537fe8ef954c` |
| Webster 1828 dictionary segments | `biodunsoretire/bible-study-app` | `7d4d908571d6ca532dc3936dbf6ce9994ee11f31` |
| Original 1915 ISBE article archive | `biodunsoretire/bible-study-app` | `d3defc46503a1f9100df1a6e0b892e4cd9cb2e86` |
| Original 1915 ISBE headings index | `biodunsoretire/bible-study-app` | `2aa6a46ebebaa14c194561340ae675fac3b835a4` |

The Webster and ISBE input files are identified by Git blob IDs in `src/offline-library/webster-source-lock.json` and `src/offline-library/isbe-source-lock.json`; CI checks all 16 file identities. The bundled Strong's lexicon is `src/offline-library/lexicon/strongs.json`; the study-resource manifest records its generated SHA-256 and validates 14,197 entries (8,674 Hebrew and 5,523 Greek).

Matthew Henry and John Gill have a separately verified complete offline-pack source record in `src/offline-library/commentary-source-lock.json`, carried forward from merged PR #54. The v2.1.7 Build 612 feature baseline still retrieves their chapter content from the HelloAO API and caches the responses; do not represent the API cache as the pinned offline packs. The app's use of third-party API content remains governed by the applicable resource-specific notices.

These materials are not automatically covered by the Daily Word 365 software licence. Each third-party resource keeps its own rights and licence terms.

## Build environment

- Node.js 24
- Java 21 (Temurin)
- Capacitor packages resolved from the committed npm lockfile (lockfile version 3)
- Gradle wrapper 9.8.2, with the official distribution SHA-256 and wrapper JAR SHA-256 verified by `scripts/verify-android-toolchain.mjs`
- Android Gradle Plugin 9.4.1
- Android SDK and platform tools

The Android workflow uses `npm ci --no-audit --no-fund`. A fresh PR #56 run has confirmed that this exact branch's lockfile installs successfully. The generated Android toolchain check and full APK build remain part of the same CI validation.

## Reproducing the Android build

The following is the corresponding CI sequence. Run it from the repository root using Node.js 24, Java 21 and an installed Android SDK:

```bash
npm ci --no-audit --no-fund

# Check out the pinned source inputs used by CI:
git clone https://github.com/biodunsoretire/bible-study-app.git pwa-source
git -C pwa-source checkout cc2d01246d9f640b8a56f582da81537fe8ef954c

git clone https://github.com/biodunsoretire/bible-study-app.git pwa-webster-source
git -C pwa-webster-source checkout 7d4d908571d6ca532dc3936dbf6ce9994ee11f31

git clone https://github.com/biodunsoretire/bible-study-app.git pwa-isbe-archive-source
git -C pwa-isbe-archive-source checkout d3defc46503a1f9100df1a6e0b892e4cd9cb2e86

git clone https://github.com/biodunsoretire/bible-study-app.git pwa-isbe-headings-source
git -C pwa-isbe-headings-source checkout 2aa6a46ebebaa14c194561340ae675fac3b835a4

node scripts/generate-bsb-paragraph-map.mjs ./pwa-source/offline-library
node scripts/verify-study-resource-sources.mjs ./pwa-webster-source ./pwa-isbe-archive-source ./pwa-isbe-headings-source
npm test

npm run build
node scripts/generate-npm-notices.mjs ./www
mkdir -p www/third-party-licenses
cp src/licenses/Apache-2.0.txt www/third-party-licenses/Apache-2.0.txt
node scripts/copy-audited-translation-packs.mjs ./pwa-source/offline-library ./www/offline-library/bible
node scripts/generate-resource-notices.mjs ./www/offline-library/bible ./www/offline-library

npx cap add android
node scripts/verify-android-toolchain.mjs
node scripts/install-native-tts.mjs
npx cap sync android
cd android
./gradlew assembleDebug --stacktrace
```

The workflow also verifies the generated resource manifest, GPL text, Android widget packaging, and signing of the resulting APK. For a clean checkout, run the toolchain verification only after `npx cap add android` has generated the Android project. The commands above are a reproducibility outline; the exact CI workflow remains the authoritative sequence and must be kept in sync with this document.

## Installing a modified build

A recipient can build and sign a modified APK using their own Android signing key. The ordinary debug build is signed with the local Android debug key and can be installed using Android platform tools:

```bash
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

If an official Daily Word 365 Hybrid installation is already present and Android rejects the modified APK because it has a different signing certificate, the recipient can either:

1. Back up any data they need, uninstall the official installation, and install the modified APK; or
2. Change the modified build's application ID, rebuild and install it as a separate app alongside the official package.

Changing the application ID creates a separate app identity. Uninstalling the official app can remove its local app data, so backup is important.

The official release signing key and CI signing secrets are not included in the source package. Whether these alternative signing and installation steps satisfy all applicable GPLv3 section 6 Installation Information obligations is a legal question reserved for counsel; this draft does not assume that the answer is automatically yes.

## GPLv3 section 6 review

Counsel and engineering review must determine whether the Android app/device scenario qualifies as a GPLv3 User Product, what Installation Information is required, and how source and installation information must accompany every distributed binary. This draft is not a conclusion that section 6 applies or that its requirements have been met.
