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
printf '\n## Android runtime dependency notice\n\nThe previously completed PR #54 Android dependency audit recorded 122 of 123 runtime Maven coordinates as Apache License 2.0; the remaining com.google.guava:listenablefuture:1.0 POM omitted a licence declaration but the upstream Guava project is Apache-2.0 licensed. The full Apache-2.0 text is included at third-party-licenses/Apache-2.0.txt. This carried-forward inventory is not a substitute for reviewing the exact current APK runtime graph.\n' >> www/THIRD-PARTY-NOTICES.md
test -s www/licenses/GPL-3.0.txt
cmp LICENSE www/licenses/GPL-3.0.txt
node scripts/copy-audited-translation-packs.mjs ./pwa-source/offline-library ./www/offline-library/bible
node scripts/generate-resource-notices.mjs ./www/offline-library/bible ./www/offline-library
node -e "const m=require('./www/offline-library/resource-manifest.json'); if(m.editions.length!==17 || !m.resources.length || !m.studyResources || m.studyResources.length!==5) throw Error('Resource manifest assertion failed'); const s=m.studyResources.find(x=>x.id==='STRONGS'); if(!s || !/^[a-f0-9]{64}$/.test(s.packaged?.sha256||'')) throw Error('Strong lexicon asset hash missing'); if(!m.studyResources.some(x=>x.id==='WEBSTER1828' && x.immutableSource?.fileCount===14)) throw Error('Webster source lock missing'); if(!m.studyResources.some(x=>x.id==='ISBE1915' && x.immutableSource?.articles?.gitBlobSha)) throw Error('ISBE source lock missing');"
npx cap add android
node scripts/verify-android-toolchain.mjs
node scripts/install-native-tts.mjs
grep -q "DailyWordWidgetProvider" android/app/src/main/AndroidManifest.xml
test -s android/app/src/main/res/xml/dw365_daily_widget_info.xml
test -s android/app/src/main/res/layout/dw365_daily_widget.xml
npx cap sync android
cd android
./gradlew assembleDebug --stacktrace
```

The sequence above now includes the workflow's material build, notice, resource-manifest, toolchain, native TTS, widget, and APK compilation steps. The CI workflow additionally signs the APK with repository secrets and uploads temporary artifacts; those secret values must never be copied into the source archive. For a clean checkout, run the toolchain verification only after `npx cap add android` has generated the Android project. The workflow remains authoritative: review `.github/workflows/android-debug.yml` at the exact source commit and reconcile any future workflow change with this document. The action references and Ubuntu runner are pinned as documented in the later **CI action pinning update** section; the hosted runner image itself remains a recorded, versioned environment rather than an immutable image.

## Installing a modified build

A recipient can build and sign a modified APK using their own Android signing key. The ordinary debug build is signed with the local Android debug key and can be installed using Android platform tools:

```bash
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

If an official Daily Word 365 Hybrid installation is already present and Android rejects the modified APK because it has a different signing certificate, the recipient can either:

1. Back up any data they need, uninstall the official installation, and install the modified APK; or
2. Change the modified build's application ID, rebuild and install it as a separate app alongside the official package.

Changing the application ID creates a separate app identity. Uninstalling the official app can remove its local app data, so backup is important.

The official release signing key and CI signing secrets are not included in the source package. Recipients use their own signing keys for modified builds; the original developer's private signing key is not required and must never be distributed.

## GPLv3 section 6 — project compliance assessment

**Distribution model assessed:** Daily Word 365 is offered as a free standalone APK download for installation by recipients on Android phones they already own. The app is not supplied as part of a sale, lease, or other transaction transferring possession and use of an Android phone to the recipient.

On that stated distribution model, the project’s compliance assessment is that GPLv3 §6's additional Installation Information requirement for a “User Product” is **not triggered**. Section 6 ties that additional requirement to conveying object code as part of a transaction in which possession and use of the User Product is transferred to the recipient. Merely offering an APK for installation on a recipient's existing device is not such a transfer transaction.

This is a reasoned project compliance assessment, not a formal legal opinion. If Daily Word 365 is later preinstalled on devices or distributed as part of a transaction transferring a phone or other User Product, reassess §6 before that distribution.

The project nevertheless provides the practical instructions above: recipients can build from the Corresponding Source, sign modified APKs with their own keys, and install them. A different signing certificate may require uninstalling the official app first (with possible loss of local app data), or changing the modified build's application ID to install it separately. The original private signing key is neither needed nor supplied.

The normal GPL obligations remain in force independently of §6: provide the applicable Corresponding Source and licence notices with the covered binary distribution, preserve third-party licence boundaries, and do not impose extra restrictions on recipients' GPL rights.


## Exact PR #56 CI evidence and independent rebuild status

The latest PR #56 source head `1fa56bbddffd0b55e09425794d5b0a24d8314880` passed Android workflow run #964 (push) and run #965 (pull request). Reader foundation run #689 also passed. The Android run completed `npm ci`, source-input verification, tests, web build, third-party notice generation, resource-manifest assertions, Android toolchain verification, native TTS and widget checks, APK compilation, persistent signing and temporary artifact uploads. The permanent GitHub Release step was skipped.

The exact signed APK from run #964 was independently downloaded. APK SHA-256: `ecf92f48cfbc3957ec905b67787c7f4b1f53ffef36837375cea351c4d9ab1d63` (33,600,451 bytes). Its temporary artifact ZIP SHA-256 is `c68ccb1c2bb908902139c18f78d22c8bc71bfbb6e13ae61e8bc7611c686163b7`. The corresponding source archive for the same commit was independently checksum-verified; its tar.gz SHA-256 is `e42216b00d6f642398f9f9966ff279f65ac326d0b1dfa22c3937176bd322e3d5`.

