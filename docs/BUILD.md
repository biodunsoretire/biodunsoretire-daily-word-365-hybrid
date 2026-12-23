# Hybrid build baseline

## Requirements

- Node.js 24 or later (Capacitor 9 requirement)
- npm
- Android Studio and Android SDK for local Android builds

## Prepare the web assets

```sh
npm install
npm run build
```

The build script copies the tracked app shell from `src/` into Capacitor's `www/` web directory.

## Generate and synchronise Android

```sh
npx cap add android
npx cap sync android
```

If the Android platform has already been generated, run only `npx cap sync android`.

## Build a debug APK

```sh
cd android
./gradlew assembleDebug
```

The debug APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`.

This project has a distinct application ID: `io.github.biodunsoretire.dailyword365hybrid`. Do not copy the existing TWA signing keys, package identity, Digital Asset Links configuration or release workflow.
