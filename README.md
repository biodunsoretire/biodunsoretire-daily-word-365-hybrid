# Daily Word 365

The hybrid-native Android application for Daily Word 365. The Progressive Web App remains a separate edition with its own delivery and update path.

## App identity

- Display name: Daily Word 365
- Android application ID: `io.github.biodunsoretire.dailyword365hybrid`
- Repository: `biodunsoretire/biodunsoretire-daily-word-365-hybrid`
- Protected public baseline: Android v2.1.7, Build 612, workflow run #897.

The Android application retains its own package identity, signing configuration and update path. The Daily Word 365 PWA remains separately available; no forced migration is required.

## Application scope

The app includes the Bible Reader, daily Reading Plan, Deep Study, weekly Memory Verse, Ministry Study Tools and offline resources. The hybrid Android edition also provides native background Bible audio, persistent playback notification, the expandable floating audio controls and the home-screen widget.

The protected Build #897 APK includes the complete pinned Matthew Henry and John Gill offline commentary packs, each with all 66 books and 1,189 chapters. The runtime loads the bundled chapter first and uses the documented online fallback only when a bundled chapter is absent.

## Technical safeguards

- Treat TWA Run #91 as the behavioural reference for background Bible audio.
- Preserve the native background TTS service, audio queue/refill logic, persistent notification and playback lifecycle.
- Keep the expandable floating Audio Control Centre as the central playback interface; do not add duplicate in-section Pause/Resume/Stop bars.
- Preserve the Audio Control Centre Reset function and its reset of TTS engine, language, pitch and speed.
- Preserve the established Bible Reader, Reading Plan, Deep Study, selector lifecycle, commentary paragraph-range and offline-resource regression protections.
- Keep protected PR #35 (startup screen) and PR #65 (background audio queue) open and untouched until the user declares “UI optimisation is a wrap”.
- Keep the PWA and TWA repositories separate from this hybrid project unless separately authorised.

## Software licence and third-party boundaries

Original Daily Word 365 software authored by Abiodun Soretire is intended to be licensed under the GNU General Public License version 3 or (at your option) any later version (GPL-3.0-or-later). The complete GPL version 3 text is in [LICENSE](LICENSE); the intended “or later” grant and scope are recorded in [docs/LICENSING.md](docs/LICENSING.md).

Copyright in original project material remains with Abiodun Soretire, subject to actual contributor rights and excluding third-party material. See [COPYRIGHT.md](COPYRIGHT.md), [TRADEMARKS.md](TRADEMARKS.md) and [docs/AUTHORSHIP-REVIEW.md](docs/AUTHORSHIP-REVIEW.md).

Bible translations, commentaries, dictionaries, lexicons, fonts, images, audio, datasets, APIs, frameworks, libraries and other third-party materials retain their own rights and licence terms. The project's completed third-party resource clearance and provenance work is carried forward in [docs/THIRD-PARTY-LICENSING-AUDIT.md](docs/THIRD-PARTY-LICENSING-AUDIT.md) and the source-specific records. It must not be restarted without a specific evidence-based change to a resource, edition, licence, distribution method or newly discovered fact.

The project-level Nigerian-law and GPLv3 assessment is documented in [docs/GPLV3-ANDROID-COMPLIANCE.md](docs/GPLV3-ANDROID-COMPLIANCE.md). This is the project's reasoned assessment, not a formal legal opinion from a Nigerian-licensed practitioner.

## Build and source delivery

Use Node.js 24 and Java 21. The committed npm lockfile is used with `npm ci --no-audit --no-fund`.

Typical web build and tests:

```sh
npm ci --no-audit --no-fund
npm test
npm run build
```

The Android build, immutable external inputs, toolchain checks, resource notices, APK asset correspondence and recipient Corresponding Source archive are defined in `.github/workflows/android-debug.yml`. See [docs/INSTALLATION-INFORMATION.md](docs/INSTALLATION-INFORMATION.md) and [docs/CORRESPONDING-SOURCE-MANIFEST.md](docs/CORRESPONDING-SOURCE-MANIFEST.md).

No successful CI build by itself authorises a merge, release tag, public APK publication or downloads-page change. Public release actions require separate explicit approval.
