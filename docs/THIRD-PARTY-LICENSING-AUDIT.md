# Third-party licensing audit — Hybrid

**Status: in progress; not a clearance certificate.**

This register supplements [translation provenance](TRANSLATION-PROVENANCE.md) and [resource notices](../src/offline-library/RESOURCE-NOTICES.md). Source records must be refreshed against the exact packaged files before each release.

## Repository and build findings

- The root `package.json` directly declares `@capacitor/android ^9.2.0`, `@capacitor/core ^9.2.0`, `@capacitor/local-notifications ^9.0.0`, `@capacitor/cli ^9.2.0` and `typescript ^5.9.3`.
- **No package-lock.json or npm-shrinkwrap.json is committed.** Therefore exact npm versions and the transitive npm dependency closure are not pinned in source control. The current build uses `npm install`, which resolves semver ranges at build time.
- The Android platform directory is intentionally generated in CI by `npx cap add android`; there are no committed Gradle build files or Gradle wrapper to inspect in the source tree. Its Android Gradle Plugin, Gradle wrapper, AndroidX/Capacitor Maven dependencies and their transitive closure must be collected from the generated project.
- The native TTS service uses Android framework APIs, Android `TextToSpeech`, `Notification`, `PowerManager`, and `org.json`. The Capacitor plugin imports `androidx.core.content.ContextCompat` and Capacitor plugin APIs. The actual resolved AndroidX and Capacitor artifacts still require the generated Gradle report.
- The Android build workflow uses GitHub Actions: `actions/checkout@v4`, `actions/setup-node@v4`, `actions/setup-java@v4`, `android-actions/setup-android@v3`, and `actions/upload-artifact@v4`. These are workflow dependencies, not APK runtime libraries; their own terms and pinned commit SHAs should be reviewed separately.
- The native TTS source is copied into the generated Android project by `scripts/install-native-tts.mjs`; this script does not itself download or bundle a third-party TTS engine. Speech is delegated to the Android system's installed TTS engine.
- The Android workflow also checks out the PWA repository as a build-time source for paragraph metadata and audited translation packs. That source content retains its own licence and attribution; it is not converted into GPL-covered software by copying it into the APK.
- The current build creates a signed APK using private GitHub Actions signing secrets. Do not publish signing keys, passwords, aliases or other secrets in source archives or compliance materials.

## Dependency audit action

A dedicated workflow, `.github/workflows/dependency-audit.yml`, now resolves the same npm and generated Android project used by the build, records:
1. the complete installed npm package tree and package-declared licence metadata;
2. Gradle `debugCompileClasspath` and `debugRuntimeClasspath` dependency reports;
3. Gradle buildscript/plugin dependencies.

Its report artifact is evidence for the exact CI run only. It does not pin future builds. A committed npm lockfile and a repeatable Gradle/Android toolchain baseline remain required before the dependency audit can be considered reproducible. Any package with missing, ambiguous, custom, dual or incompatible licence metadata must be manually checked against its upstream licence text and actual use.

## Known content boundaries

- KJV: the packaged Hybrid resource manifest currently lists all 66 books as generated build resources in CI, while the checked-in source manifest identifies only five Pentateuch assets. Verify the generated manifest and the exact packaged text edition at each build. The standardized 1769 KJV text is treated as public domain; separately assess any editorial apparatus or markup.
- BSB: identified in the provenance register as dedicated to the public domain; verify exact edition and source files.
- NLT, AMP and MSG: publisher/API.Bible governed; API access is not a licence to bundle full texts or redistribute chapter caches beyond the applicable agreement.
- IBO, HAU, LXX, LXXEXT and BLI: retain their respective CC BY-SA or CC BY terms, required attribution, change notices and ShareAlike obligations.
- WEY, LSG, OST, HEB, GRK and LAT: use only the exact editions and territorial rights basis recorded in the provenance register; do not generalise clearance to other editions.
- **YOR has been removed from the app because of copyright restrictions.** It is not an included or cleared Hybrid translation and must not be represented as one in release notices or the generated resource inventory. OYCB is a distinct edition and must not be confused with YOR.
- ISBE resources are identified by the project owner as the **public-domain edition preceding Karr's revised work**. The resource inventory must name this pre-Karr edition and must not attribute the app's text to Karr's revision; confirm the packaged transcription/headings match that edition.\n- Dictionaries, commentaries, Strong's/lexicon data, fonts, icons, audio, images and other assets require their own source and licence evidence. Scripture permission does not clear accompanying apparatus or media.

## Required release evidence

For every distributed resource, record: exact title/edition, author/publisher, source URL and pinned revision, copyright notice, licence identifier and version, territory/term basis where relevant, permitted use, modifications, attribution text, packaged path, checksum and approval status.

Do not mark this audit complete until:
1. Every distributed file is mapped to original DW365 authorship or a specific third-party licence.
2. All permissions cover the actual distribution and transformation method.
3. API caches and restricted resources comply with their publisher agreements.
4. Every required notice is included in the Android distribution.
5. The npm and generated Gradle reports have been reviewed, and dependency versions are pinned.
6. A Nigerian IP lawyer has reviewed uncertain rights and the final arrangement.
