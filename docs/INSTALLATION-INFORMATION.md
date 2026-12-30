# Android source and installation information

**Status:** technical instructions for recipients; legal sufficiency under GPLv3 §6 remains for counsel to confirm.

## Corresponding source baseline

The public Android v2.1.6 Build 611 binary was built from source commit `4421c2763655385d20c3e4833ca171fa618bcfae`, tagged `v2.1.6`. This licensing proposal is based directly on that release tag, then adds the licensing and provenance safeguards. A future GPL-covered binary must identify its exact source commit/tag beside the download.

The corresponding source for a given build includes the application code, data loaders, native TTS service, Capacitor configuration, Android project files, Gradle wrapper/configuration, build scripts and other scripts required to generate, install and run the application. Third-party Bible texts, dictionaries, commentaries, fonts, libraries and other resources remain under their separate licences and notices.

## Build requirements

The CI-verified build environment uses:
- Node.js 24 and npm (the repository's committed `package-lock.json` is authoritative for exact npm dependency versions);
- JDK 21;
- Android SDK and the Android build tools required by the checked-in Gradle project;
- the Gradle wrapper included in the repository.

From the repository root, using the exact source tag or commit for the binary:

```sh
npm ci --no-audit --no-fund
npm test
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

The debug APK is produced at `android/app/build/outputs/apk/debug/app-debug.apk`. A release APK requires the release signing configuration used by the release workflow. Do not commit or publish private signing keys, passwords, API secrets or other credentials.

## Installing a modified build

Android verifies the signing certificate when updating an already-installed package. A build signed with a recipient's own key cannot normally update an official installation signed with the owner's private release key.

A recipient can install a modified build by either:
1. backing up any app data that can be exported, uninstalling the official Daily Word 365 package, then installing the recipient-built APK signed with their own key; or
2. changing the Android application ID to a unique value, rebuilding and installing the modified app as a separate application. This avoids replacing the official package but creates a separate app-data area.

For installation, transfer the APK to the Android device and open it with the package installer, or use Android Debug Bridge:

```sh
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

If Android rejects an update because the signing certificate differs, uninstall the official package first or use a different application ID. Uninstalling may erase the official app's local data; users should back up any data they need before doing so. Users may need to allow installation from the chosen file manager/browser.

## GPLv3 §6 review still required

These steps explain how to build and install a modified APK without disclosing the owner's private signing key. They are not a legal conclusion that this information is sufficient Installation Information for every device or distribution scenario. Counsel must determine whether the app/device combination is a GPLv3 User Product and whether additional information is required so recipients can install and execute modified versions without restrictions prohibited by §6.

No signing secret is to be published as part of this review.
