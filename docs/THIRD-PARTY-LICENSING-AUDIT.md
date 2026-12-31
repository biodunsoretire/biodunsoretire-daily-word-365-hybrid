# Third-party licensing audit — Hybrid

**Status: in progress; not a clearance certificate.**

This register supplements [translation provenance](TRANSLATION-PROVENANCE.md) and [resource notices](../src/offline-library/RESOURCE-NOTICES.md). Source records must be refreshed against the exact packaged files before each release.

## Repository and build findings

- The root `package.json` directly declares `@capacitor/android ^9.2.0`, `@capacitor/core ^9.2.0`, `@capacitor/local-notifications ^9.0.0`, `@capacitor/cli ^9.2.0` and `typescript ^5.9.3`.
- A committed npm `package-lock.json` (lockfile version 3; 97 package records including the root project) was generated for the exact v2.1.6 package manifest at commit `cd55323cdb1a4e0085791bd81908c4d3785bee39`. The lockfile workflow completed successfully and the Android build and dependency-audit workflows use `npm ci`, not floating `npm install`.
- The Android platform directory is intentionally generated in CI by `npx cap add android`; there are no committed Gradle build files or Gradle wrapper to inspect in the source tree. Its Android Gradle Plugin, Gradle wrapper, AndroidX/Capacitor Maven dependencies and their transitive closure must be collected from the generated project.
- The native TTS service uses Android framework APIs, Android `TextToSpeech`, `Notification`, `PowerManager`, and `org.json`. The Capacitor plugin imports `androidx.core.content.ContextCompat` and Capacitor plugin APIs. The actual resolved AndroidX and Capacitor artifacts still require the generated Gradle report.
- The Android build workflow uses GitHub Actions pinned to immutable commits. The exact revisions and MIT licences are recorded in [WORKFLOW-DEPENDENCIES.md](WORKFLOW-DEPENDENCIES.md). These are workflow dependencies, not APK runtime libraries.
- The native TTS source is copied into the generated Android project by `scripts/install-native-tts.mjs`; this script does not itself download or bundle a third-party TTS engine. Speech is delegated to the Android system's installed TTS engine.
- The Android workflow also checks out the PWA repository as a build-time source for paragraph metadata and audited translation packs. That source content retains its own licence and attribution; it is not converted into GPL-covered software by copying it into the APK.
- The current build creates a signed APK using private GitHub Actions signing secrets. Do not publish signing keys, passwords, aliases or other secrets in source archives or compliance materials.

## Workflow action provenance

The GitHub Actions used by the build and audit workflows are pinned to immutable commit SHAs on this branch. Their upstream MIT licences and exact revisions are recorded in [WORKFLOW-DEPENDENCIES.md](WORKFLOW-DEPENDENCIES.md). These are CI/build dependencies, not libraries bundled into the APK.

## Dependency audit action

A dedicated workflow, `.github/workflows/dependency-audit.yml`, now resolves the same npm and generated Android project used by the build, records:
1. the complete installed npm package tree and package-declared licence metadata;
2. Gradle `debugCompileClasspath` and `debugRuntimeClasspath` dependency reports;
3. Gradle buildscript/plugin dependencies.

Its report artifact is evidence for the exact CI run only. The committed npm lockfile now pins the npm graph, but the generated Gradle/Android toolchain is still not pinned to a fully reproducible baseline. Any package with missing, ambiguous, custom, dual or incompatible licence metadata must be manually checked against its upstream licence text and actual use.

## In-app software notice generation

The Android build now includes:
- the full Apache License 2.0 text for the Apache-licensed Android runtime graph;
- `src/THIRD-PARTY-NOTICES.md`, copied into the web assets;
- `scripts/generate-npm-notices.mjs`, which inventories installed lockfile-resolved npm packages and copies available package licence/NOTICE files into `www/third-party-licenses/`;
- an About-screen link to the generated notice register.

