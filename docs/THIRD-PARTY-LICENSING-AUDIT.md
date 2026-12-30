# Third-party licensing audit — Hybrid

**Status: in progress; not a clearance certificate.**

This register supplements [translation provenance](TRANSLATION-PROVENANCE.md) and [resource notices](../src/offline-library/RESOURCE-NOTICES.md). Source records must be refreshed against the exact packaged files before each release.

## Repository and build findings

- The root `package.json` directly declares `@capacitor/android ^9.2.0`, `@capacitor/core ^9.2.0`, `@capacitor/local-notifications ^9.0.0`, `@capacitor/cli ^9.2.0` and `typescript ^5.9.3`.
- A committed npm `package-lock.json` (lockfile version 3; 96 package records including the root project) was generated on this licensing branch at commit `958ff68` after a clean `npm ci` verification. The Android build and dependency-audit workflows now use `npm ci`, not floating `npm install`. The lockfile pins the resolved npm graph; continue to review its upstream licence texts and regenerate it deliberately when dependencies are upgraded.
- The Android platform directory is intentionally generated in CI by `npx cap add android`; there are no committed Gradle build files or Gradle wrapper to inspect in the source tree. Its Android Gradle Plugin, Gradle wrapper, AndroidX/Capacitor Maven dependencies and their transitive closure must be collected from the generated project.
- The native TTS service uses Android framework APIs, Android `TextToSpeech`, `Notification`, `PowerManager`, and `org.json`. The Capacitor plugin imports `androidx.core.content.ContextCompat` and Capacitor plugin APIs. The actual resolved AndroidX and Capacitor artifacts still require the generated Gradle report.
- The Android build workflow uses GitHub Actions: `actions/checkout@v4`, `actions/setup-node@v4`, `actions/setup-java@v4`, `android-actions/setup-android@v3`, and `actions/upload-artifact@v4`. These are workflow dependencies, not APK runtime libraries; their own terms and pinned commit SHAs should be reviewed separately.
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

## Known content boundaries

- KJV: the packaged Hybrid resource manifest currently lists all 66 books as generated build resources in CI, while the checked-in source manifest identifies only five Pentateuch assets. Verify the generated manifest and the exact packaged text edition at each build. The standardized 1769 KJV text is treated as public domain; separately assess any editorial apparatus or markup.
- BSB: identified in the provenance register as dedicated to the public domain; verify exact edition and source files.
- NLT, AMP and MSG: publisher/API.Bible governed; API access is not a licence to bundle full texts or redistribute chapter caches beyond the applicable agreement.
- IBO, HAU, LXX, LXXEXT and BLI: retain their respective CC BY-SA or CC BY terms, required attribution, change notices and ShareAlike obligations.
- WEY, LSG, OST, HEB, GRK and LAT: use only the exact editions and territorial rights basis recorded in the provenance register; do not generalise clearance to other editions.
- **YOR has been removed from the app because of copyright restrictions.** It is not an included or cleared Hybrid translation and must not be represented as one in release notices or the generated resource inventory. **OYCB is retained** as a separate Biblica edition under CC BY-SA 4.0, with copyright © 2009, 2017 Biblica, Inc.; preserve Biblica attribution/trademark notices, identify the USFM-to-JSON conversion, comply with ShareAlike, and state that Biblica does not endorse Daily Word 365. The licensing branch restores OYCB to the Hybrid reader, pack importer and resource provenance register.
- **ISBE (1915) is not cleared.** The project owner's intended pre-Karr public-domain edition has not yet been tied to the actual compressed article/headword data by source archive, transcription provenance and checksum. This licensing branch disables ISBE access and download in the Hybrid module and About/Downloads UI. Do not restore it until the exact edition, digital source and territorial rights are verified.\n- Dictionaries, commentaries, Strong's/lexicon data, fonts, icons, audio, images and other assets require their own source and licence evidence. Scripture permission does not clear accompanying apparatus or media. The Hybrid branch now verifies HelloAO's current Public Domain Mark 1.0 metadata before displaying John Gill or Matthew Henry chapters, and withholds ISBE pending source clearance.