A separate clean build from the extracted source archive has not yet been completed. The available independent execution environment has Node.js 22.16.0 rather than the required Node.js 24, has no configured Android SDK, and has no outbound network/DNS access to obtain the required external source checkouts or packages. An attempted `npm ci` timed out. Therefore the successful CI build must not be described as an independently reproduced build from the extracted recipient archive.

The earlier mutable-action warning is superseded by the **CI action pinning update** below: the workflow now uses full action commit SHAs and `ubuntu-24.04`, and records the hosted-runner image and tool versions. The runner image remains hosted infrastructure and is not itself immutable.


## CI action pinning update

The Android workflow now pins its GitHub Actions dependencies to full commit SHAs rather than mutable major-version tags:

- `actions/checkout` v4.2.2 — `11bd71901bbe5b1630ceea73d27597364c9af683`
- `actions/setup-node` v4.4.0 — `49933ea5288caeca8642d1e84afbd3f7d6820020`
- `actions/setup-java` v4.7.1 — `c5195efecf7bdfc987ee8bae7a71cb8b11521c00`
- `android-actions/setup-android` v3.2.2 — `9fc6c4e9069bf8d3d10b2204b1fb8f6ef7065407`
- `actions/upload-artifact` v4.6.2 — `ea165f8d65b6e75b540449e92b4886f43607fa02`

The runner label is now `ubuntu-24.04` rather than `ubuntu-latest`. The workflow also records the actual hosted-runner image metadata, OS release, kernel, Node/npm, Java, Android SDK manager and ADB versions. This narrows mutable CI inputs but does not make the hosted runner image immutable; the recorded image version and tool outputs from the next successful run must be retained with the build evidence.


## Permanent public Corresponding Source offer — release procedure

For each approved public APK release, the same GitHub Release must contain all four files:

1. `Daily-Word-365-Hybrid.apk` — the signed APK.
2. `Daily-Word-365-Hybrid.apk.sha256` — SHA-256 checksum for that exact APK.
3. `Daily-Word-365-Corresponding-Source-[SOURCE COMMIT].tar.gz` — the commit-named Corresponding Source archive produced by the same workflow run and source commit as the APK.
4. `Daily-Word-365-Corresponding-Source-[SOURCE COMMIT].tar.gz.sha256` — SHA-256 checksum for that exact source archive. The original archive filename is preserved in the GitHub Release so the sidecar verifies directly after download.

The release workflow verifies both checksum sidecars before creating the release. It is gated so a permanent release can only be manually dispatched from the repository's `main` branch with an explicitly supplied version tag and the separate `confirm_publication` checkbox set to true. The checkbox defaults to false; without it, the release step fails closed. Do not dispatch it until the compliance review is approved, the release commit is authorised, and the matching public APK/source offer has been approved.

The archive README identifies the exact checked-out source commit and the four separately licensed external input commits. The source package must be reviewed with its licence/provenance notices; the DW365 GPL grant does not relicense third-party materials. The official private Android signing key and CI secrets are never included. Recipients build modified versions and sign with their own keys.

### Downloads-page placement

Whenever the APK is offered from the public Daily Word 365 downloads page, place the matching Corresponding Source archive link and its checksum link immediately beside the APK download. The link must identify the exact version and source commit and must be free to access without registration, payment, or a separate permission request. The GitHub Release page should also carry both binary and source assets together, with the APK checksum and source checksum.

Suggested public wording (replace the bracketed fields only after the release has actually been published):

> **Daily Word 365 Android [VERSION] — GPL-3.0-or-later**
>
> - [Download Android APK]
> - [Download matching Corresponding Source archive — commit `[SOURCE COMMIT]`]
> - [Verify source archive SHA-256]
> - [Verify APK SHA-256]
>
> The source archive and checksum are provided free of charge with this release. Original Daily Word 365 software is licensed under GPL-3.0-or-later. Third-party Bible translations, commentaries, dictionaries, libraries and other resources remain subject to their own licences; see the included third-party notices.

### Retention and continuity

Keep every version's source archive and checksum available for as long as the corresponding APK remains offered or distributed by the project. Never replace an older version's source archive with a newer snapshot. Preserve the exact source commit, APK hash, source archive hash, signing-certificate fingerprint, workflow run and release URL in the manifest. Maintain a second controlled backup of each published source archive and checksum; GitHub Actions workflow artifacts are temporary and are not the permanent offer.

The current tar.gz contains the complete tracked Daily Word 365 project tree but identifies the four separately licensed PWA input snapshots by immutable commit rather than embedding the full external repositories. Before each public release, verify that those exact commits remain publicly fetchable and that their own licences permit the intended build and access. Keep durable, separately licensed copies or mirrors of any required external input snapshots if their original locations cannot be relied upon; do not imply that the DW365 GPL grant covers them.

If an APK remains available from another location, provide a clear, adjacent source link from that same download location and keep the source offer equally accessible and free. Reassess the delivery arrangement with counsel before changing hosting or distribution methods.

**Publication gate:** this document and workflow change prepare the mechanism only. They do not publish a release, create a version tag, alter the public downloads page, or authorise distribution of a GPL-labelled APK. Obtain explicit approval for those actions separately.