The npm notice generator is included in the Android CI build. The first successful v2.1.6-baseline artifact (run [52849574869](https://github.com/biodunsoretire/biodunsoretire-daily-word-365-hybrid/actions/runs/52849574869), artifact ID 18281474158) was inspected. Its generated register contains 95 package-version records. Three records had declared licence metadata but no standalone licence file in the published package: `bplist-parser@0.3.1`, `bplist-parser@0.3.2` (MIT; copyright © 2012 Near Infinity Corporation), and `stream-buffers@2.2.0` (Unlicense). The notice generator now embeds the corresponding MIT and Unlicense texts as explicit fallback files and fails the build if any future package has neither a standalone nor a supplied licence text. This fix is committed after the inspected artifact and must be verified in the next Android build before the notice register is treated as complete.

## Known content boundaries

- KJV: the packaged Hybrid resource manifest currently lists all 66 books as generated build resources in CI, while the checked-in source manifest identifies only five Pentateuch assets. Verify the generated manifest and the exact packaged text edition at each build. The standardized 1769 KJV text is treated as public domain; separately assess any editorial apparatus or markup.
- BSB: identified in the provenance register as dedicated to the public domain; verify exact edition and source files.
- NLT, AMP and MSG: publisher/API.Bible governed; API access is not a licence to bundle full texts or redistribute chapter caches beyond the applicable agreement.
- IBO, HAU, LXX, LXXEXT and BLI: retain their respective CC BY-SA or CC BY terms, required attribution, change notices and ShareAlike obligations.
- WEY, LSG, OST, HEB, GRK and LAT: use only the exact editions and territorial rights basis recorded in the provenance register; do not generalise clearance to other editions.
- **YOR has been removed from the app because of copyright restrictions.** It is not an included or cleared Hybrid translation and must not be represented as one in release notices or the generated resource inventory. OYCB is a distinct edition and must not be confused with YOR.
- **ISBE (1915) is not cleared.** The project owner's intended pre-Karr public-domain edition has not yet been tied to the actual compressed article/headword data by source archive, transcription provenance and checksum. This licensing branch disables ISBE access and download in the Hybrid module and About/Downloads UI. Do not restore it until the exact edition, digital source and territorial rights are verified.
- Dictionaries, commentaries, Strong's/lexicon data, fonts, icons, audio, images and other assets require their own source and licence evidence. Scripture permission does not clear accompanying apparatus or media. The commentary integration branch packages only the pinned PWA source revision and checks the source lock's recorded Public Domain Mark 1.0 evidence, exact selected pack tree hashes, gzip/JSON integrity and book inventories at build time; it does not fetch live HelloAO catalogue metadata at runtime. The exact upstream catalogue evidence and territorial status remain subject to legal review. ISBE remains withheld pending source clearance.

## Latest automated dependency inventory (30 December 2026)

The corrected dependency-audit workflow completed successfully on the licensing branch:
- Run: [52812256407](https://github.com/biodunsoretire/biodunsoretire-daily-word-365-hybrid/actions/runs/52812256407)
- Evidence artifact: `dw365-android-dependency-audit` (ID `18265897987`; SHA-256 `9edd87a2c98c0db5e676284bdc49a48031ac623d1c93032ffd4928c94e9c5315`; expires 29 January 2027).
- 95 installed npm package/version records were inventoried. All 95 declare a package licence identifier: 72 MIT, 9 ISC, 8 BlueOak-1.0.0, 3 Apache-2.0, 2 Unlicense and 1 0BSD. These are package metadata declarations, not an independent legal review of every upstream licence or use.
- 288 Maven coordinates were examined across generated Gradle reports. POMs were found for all 288; 254 declare a licence and 34 do not.
- The generated Android runtime graph contains 123 coordinates. POM metadata declares Apache License 2.0 for 122; the remaining `com.google.guava:listenablefuture:1.0` has no licence declaration in its POM, but the upstream Google Guava project is Apache-2.0 licensed. The full Apache 2.0 text is included in `src/licenses/Apache-2.0.txt` and copied into the APK web assets.
- The generated Gradle build-tool graph contains 143 coordinates; 33 have no licence declared in their POM. These are currently identified in the build environment graph, not as Android runtime packages, but still need classification and upstream licence verification.
- The compile graph contains 72 coordinates, all with POM licence declarations.

**Interpretation:** the npm graph is now locked and its package licence files are collected into the APK's generated `THIRD-PARTY-NOTICES.md`. The runtime Maven graph is Apache-2.0 covered and the Apache text is included. The 33 POM entries without licence declarations are confined to the Gradle build-tool graph, not the APK runtime closure; classify and verify those build-only tools before treating the build environment audit as complete. The Gradle/Android toolchain still needs a reproducible version baseline.

### Upstream licence classification of the 33 build-tool coordinates

The dependency-audit artifact for run 52850258400 confirms all 33 POM entries without embedded licence declarations belong to the Gradle build-tool graph. The sole additional POM omission is the Android runtime coordinate `com.google.guava:listenablefuture:1.0`. The exact missing-POM coordinates and preliminary upstream project-level classifications are:

- **Apache-2.0:** `com.google.auto.value:auto-value-annotations:1.6.2`; `com.google.code.gson:gson:2.8.0`, `2.8.5`; `com.google.guava:failureaccess:1.0.2`, `guava:18.0`, `guava:27.0.1-jre`, `guava:32.0.1-jre`, `guava:33.3.1-jre`, `guava:33.4.0-jre`, `listenablefuture:9999.0-empty-to-avoid-conflict-with-guava`; `com.google.jimfs:jimfs:1.1`; `com.sun.xml.fastinfoset:FastInfoset:1.2.16`; `commons-codec:commons-codec:1.11`, `1.17.1`; `commons-io:commons-io:2.16.1`; `commons-logging:commons-logging:1.2`; `org.apache.commons:commons-compress:1.27.1`, `commons-lang3:3.16.0`; and Apache HttpComponents `httpclient:4.5.14`, `httpclient:4.5.6`, `httpcore:4.4.16`, `httpmime:4.5.6`.
- **BSD-3-Clause:** `com.google.protobuf:protobuf-java:3.19.3`, `3.22.3`, `3.25.5`; and `protobuf-java-util:3.22.3`, `3.25.5`.
- **Eclipse Distribution License 1.0:** `com.sun.istack:istack-commons-runtime:3.0.8`; `jakarta.activation:jakarta.activation-api:1.2.1`; and `jakarta.xml.bind:jakarta.xml.bind-api:2.3.2`.
- **CDDL 1.1 / GPL-2.0 with Classpath Exception:** `org.glassfish.jaxb:jaxb-runtime:2.3.2` and `org.glassfish.jaxb:txw2:2.3.2`.
- **MIT:** `org.slf4j:slf4j-api:1.7.30`.

The runtime omission `com.google.guava:listenablefuture:1.0` is an Apache-2.0 Guava project artifact and is separately included in the generated runtime notice set. The build-tool coordinates are not bundled in the APK; nevertheless, retain this inventory and verify the exact upstream licence files for each selected version before treating the source-build toolchain as fully audited. These are upstream project-level classifications, not a legal compatibility opinion or a substitute for exact version licence-text retention.

Upstream references: [Google R8 third-party library licence register](https://r8.googlesource.com/r8.git/+/0f1f4f79a2045f0c5b5dcb92c7c9b23f62c3a746/LIBRARY-LICENSE); [Apache Maven dependency catalogue for HttpComponents and Commons libraries](https://maven.apache.org/plugins/maven-javadoc-plugin/dependencies.html); [Apache Commons dependency catalogue](https://maven.apache.org/components/plugins/maven-changes-plugin/dependencies.html).

## Authorship review

The commit-history review is recorded in [AUTHORSHIP-REVIEW.md](AUTHORSHIP-REVIEW.md). Git history identifies the repository account authors but does not prove sole authorship, assignments or rights in copied material. Owner confirmation and any necessary contributor grants remain required.

## Required release evidence

For every distributed resource, record: exact title/edition, author/publisher, source URL and pinned revision, copyright notice, licence identifier and version, territory/term basis where relevant, permitted use, modifications, attribution text, packaged path, checksum and approval status.

Do not mark this audit complete until:
1. Every distributed file is mapped to original DW365 authorship or a specific third-party licence.
2. All permissions cover the actual distribution and transformation method.
3. API caches and restricted resources comply with their publisher agreements.
4. Every required notice is included in the Android distribution.
5. The npm and generated Gradle reports have been reviewed, and dependency versions are pinned.
6. A Nigerian IP lawyer has reviewed uncertain rights and the final arrangement.

## First generated dependency report (CI run 52713761033)

The generated audit workflow completed successfully on 2026-12-30. Its artifact is `dw365-android-dependency-audit` (GitHub Actions artifact ID `18225871290`; run [52713761033](https://github.com/biodunsoretire/biodunsoretire-daily-word-365-hybrid/actions/runs/52713761033)).

### npm graph

- 95 installed package name/version entries were recorded.
- Every entry had a package-declared licence field. Reported identifiers: MIT (72), ISC (9), BlueOak-1.0.0 (8), Apache-2.0 (3), Unlicense (2), 0BSD (1).
- Resolved direct packages in this run: `@capacitor/android 9.2.1`, `@capacitor/cli 9.2.1`, `@capacitor/core 9.2.1`, `@capacitor/local-notifications 9.0.1`, `typescript 5.9.3`.
- These are package metadata declarations, not yet independently verified licence texts. Blue Oak entries and any packages with non-SPDX/ambiguous expressions need manual review.
- At the time of this initial audit snapshot no lockfile existed; the later licensing-branch commit added `package-lock.json` and verified it with `npm ci`.

### Generated Android/Gradle graph

- `debugRuntimeClasspath` report contains 123 distinct group:artifact:version coordinates across the dependency tree, including AndroidX, Kotlin standard library/coroutines and their transitive dependencies.
- `debugCompileClasspath` report contains 72 distinct coordinates.
- Root Gradle build environment contains 143 distinct coordinates, including Android Gradle Plugin 9.4.1, Kotlin Gradle Plugin 2.2.10 and Android build tooling. These are predominantly build-time dependencies and must be distinguished from libraries packaged in the APK.
- The generated app build environment report is empty because build plugins are resolved from the root build environment in this generated Capacitor project.
- The dependency reports list coordinates and versions, not authoritative licence texts. A coordinate count is not a licence clearance. Each selected runtime artifact and relevant build plugin still needs its upstream POM/licence text reviewed; Maven metadata may be incomplete or ambiguous.

### Next technical steps

1. Capture selected/resolved artifacts and their POM licence declarations (not every evicted version printed in dependency paths).
2. Independently review each licence and required notice; flag missing, ambiguous, custom, dual and copyleft licences.
3. Review the committed npm lockfile and pin the generated Android/Gradle toolchain to reproducible versions.
4. Re-run the audit after pinning and compare the generated graph with the APK's actual packaged libraries.

The successful workflow proves that the inventory collection works. It does **not** prove that every dependency is cleared for redistribution or that the Android dependency audit is complete.