## Latest automated dependency inventory (30 December 2026)

The corrected dependency-audit workflow completed successfully on the licensing branch:
- Run: [52812256407](https://github.com/biodunsoretire/biodunsoretire-daily-word-365-hybrid/actions/runs/52812256407)
- Evidence artifact: `dw365-android-dependency-audit` (ID `18265897987`; SHA-256 `9edd87a2c98c0db5e676284bdc49a48031ac623d1c93032ffd4928c94e9c5315`; expires 29 January 2027).
- 95 installed npm package/version records were inventoried. All 95 declare a package licence identifier: 72 MIT, 9 ISC, 8 BlueOak-1.0.0, 3 Apache-2.0, 2 Unlicense and 1 0BSD. These are package metadata declarations, not an independent legal review of every upstream licence or use.
- 288 Maven coordinates were examined across generated Gradle reports. POMs were found for all 288; 254 declare a licence and 34 do not.
- The generated Android runtime graph contains 123 coordinates; 122 have a declared POM licence and one (`com.google.guava:listenablefuture:1.0`) does not. This item needs upstream source/licence verification.
- The generated Gradle build-tool graph contains 143 coordinates; 33 have no licence declared in their POM. These are currently identified in the build environment graph, not as Android runtime packages, but still need classification and upstream licence verification.
- The compile graph contains 72 coordinates, all with POM licence declarations.

**Interpretation:** collection automation works and the artifact is useful evidence, not dependency clearance. Manually verify the one runtime item and the 33 build-tool entries, distinguish distributed runtime code from build-only tools, preserve required notices, and pin the generated Android/Gradle toolchain. The npm graph is now locked; the earlier audit run predates that lockfile and must be refreshed against the locked installation.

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


## Locked npm graph refresh (30 December 2026)

The earlier Maven/Gradle audit artifact predates the committed npm lockfile and is not evidence for the current locked dependency graph. A fresh dependency-audit run is being triggered from this licensing branch with `npm ci` so that the npm inventory, generated Android dependency reports and Maven POM scan correspond to the committed `package-lock.json`. Replace the earlier inventory summary above with the new run's artifact results after inspection; do not treat the old counts as current clearance evidence.


## Locked dependency audit refresh — completed 30 December 2026

This section supersedes the earlier pre-lockfile dependency counts above.

- Workflow run: [52847349239](https://github.com/biodunsoretire/biodunsoretire-daily-word-365-hybrid/actions/runs/52847349239), successful on commit `a92e8d55619f7f3a72f5d40ccc480c4b19802bc4`.
- Evidence artifact: `dw365-android-dependency-audit`, ID `18280053389`, SHA-256 `4c79e01953db3a23c8d5e56b210b9f3012fbc3461ad1ad6797bfd0e6d4469fd8`.
- The workflow used the committed lockfile and `npm ci`; the audit artifact contains 95 npm package records. Every record declares a licence identifier: MIT (72), ISC (9), BlueOak-1.0.0 (8), Apache-2.0 (3), Unlicense (2), and 0BSD (1). This remains package metadata, not independent legal review of each package.
- 288 Maven coordinates were examined and all 288 POMs were retrieved. 254 declare licence metadata; 34 do not.
- The generated Android runtime graph contains 123 coordinates. 122 have a POM licence declaration. The sole missing-POM-licence runtime coordinate is `com.google.guava:listenablefuture:1.0`. Sonatype Central's artifact record identifies its licence as Apache License 2.0 (https://central.sonatype.com/artifact/com.google.guava/listenablefuture/1.0). Preserve the Apache 2.0 notice; verify the packaged JAR and its notice in the final APK.
- The compile graph contains 72 coordinates, all with POM licence declarations.
- The 33 coordinates with missing POM licence declarations occur only in the generated Gradle build-tool graph, not in the Android runtime or compile graphs. They remain build-environment provenance items to verify against their upstream project licences; they are not currently evidenced as APK runtime contents:

```
com.google.auto.value:auto-value-annotations:1.6.2
com.google.code.gson:gson:2.8.0
com.google.code.gson:gson:2.8.5
com.google.guava:failureaccess:1.0.2
com.google.guava:guava:18.0
com.google.guava:guava:27.0.1-jre
com.google.guava:guava:32.0.1-jre
com.google.guava:guava:33.3.1-jre
com.google.guava:guava:33.4.0-jre
com.google.guava:listenablefuture:9999.0-empty-to-avoid-conflict-with-guava
com.google.jimfs:jimfs:1.1
com.google.protobuf:protobuf-java:3.19.3
com.google.protobuf:protobuf-java:3.22.3
com.google.protobuf:protobuf-java:3.25.5
com.google.protobuf:protobuf-java-util:3.22.3
com.google.protobuf:protobuf-java-util:3.25.5
com.sun.istack:istack-commons-runtime:3.0.8
com.sun.xml.fastinfoset:FastInfoset:1.2.16
commons-codec:commons-codec:1.11
commons-codec:commons-codec:1.17.1
commons-io:commons-io:2.16.1
commons-logging:commons-logging:1.2
jakarta.activation:jakarta.activation-api:1.2.1
jakarta.xml.bind:jakarta.xml.bind-api:2.3.2
org.apache.commons:commons-compress:1.27.1
org.apache.commons:commons-lang3:3.16.0
org.apache.httpcomponents:httpclient:4.5.14
org.apache.httpcomponents:httpclient:4.5.6
org.apache.httpcomponents:httpcore:4.4.16
org.apache.httpcomponents:httpmime:4.5.6
org.glassfish.jaxb:jaxb-runtime:2.3.2
org.glassfish.jaxb:txw2:2.3.2
org.slf4j:slf4j-api:1.7.30
```

### Generated Android toolchain pin

The audit run recorded Node.js 24, Eclipse Temurin Java 21, Gradle 9.8.2 and Android Gradle Plugin 9.4.1. A fail-closed verifier was added at `scripts/verify-generated-android-toolchain.mjs`; both the Android debug-build workflow and dependency-audit workflow now run it immediately after generating the Android project. The verifier rejects a changed Node, Java, Gradle wrapper or AGP version rather than silently accepting an unreviewed toolchain update. The committed npm lockfile pins the Capacitor generator version.

**Remaining action:** inspect the final APK's packaged runtime libraries and notices, and review the 33 build-only upstream licences. A successful inventory workflow is not itself legal clearance.


## OYCB retention correction (30 December 2026)

The initial licensing branch had removed OYCB from the active catalogue, provenance register and Hybrid pack importer. This was not required by the selected software licence and would have undone the previously integrated OYCB resource. OYCB is now restored as a separate CC BY-SA 4.0 Bible resource. It is not covered by the DW365 GPL software licence. Its converted pack must retain Biblica's © 2009, 2017 copyright and attribution, ShareAlike conditions, change notice and non-endorsement statement. Restricted YOR remains excluded. The generated resource manifest is now expected to contain 18 edition records.


## Manual licence review of dependency metadata gaps

The 33 Maven coordinates without POM licence elements were cross-checked against their published artifact/project licence records. They are all in the generated Gradle build-tool graph, not the Android runtime or compile graph. Their licence mapping is:

- **Apache-2.0:** Google AutoValue annotations; Gson 2.8.0/2.8.5; Guava 18.0, 27.0.1-jre, 32.0.1-jre, 33.3.1-jre, 33.4.0-jre; Guava FailureAccess; Guava ListenableFuture empty placeholder 9999.0; Jimfs; Apache Commons Codec, IO, Logging, Compress and Lang; Apache HttpClient, HttpCore and HttpMime.
- **BSD-3-Clause:** Protocol Buffers `protobuf-java` and `protobuf-java-util` versions in the build graph.
- **Eclipse Distribution License 1.0 (SPDX BSD-3-Clause):** `istack-commons-runtime`, Jakarta Activation API, Jakarta XML Binding API, GlassFish JAXB runtime and `txw2`.
- **Dual Apache-2.0 / Eclipse Distribution License 1.0:** FastInfoset 1.2.16.
- **MIT:** SLF4J API 1.7.30.

The exact versions and coordinates are preserved in the preceding inventory. Evidence includes the artifact-specific records for [AutoValue annotations](https://mvnrepository.com/artifact/com.google.auto.value/auto-value-annotations/1.6.2), [Gson](https://mvnrepository.com/artifact/com.google.code.gson/gson/2.8.0), [Guava](https://central.sonatype.com/artifact/com.google.guava/guava/33.4.0-jre), [Jimfs](https://mvnrepository.com/artifact/com.google.jimfs/jimfs/1.1), [Protocol Buffers](https://central.sonatype.com/artifact/com.google.protobuf/protobuf-java/3.19.3), [istack](https://central.sonatype.com/artifact/com.sun.istack/istack-commons-runtime/3.0.8), [FastInfoset](https://mvnrepository.com/artifact/com.sun.xml.fastinfoset/FastInfoset/1.2.16), [Jakarta Activation](https://central.sonatype.com/artifact/jakarta.activation/jakarta.activation-api/1.2.1), [Jakarta XML Binding](https://central.sonatype.com/artifact/jakarta.xml.bind/jakarta.xml.bind-api/2.3.2), [JAXB runtime](https://central.sonatype.com/artifact/org.glassfish.jaxb/jaxb-runtime/2.3.2), [Apache HttpComponents](https://maven.apache.org/components/plugins-archives/maven-changes-plugin-LATEST/dependencies.html), and [SLF4J](https://mvnrepository.com/artifact/org.slf4j/slf4j-api/1.7.30). No copyleft licence was identified among these 33 build-only coordinates. They are not part of the shipped APK runtime graph.

The single runtime coordinate with no POM licence declaration, `com.google.guava:listenablefuture:1.0`, is identified as Apache-2.0 by [Maven Central](https://central.sonatype.com/artifact/com.google.guava/listenablefuture/1.0) and the artifact's licence record. The APK inspection confirms the ListenableFuture class is present in DEX. Its notice is therefore included in the new in-app third-party software notice.

## Locked npm production dependency review

The locked npm audit found 95 package records, each with a declared licence identifier. The root production dependency closure is only:
- `@capacitor/android` 9.2.1 — MIT (Drifty Co.)
- `@capacitor/core` 9.2.1 — MIT (Drifty Co.)
- `@capacitor/local-notifications` 9.0.1 — MIT (Ionic)
- `tslib` 2.9.1 — 0BSD (Microsoft)

These notices are now included in `src/THIRD-PARTY-NOTICES.md`, copied into the app's public web assets and linked from the About screen. The build script fails if the notice file is missing or does not identify these runtime packages and the Apache-2.0 ListenableFuture dependency.

The eight Blue Oak Model License 1.0.0 packages (`@isaacs/nonrecursive-glob-match`, `glob`, `graceful-fs`, `minimatch`, `package-json-from-dist`, `path-scurry`, `rimraf`, and `tar`) are all transitive dependencies of the development-only `@capacitor/cli`. They are not in the production dependency closure or APK. The Blue Oak licence requires a copy of its text or a link when those packages are distributed; its text and requirement are recorded at https://blueoakcouncil.org/license/1.0.0. The other npm package records are MIT (72), ISC (9), Apache-2.0 (3), Unlicense (2) and 0BSD (1). This remains package metadata for the complete install tree, not a claim that all 95 packages are bundled.

## APK inspection — licensing branch debug build

Debug build run [52848450148](https://github.com/biodunsoretire/biodunsoretire-daily-word-365-hybrid/actions/runs/52848450148) succeeded at commit `da2a8db3e2f77bf10197ca0fd7c02a982a40a16a`. The signed APK was downloaded and inspected:
- APK size: 35,569,647 bytes.
- OYCB Bible assets and generated resource notices are present; no YOR assets are present.
- The packaged resource manifest and PWA resource manifest are present.
- The ListenableFuture class is present in DEX.
- Apache-2.0 licence text is present for AndroidX annotation, collection and lifecycle-common under their `META-INF/androidx/.../LICENSE.txt` paths.
- The initial APK did not yet contain a consolidated `THIRD-PARTY-NOTICES.md`; the notice file and About link have since been added. A new debug build is required to verify that final notice is present in the next APK.

This is a successful debug build and static APK inspection only. It is not a public release, legal clearance or device acceptance test.


### API.Bible compliance conditions requiring written confirmation

The current API.Bible Terms and Conditions were updated 15 December 2026. They impose several conditions beyond the non-commercial/no-ads rule:
- Section 4 prohibits altering or modifying the structure/content of API content and prohibits sublicensing/distribution without written approval.
- Third-party IP content may require a direct end-user licence with the relevant IP Holder; API access alone is not a blanket licence for each translation.
- Section 7 requires translation-specific copyright and source citations in context and a linked copyright page.
- Section 9.10's express ephemeral in-app TTS permission lists Good News Translation and CEV from American Bible Society, plus NLT and The Message from Tyndale. AMP is not listed. NLT/MSG TTS is limited to one chapter at a time, no recording/storage of the resulting audio, and no download/distribution outside the app.
- Section 11 requires offline-cached API content to be checked and updated at least every 30 days and to be no more than 30 days out of date.
- Section 12 requires security/DRM measures that restrict copying/distribution, printing beyond 100 verses, territory and device use. The DW365 verse-copy feature and lack of dedicated API-content DRM require written clarification or remediation.
- FUMS is required for web and hybrid WebView apps; the JavaScript tracker must receive a view event each time content is displayed, including from cache.

The Hybrid WebView now loads and initializes the FUMS queue and persists/reports the token for fresh and cached chapter views; its cache uses 14-day freshness / 30-day maximum age. The PWA implementation also loads FUMS and reports cached and fresh views. Both code paths still parse API content into the app's verse structure and provide user copy controls. Obtain written API.Bible/IP Holder confirmation that this transformation, cache, copy behavior, territory and any audio workflow are permitted under the current application agreement before merging. The app's no-ad/no-subscription/no-paid-feature model matches the published non-commercial agreement, but that alone does not clear the content.


## Final APK notice and API.Bible FUMS inspection — 30 December 2026

A later signed debug build completed successfully: [workflow run 52849669946](https://github.com/biodunsoretire/biodunsoretire-daily-word-365-hybrid/actions/runs/52849669946), commit `2cf5ac15901e78f17424ccc72c40366208114b1a`.

The APK was downloaded and inspected:
- APK size: 35,573,825 bytes; SHA-256: `6a3d3d9a5fe5e921401146e68fd9521ee53edd0fcf95b4d4f14e962ecd082253`.
- `assets/public/THIRD-PARTY-NOTICES.md` is present and includes the production Capacitor MIT notices, `tslib` 0BSD, Guava ListenableFuture Apache-2.0 notice and AndroidX Apache-2.0 licence paths.
- `assets/public/offline-library/RESOURCE-NOTICES.md` and `resource-manifest.json` are present; OYCB attribution/ShareAlike text is present; no YOR asset paths were found.
- The FUMS v3 script and queue initialization are present in the packaged `index.html`. The packaged `translation-service.mjs` stores the API.Bible FUMS token in IndexedDB and calls `trackView` for fresh, cached and offline-cached chapter views.
- The Hybrid API.Bible cache freshness is 14 days and its maximum cache age is 30 days.
- AndroidX annotation, collection and lifecycle-common Apache-2.0 licence files are included in APK `META-INF`.

This verifies packaging and static contents only. The API.Bible copy/DRM/formatting conditions and direct translation licences remain unresolved legal gates; no device acceptance test or release publication was performed.
