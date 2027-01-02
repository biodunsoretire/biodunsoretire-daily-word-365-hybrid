# Corresponding Source manifest — v2.1.7 compliance review

**Status:** engineering inventory draft for the v2.1.7 Build 612 baseline. This is not yet a final legal determination or a verified binary-to-source correspondence statement.

## Project source tree

The source package must retain the complete repository revision and, at minimum, the following project-controlled inputs:

- `src/` — application JavaScript/modules, HTML, CSS, bundled lexicon and resource source locks.
- `scripts/` — build, validation, resource import, source verification, notice generation and native-service integration scripts.
- `native-tts/` — native TTS service source, if present in the exact release revision.
- `capacitor.config.ts` — Capacitor application and plugin configuration.
- `package.json` and `package-lock.json` — direct and transitive npm dependency declarations and exact lock resolution.
- `.github/workflows/android-debug.yml` — CI build sequence, pinned external checkouts and validation steps.
- `LICENSE`, `COPYRIGHT.md`, `TRADEMARKS.md`, `src/licenses/` and the generated third-party notice files — licence texts and attribution records.
- `docs/` — build, source, installation, licensing, provenance and compliance instructions.

The final Corresponding Source archive must use the exact reviewed commit, not merely the current branch name. For this recovery, the protected public binary baseline is v2.1.7 Build 612 / Android workflow run #897, source commit `ca2758b611cf88dd379b9719d5a4ae4c31262012`, APK SHA-256 `5aa7dd4a8b6fc222f4867d2d32adb3d1e246392e1053e8864203f6abbab1f16c`. The compliance changes are being ported onto that source tree; PR #56 historical CI runs are not substituted for fresh validation of the recovery branch.

## Immutable external build inputs

| Input | Repository | Commit / identity | Purpose |
|---|---|---|---|
| PWA translation source and paragraph metadata | `biodunsoretire/bible-study-app` | `7d4d908571d6ca532dc3936dbf6ce9994ee11f31` | Translation packs and BSB paragraph reference metadata |
| Webster 1828 dictionary | `biodunsoretire/bible-study-app` | `7d4d908571d6ca532dc3936dbf6ce9994ee11f31` | 14 immutable CSV source segments |
| ISBE 1915 article archive | `biodunsoretire/bible-study-app` | `d3defc46503a1f9100df1a6e0b892e4cd9cb2e86` | Original 1915 article archive |
| ISBE 1915 headings index | `biodunsoretire/bible-study-app` | `2aa6a46ebebaa14c194561340ae675fac3b835a4` | Original 1915 headword index |

Webster and ISBE file identities are recorded in `src/offline-library/webster-source-lock.json` and `src/offline-library/isbe-source-lock.json`. The CI source verifier checks all 14 Webster CSV blob IDs and both ISBE blob IDs.

## Third-party data included or accessed by the application

- **Strong's lexicon:** bundled at `src/offline-library/lexicon/strongs.json`; its exact Git blob is `d57f12759e585822fbdaac0e591f76ace77d0fd2`. The generated resource manifest records the packaged SHA-256 and checks 14,197 entries.
- **Webster 1828:** runtime download from the pinned PWA commit, then stored in IndexedDB for offline lookup. It is not copied into the web build by the v2.1.7 baseline.
- **ISBE 1915:** runtime download of the pinned article archive and headings index, then stored in IndexedDB. The exact original 1915 edition is identified in the source lock; later revised editions are excluded.
- **Matthew Henry and John Gill:** the protected public Build #897 APK contains the pinned offline packs as bundled assets: 66 books and 1,189 chapters for each commentary. The source uses the bundle-first runtime loader with the documented online fallback only for a missing bundled chapter. The immutable source and directory-tree identities are recorded in `src/offline-library/commentary-source-lock.json`; the exact APK SHA-256 and artifact identity are recorded below.
- **Bible editions:** the edition-level source/licence register is `src/data/translation-provenance.json`; actual packaged Bible files are inventoried by the generated `resource-manifest.json`. Restricted API editions remain subject to their own publisher/API terms.

The generated study-resource provenance register is `src/data/study-resource-provenance.json`. It distinguishes bundled assets, pinned runtime downloads, and live API chapter caching.

## Build environment and instructions

- Node.js 24; `npm ci` from the committed lockfile.
- Java 21 (Temurin).
- Capacitor CLI / Android package versions resolved from the npm lockfile.
- Gradle wrapper 9.8.2; official distribution checksum and wrapper JAR checksum verified by `scripts/verify-android-toolchain.mjs`.
- Android Gradle Plugin 9.4.1; checked by the toolchain verifier.
- Android SDK and platform tools.

The authoritative step sequence is `.github/workflows/android-debug.yml` and the review draft `docs/INSTALLATION-INFORMATION.md`. Capacitor generates `www/` and `android/` during CI; they are generated build outputs, not substitutes for the source and instructions that create them.

## Signing and excluded secrets

The official APK is signed using GitHub Actions secrets. The private keystore, passwords and private signing material are not part of the Corresponding Source archive. Recipients can create a modified build with their own signing key; the Android package-signature/update behaviour and GPLv3 section 6 consequences are discussed in `docs/GPLV3-ANDROID-COMPLIANCE.md`. This manifest does not decide whether any additional Installation Information is legally required.

## Open correspondence checks

Before a GPL-labelled binary is distributed, record and verify:

1. The exact release tag, source commit, CI run, APK SHA-256 and signing certificate fingerprint.
2. The full file inventory of the final APK against this source manifest, including native libraries, fonts, icons, images, audio and other media.
3. The actual Android runtime dependency graph and every corresponding licence/notice file.
4. Whether any generated, vendored or downloaded material required for the build is absent from the source package.
5. Whether all scripts and instructions reproduce the same application behaviour and binary-relevant assets.
6. Whether the exact source and installation information is delivered with each binary in the manner required by the applicable GPLv3 terms.

This document is an inventory for review. It must not be presented as proof that the current APK has already passed every correspondence check.

## Build #946 final-head artifact evidence (not a public release)

The final PR #56 head `50728833697125ed6cdf832709528415a23524f6` passed Android workflow run #946 (run ID `53207811137`). The Android debug APK build, persistent signing and artifact upload all succeeded; the permanent GitHub Release step was skipped. The temporary artifact `daily-word-365-hybrid-signed` is 32,949,279 bytes with ZIP SHA-256 `b26e565e2a9f5c1e91fea588bac476eb427fb1296a197fd283e715c49a97f089`. The extracted `Daily-Word-365-Hybrid.apk` is 33,600,451 bytes with SHA-256 `f25fb45c851663aa2512acf37767fb79bcb5e3875acb92991473358d055fc5b4`. The artifact expires 31 January 2027 and has not been published as a release. Targeted package inspection confirmed bundled GPL-3.0 text, third-party notices, resource notices, the ISBE source lock and Strong's lexicon. This is targeted inspection, not a complete binary-to-source correspondence audit.

## Build #928 artifact evidence (not a public release)

The Android workflow run #928 built and signed the v2.1.7 compliance-branch test APK from commit `e807c927c57ea048a6d9a6daf166913f19bcfb07`. The temporary artifact is `daily-word-365-hybrid-signed`; the extracted APK is 33,600,353 bytes with SHA-256 `db94bd5abe7ece4e01826b54460f199dd45d7ab9968267ca55ea2c4a8aec9fd3`. The artifact ZIP SHA-256 is `904609add6db7087943659d781fa1ec5ae398ff7dd36e03fc3fab264d8b92b69`. It expires 31 January 2027 and has not been published as a release.

Inspection of the APK confirmed that it contains the generated third-party notice register, the GPL-3.0 and Apache-2.0 licence texts, the 18-edition / 678-file Bible manifest, and the five-resource study manifest. The Strong's lexicon bytes extracted from the APK have SHA-256 `d5f3198ca3534580fb4898a3dba05d19e040ef0a16678e712fa34db18a526f79`, exactly matching the generated manifest's Strong's asset hash. The APK's generated third-party notice file contains the npm dependency register and Android runtime dependency notice.

This confirms those named assets and hashes in the run #928 binary; it is not a complete binary-to-source audit. Run #928 used the earlier PR head above and does not include the later About-screen third-party-notice link regression test or the final documentation-only updates. A fresh build of the latest PR head was subsequently completed in Run #946, recorded above. At that earlier PR #56 documentation stage, the remaining gap was assembling and checking the complete Corresponding Source package. Subsequent PR #56 branch runs recorded below validated archive assembly and clean rebuild for those historical source heads. Those runs do not validate the present Build #897 recovery branch; this branch must pass its own matching archive, clean rebuild and binary-asset checks.


## Recipient Corresponding Source archive assembly

The Android workflow now contains a dedicated **Assemble recipient Corresponding Source archive** step. It takes the exact checked-out Git commit, verifies that it equals the workflow's `GITHUB_SHA`, exports the complete tracked repository tree with `git archive`, and adds a bundle README recording:

- the repository and exact checked-out commit (plus the PR source head where applicable);
- the intended GPL-3.0-or-later scope for original DW365 software only;
- the four immutable external PWA input commits used by the build;
- the paths to the build instructions, Corresponding Source inventory, resource provenance and third-party notices;
- explicit exclusion of signing keys, passwords, CI secrets and generated build outputs.

The workflow creates a compressed `.tar.gz` archive and a SHA-256 sidecar, then uploads both as the temporary artifact `daily-word-365-corresponding-source` with 90-day retention. This is a delivery mechanism for a commit-pinned source snapshot; it is not a public release or a permanent source offer. The external PWA source repositories and their resource contents remain separately licensed and are identified by immutable commits rather than swept into the DW365 GPL grant.

**Historical verification status:** at the first introduction of the archive step, it had not yet completed CI. Later PR #56 branch runs below superseded that historical status for their own commits. The Build #897 recovery branch still requires its own fresh validation. After the workflow runs, retrieve the artifact, verify its SHA-256 sidecar, inspect its full file inventory, confirm the exact source commit and external-input manifest, extract it into a clean directory, and execute the documented build from that extracted tree. Record the resulting archive hash and validation run here before treating it as verified.

The archive currently exports the tracked project tree at the checked-out commit. It does not bundle the full external PWA repositories, the Android SDK/NDK, Node/Java distributions, or GitHub Actions implementations. Their immutable identities and/or installation instructions are recorded separately; counsel and engineering must confirm whether the final distribution context requires any additional build material to be supplied directly.


## Run #959 archive inspection — preliminary pass only

Android workflow run #959 (run ID `53209752846`) completed successfully and produced the temporary artifact `daily-word-365-corresponding-source` (artifact ID `18429611788`). Its nested source archive is `Daily-Word-365-Corresponding-Source-b00fdf92cf26bdf96de65782a2573502084f0c6e.tar.gz`.

Independent inspection of the downloaded artifact confirmed:
- the outer artifact ZIP contains the tar.gz archive and its SHA-256 sidecar;
- the sidecar hash matches the actual tar.gz bytes: `c298e22b0d01a8745ff210b95be0ef62e7777075ac8d41876de28dc58cff38ed`;
- the tar.gz opens successfully and contains 251 entries;
- the top-level `SOURCE-BUNDLE-README.txt` is present and identifies checked-out commit `b00fdf92cf26bdf96de65782a2573502084f0c6e`, PR source head `6330c189e1d92a1814f0da8fa5ac9b25476c70bf`, the four immutable external source commits, build instructions and third-party provenance paths.

This verifies archive creation, compression, sidecar integrity and the bundle metadata for that earlier snapshot. It does **not** verify the latest PR #56 head `aea48d01499393bcf30a7fe02f5a073c3248a1f4`, nor does it prove a clean rebuild from the extracted archive. The subsequent push workflow run #962 (run ID `53209863409`) failed before creating a job (GitHub reports zero jobs); the PR reader-foundation run #687 passed but does not exercise the Android archive job.

**Current status:** archive packaging has passed a preliminary CI-and-integrity check on the earlier snapshot. A successful Android workflow and a fresh archive for the latest PR head, followed by extracted-source build verification, are still required. Do not treat this preliminary archive as the final recipient source package.


## Run #964 — latest-head archive and targeted APK inspection

Android workflow run #964 (push) and run #965 (pull request) both completed successfully on PR #56 source head `1fa56bbddffd0b55e09425794d5b0a24d8314880`; Reader foundation run #689 also passed.

The latest-head recipient-source artifact (artifact ID `18429852397`) was downloaded and independently inspected. The outer artifact ZIP is 3,100,136 bytes with SHA-256 `9d243bd040c3d19e36f7a94701dcb955dac6eed8f2d2fded31a153749a20062d`. It contains the tar.gz archive and its sidecar. The tar.gz is 3,098,554 bytes with SHA-256 `e42216b00d6f642398f9f9966ff279f65ac326d0b1dfa22c3937176bd322e3d5`; the sidecar independently matches. The archive opens and contains 251 entries. Its root bundle README identifies the exact checked-out commit and four immutable external input commits.

The matching signed APK artifact (artifact ID `18429953439`) was also downloaded and inspected. The artifact ZIP is 32,949,271 bytes with SHA-256 `c68ccb1c2bb908902139c18f78d22c8bc71bfbb6e13ae61e8bc7611c686163b7`. The extracted APK is 33,600,451 bytes with SHA-256 `ecf92f48cfbc3957ec905b67787c7f4b1f53ffef36837375cea351c4d9ab1d63`.

Targeted source-to-APK checks found 49 exact same-path matches among 117 tracked `src/` files. These include the GPL and Apache licence texts, the Strong's lexicon, application modules, source locks and provenance records. The APK Strong's lexicon SHA-256 is `d5f3198ca3534580fb4898a3dba05d19e040ef0a16678e712fa34db18a526f79`, matching the source file. The repository GPL text and `src/licenses/GPL-3.0.txt` have matching SHA-256 `fb981668c18a279e285fc4d83fba1e836cc84dd4daa73c9697d3cfd2d8aca6e0`, and the APK's bundled GPL text has the same hash.

Two generated resource files differ from the checked-in versions, as expected for generated build outputs. Sixty-six tracked source files have no direct same-path APK counterpart; this includes compressed translation source paths whose build output is copied/decompressed into the packaged resource layout, as well as source/test files that are not packaged as runtime files. This targeted comparison is not a complete mapping of every packaged resource to its exact immutable source input. The pinned translation, Webster and ISBE inputs are identified in the source locks and installation guide, but the archive does not embed the external repositories themselves.

**Clean extracted-source rebuild: not yet verified.** The archive was extracted into a clean directory and inspected. An independent build attempt could not complete in this execution environment: only Node.js 22.16.0 is installed while the project requires Node.js 24; no Android SDK is configured; outbound network/DNS access is unavailable; and `npm ci` timed out. This is an environment limitation, not a failing result from the project CI. Run #964 did build and sign the checked-out PR source successfully, but did not rebuild from the extracted archive.

**Remaining technical and legal gates:** perform a clean extracted-archive build in a Node.js 24 / Java 21 / Android SDK environment; complete the exhaustive packaged-resource-to-source mapping; pin GitHub Actions to immutable commit SHAs and record the runner image/tool versions; and obtain counsel's assessment of GPLv3 §6 Installation Information and the Android signing/update path. The GitHub artifacts are temporary: the source artifact expires 1 April 2027 and the APK artifact expires 31 January 2027. Neither is a permanent source offer or public release.

## Android installation-information assessment and latest APK correspondence check

The reviewed distribution model is a free, standalone APK download for installation by recipients on Android phones they already own. The project assessment recorded in `docs/INSTALLATION-INFORMATION.md` is that GPLv3 §6's additional Installation Information requirement is not triggered by that standalone app download: the object code is not conveyed as part of a transaction transferring possession and use of the recipient's User Product. Recipients can build modified versions from source and sign with their own keys. If the app is later preinstalled or conveyed as part of a device-transfer transaction, reassess §6 before that distribution. This is a project compliance assessment, not a formal legal opinion. The ordinary Corresponding Source and notice obligations remain.

## Run #983 / #984 — APK web asset verifier diagnostic

The new exhaustive web-asset verifier correctly exposed a packaging representation difference, not missing Bible content. In the signed APK from run #976, the packaged file is `assets/public/offline-library/bible/BLI/1CH.json`, whereas the generated web build input is `www/offline-library/bible/BLI/1CH.json.gz`. The APK contains the decompressed JSON payload under the path without `.gz`, as confirmed by direct inspection of the actual APK ZIP. Runs #983 and #984 failed only at the verifier's assumption that the APK entry name must exactly match the pre-gzipped build input path; the earlier build, tests and APK compilation had passed.

The verifier has now been corrected to recognise this Android/Capacitor gzip normalisation: for a `.gz` source asset, it checks the APK's path without the suffix and compares the decompressed source bytes against the packaged APK bytes. All other assets continue to require exact path and byte equality. The check runs after the normal APK build and again after the clean extracted-source rebuild.

The verifier fix is commit `8b15161ead5adcf7b469a4a7e8a9008a5ec1d533`. The installation-information assessment is documented in commit `ebc11208fc3189217f7b89503fa7bf004e9da751`. Fresh Android CI on the latest head is required before treating this final correspondence check as passed. The PR remains draft/open/unmerged; no release or public publication has been authorised.


## Run #991 — exact current-head Corresponding Source and APK verification

Android workflow run #991 (run ID `53213462068`) passed on the exact PR #56 head `20ce3174a612a3c8f93731f464fc705ca3316128`. Reader foundation run #701 (run ID `53213447726`) also passed. The Android run passed all 35 workflow steps, including:

- verification that every generated `www/` web asset matches its packaged APK payload; gzip-normalised assets are checked by comparing the decompressed source bytes with the APK payload;
- persistent APK signing;
- assembly of the commit-pinned recipient Corresponding Source archive;
- a fresh Android project rebuild from the extracted Corresponding Source archive, with tests, resource checks, web build and APK compilation;
- upload of the source archive and signed APK.

The permanent GitHub Release step was skipped.

### Independently downloaded and checked artifacts

The source artifact (GitHub artifact ID `18431162684`) was downloaded and inspected. The outer artifact ZIP is 3,107,016 bytes; SHA-256:

`6b08a32803a16379d03153faeb557a79b5e010ee8cb6f14eeb7abad04aba8344`

It contains exactly the source tar.gz and its SHA-256 sidecar. The tar.gz is 3,105,404 bytes; SHA-256:

`8c177c6f24e90e69387339fe96888f32ae1b1e18494e0699866cb16a6b811aa5`

The sidecar independently matches that hash. The tar.gz opens successfully and contains 253 entries. Its root `SOURCE-BUNDLE-README.txt` has real line breaks (no literal `\\n` sequences) and identifies both the checked-out commit and PR source head as `20ce3174a612a3c8f93731f464fc705ca3316128`. It records all four immutable external PWA input commits, links to the build/install/source/provenance records, and explicitly excludes private signing keys, passwords, CI secrets and generated build outputs.

The signed APK artifact (GitHub artifact ID `18431730418`) is 32,949,293 bytes; outer ZIP SHA-256:

`bad46635c4dc0e793548cc04a6ef2326be89a5a906da683d25229bffe4cd0741`

The extracted `Daily-Word-365-Hybrid.apk` is 33,600,448 bytes; SHA-256:

`148c89798b5ce87db95b4073700eca8ae71eeba561b9b8e1f59fa4c6516c19d1`

Both artifacts are temporary GitHub Actions artifacts, not public releases. At inspection, the source artifact expiry was 1 April 2027 and the APK artifact expiry was 31 January 2027.

### What this proves — and what it does not

The exact-current-head source archive exists, its sidecar integrity is independently verified, its metadata points to the exact PR head, and CI successfully rebuilt the Android project from the extracted archive plus the separately pinned external inputs. The APK web-asset correspondence verifier also passed in both the normal build and the extracted-source rebuild. This resolves the prior failed gzip-path assumption.

This is strong engineering evidence for the source snapshot and the generated web payloads. It is not a claim that the APK is bit-for-bit reproducible, nor a complete legal opinion or a proof that every third-party/API resource is covered by the DW365 GPL grant. The separate licence and provenance boundaries remain in force. The source artifact's 90-day retention is not a permanent public Corresponding Source offer; a durable source-delivery location and a matching binary/source distribution process must be established before public GPL-labelled binary distribution.

The earlier "not yet assembled", "not yet passed" and "clean extracted-source rebuild not verified" statements in this historical inventory are superseded for the exact PR head above by Run #991 and this independent inspection. Historical run evidence remains for traceability.

PR #56 remains draft, open and unmerged. No permanent release, public APK publication or public downloads-page change has been authorised.


## Run #993 — latest-head archive, APK and clean rebuild verification

Android workflow run #993 (run ID `53214092777`) completed successfully on PR #56 head `f5ddcbd07c1cd244a7387491202b07e305698ce6`. The single `build-debug` job succeeded. All build, resource/licence validation, APK payload correspondence, persistent signing, source archive assembly, clean rebuild from the extracted Corresponding Source archive, and artifact upload steps passed. The permanent GitHub Release step was skipped.

The source artifact (ID `18431756167`) and signed APK artifact (ID `18431258016`) were downloaded independently.

- Source artifact ZIP: 3,108,718 bytes; GitHub-reported digest `60c46e79e76352dc2556c0a6bfaad0a26c08e55c06efeaba8f56229ea8254fee`.
- Nested Corresponding Source tar.gz: 3,107,182 bytes. Its SHA-256 sidecar independently verifies successfully. The archive opens and contains 253 entries.
- The root `SOURCE-BUNDLE-README.txt` uses real line breaks and identifies the exact checked-out commit and PR head as `f5ddcbd07c1cd244a7387491202b07e305698ce6`. It records the four immutable external input commits, build instructions, source manifest, provenance and third-party notice paths, and excludes private signing keys, passwords and CI secrets.
- Signed APK artifact ZIP: 32,949,304 bytes; GitHub-reported digest `f13085725aa1cea273532e85914818d890faf4fb4731ea03f11343af3faf9d18`.
- Extracted `Daily-Word-365-Hybrid.apk`: 33,600,451 bytes; SHA-256 `18a75b08d4445f61ae13395651f5cb17d83713607484c76aa6d256b562657403`.

The source artifact is temporary and expires 1 April 2027; the APK artifact expires 31 January 2027. These workflow artifacts are not a permanent public source offer or public release. Run #993 therefore confirms the latest-head clean extracted-source rebuild and independent archive integrity, but the durable source-delivery mechanism and adjacent APK/source links still need to be prepared and reviewed before any public GPL-labelled binary distribution.

This is engineering verification, not a claim of bit-for-bit reproducibility, a complete legal opinion, or blanket relicensing of third-party resources. PR #56 remains draft, open and unmerged. No permanent release or public downloads-page change has been authorised.


## Run #994 — final documentation-head validation and artifact inspection

Android workflow run #994 (run ID `53214864939`) completed successfully on PR #56 head `ac5eac6561aa2134187cf330b8af57f7c3671c4b`. All 43 workflow steps passed, including source/resource/licence checks, Android build, APK web-asset correspondence, persistent signing, Corresponding Source archive assembly, clean Android rebuild from the extracted archive, and both artifact uploads. The permanent GitHub Release step was skipped.

The source artifact (ID `18432226152`) and signed APK artifact (ID `18431717834`) were downloaded and inspected independently.

- Source artifact ZIP: 3,109,335 bytes; GitHub-reported digest `d5f474df9ad63650d44e6bb878a40daf624301bc5940885761f8f8303a9ad93d`.
- Nested source tar.gz: 3,107,763 bytes; SHA-256 `2c569bbc6646883f714476f770690bd11ecb3e86623f6129dd460f2335325ddb`. The included sidecar matches exactly. The archive opens with 253 entries.
- Its root `SOURCE-BUNDLE-README.txt` identifies exact source commit and PR head `ac5eac6561aa2134187cf330b8af57f7c3671c4b`, the four immutable external input commits, build instructions, provenance and third-party notice paths, and excludes private signing keys, passwords and CI secrets.
- Signed APK artifact ZIP: 32,949,287 bytes; GitHub-reported digest `278dbadca43d0e4fcda5adceebd9b0edd33c3c8dc6c66ca997374968d5d12666`.
- Extracted APK: 33,600,451 bytes; SHA-256 `563809eed22264bc958ee2553659d2b3a429f8804a3cf262b801ef3f8595d25e`.

Both GitHub artifacts are temporary (source expires 1 April 2027; APK expires 31 January 2027). They are not a permanent source offer or public release. The successful clean archive rebuild and independent archive verification confirm the current documentation head, but durable release assets and downloads-page links must still be established before any public GPL-labelled APK distribution.


## Run #1016 — final source-offer workflow validation and independent artifact verification

The final source-offer workflow changes were validated on commit `e82ef2a99c303c11e339ff88e4ed891854b98951`.

- Android push run #1016 (ID `53216160560`): completed successfully, all 43 steps passed.
- Android pull-request run #1017 (ID `53216166139`): completed successfully, all 43 steps passed.
- Reader foundation run #714 (ID `53216166140`): completed successfully, all 13 steps passed.
- Both Android runs completed the APK build/signing, Corresponding Source assembly, clean Android rebuild from the extracted source archive, and artifact uploads. No permanent release was created.

The push-run artifacts were downloaded and inspected independently:

- Source artifact ID `18431903667`, ZIP size 3,111,765 bytes, GitHub digest `sha256:1fe223e054ea90cc3342efecdf3ed4e62cd15e1eccb2de6b7b2a0674c7680d8a`.
- Nested commit-named source tar.gz size 3,110,201 bytes; SHA-256 `e5e4ba6237c9636329777b05c80fce222367ebbee7026f8790f591f341b75145`. The included sidecar matches exactly. The archive opens and contains 253 entries.
- The archive README identifies exact commit and PR head `e82ef2a99c303c11e339ff88e4ed891854b98951`, all four immutable external input commits, build and notice locations, and the exclusion of private signing keys, passwords and CI secrets.
- Signed APK artifact ID `18432387230`, ZIP size 32,949,515 bytes, GitHub digest `sha256:10ba1e22992de61c2825313e2bd777d96c59aae975c75260ae636663741496c7`.
- Extracted APK size 33,600,451 bytes; SHA-256 `c32ced687e4ba9868b396ff4832a896718da91d8b7feac94ffbc385bd335cb83`. The included APK sidecar matches exactly.

The source and APK artifacts were produced by the same successful push workflow for the same commit. These remain temporary Actions artifacts (source expiry 1 April 2027; APK expiry 31 January 2027), not the permanent public source offer. The permanent release step was not dispatched, no version tag was created, and the public downloads page was not changed.

## Runs #1018/#1019 — latest PR-head validation

The latest PR #56 head `16da0403117f239df599e34ed0799da8480f8cca` passed both Android workflow triggers:

- Android push run #1018 (ID `53216770208`): completed successfully; all 43 steps passed.
- Android pull-request run #1019 (ID `53216774385`): completed successfully; all 43 steps passed.
- Reader foundation run #715 (ID `53216774387`): completed successfully; all 13 steps passed.

Both Android runs passed APK web-asset correspondence verification, signed APK build, recipient Corresponding Source archive assembly, clean Android rebuild from the extracted archive plus the four separately pinned external inputs, and uploads of both temporary artifacts. No step failed. The permanent GitHub Release step was skipped in both runs. These runs validate the latest documentation/source-offer workflow head; the independent byte-level artifact inspection and exact artifact hashes from run #1016 remain recorded above for that earlier code head. The temporary Actions artifacts are not a permanent public Corresponding Source offer.

The workflow's release step remains gated by a manually supplied version tag, dispatch from `main`, and the separate `confirm_publication=true` input. No release tag or permanent GitHub Release has been created, and the public downloads page has not been changed. PR #56 remains open, draft and unmerged.


## Run #1021/#1022 and #716 — pre-finishing-touch validation

The PR #56 head `ca239b99d719d5725f2d7bfa893e97b4a3e3d9bb` passed:

- Android push run #1021 (ID `53217261374`): completed successfully.
- Android pull-request run #1022 (ID `53217263508`): completed successfully.
- Reader foundation run #716 (ID `53217263491`): completed successfully.

Both Android runs validated the Android build and signing, resource/licence checks, APK asset correspondence, Corresponding Source archive assembly, clean rebuild from the extracted source archive and separately pinned external inputs, and temporary artifact uploads. The permanent GitHub Release step was not dispatched. These runs validate commit `ca239b99d719d5725f2d7bfa893e97b4a3e3d9bb`; the subsequent About-screen, README and installation-document finishing-touch commits require fresh CI validation.

The source and APK outputs from these runs are temporary Actions artifacts, not a permanent public source offer. A second controlled backup of each eventual public source archive and checksum has **not** yet been provisioned or retrieval-tested. This remains a publication blocker. No release tag, permanent GitHub Release, public APK publication or downloads-page change has been authorised.


## 2 January 2027 — private second-backup retrieval verification

The Corresponding Source package for PR #56 head `084fbb415a1b13f42614f940f292cb58426017e8` has now been committed to the separate private repository `biodunsoretire/daily-word-365-source-backups` on its `main` branch.

- Private backup path: `daily-word-365-corresponding-source.zip`
- Committed ZIP size: 3,113,068 bytes.
- ZIP SHA-256: `6127175e93a873dce328ce21b7ff3d5d699cd61de5b73533eb03b7e58581c562`.
- GitHub blob SHA-1: `224e6a8ed425d039d0f311b0d0e8ac9b35f162f2`.
- The archive was fetched back from the private repository through the GitHub connector. Its returned Git blob SHA-1 matches the Git blob hash computed over the locally retained upload package, establishing byte identity with the committed Git object.
- The local package SHA-256 matches the pre-upload checksum recorded above; ZIP integrity test passed.
- The nested source tar.gz SHA-256 is `b08abab0815962b2e961b0a517882bf579d8b4415bb0240321b926970f2cd9fa`; the included sidecar matches exactly, and the tar archive opens successfully (253 entries).

This closes the second-controlled-backup provisioning and retrieval-identity check for this exact PR head. The backup remains private and is an archival safeguard, not the public Corresponding Source offer. This retrieval check does not constitute a fresh Android rebuild from the private copy; the successful CI clean rebuild from the extracted Corresponding Source archive is separately recorded in the validation runs. Public release publication remains unauthorized.


## Final-head validation — Android runs #1031/#1032 and Reader run #721

On PR head `b41e0f8fde84760ee8cf0f961224caa98cffa877`, the final documentation/licensing head at that point:

- Android push run #1031 (ID `53222516330`) completed successfully.
- Android pull-request run #1032 (ID `53222520808`) completed successfully.
- Reader foundation run #721 (ID `53222520793`) completed successfully.
- Both Android runs passed the resource/licence checks, Android debug APK build, generated-web-asset-to-APK payload correspondence, persistent signing, Corresponding Source archive assembly, clean Android rebuild from the extracted archive plus the four separately pinned external inputs, and uploads of both artifacts.
- The permanent GitHub Release step was skipped in both Android runs. No release tag or public release was created.

Push-run artifacts:
- Corresponding Source artifact ID `18435270809`, ZIP size 3,114,216 bytes, GitHub artifact digest `sha256:9f7c52c9327891415e6db4808544f3d83e85116ac5d6609b94285e73214a0424`; expires 2 April 2027.
- Signed APK artifact ID `18434254713`, ZIP size 32,949,692 bytes, GitHub artifact digest `sha256:4e32f1d79f435a19d55ab82a2d0a8d5359246cc33ea81f4c3e620723f15d46ff`; expires 1 February 2027.

These are temporary workflow artifacts, not the permanent public Corresponding Source offer. The private second backup recorded above is for source snapshot `084fbb415a1b13f42614f940f292cb58426017e8`; it is not represented as a backup of this later documentation-only snapshot. The exact final public release snapshot must be archived and backed up as part of its separately authorised release process. The checks above establish successful CI build and clean extracted-source rebuild, not bit-for-bit reproducibility, exhaustive mapping of every binary byte, or a blanket licence for third-party materials.


## Protected public v2.1.7 Build #897 baseline — exact artifact verified

The recovery branch is anchored to the source commit used by the protected public APK:

- Source commit: `ca2758b611cf88dd379b9719d5a4ae4c31262012`.
- Parent: merged PR #54 commit `906222ad2619205f16232146036d54df0f61e560`.
- GitHub Actions Android workflow run: #897, ID `53196258509`.
- Signed artifact ID: `18423479145`; artifact ZIP size 73,598,471 bytes.
- Extracted APK: 74,258,507 bytes; SHA-256 `5aa7dd4a8b6fc222f4867d2d32adb3d1e246392e1053e8864203f6abbab1f16c`.
- The extracted APK independently contains 66 Matthew Henry book assets / 1,189 chapters and 66 John Gill book assets / 1,189 chapters, with every JSON asset parseable.
- The APK includes the GPL licence, copyright and trademark notices, and generated third-party notices.

This is the protected binary baseline for the recovery work. The artifact hash matches the known public v2.1.7 APK. The compliance branch's later documentation and engineering controls are being ported onto this exact source baseline; historical CI runs on the separate compliance branch are not represented as validation of this recovery branch. A new matching source archive, clean rebuild, full CI validation and Android update-install test are still required before a successor build can be considered.


## Recovery candidate based on the protected baseline

- Recovery branch: `recovery/v217-build897-licensing-compliance`.
- Integration review: PR #58, targeting `feat/offline-gill-henry-packs`, whose base is the exact Build #897 source commit.
- Candidate package version: `2.1.8`; Android `versionCode=613`; application ID remains `io.github.biodunsoretire.dailyword365hybrid`.
- Native launcher label: `Daily Word 365`.
- The public v2.1.7 APK and its SHA-256 remain unchanged. This candidate is not a public release.
- Required validation: reader tests; Android dependency licence audit; complete hybrid build; exact APK package/version verification; signing-certificate match against Build #897; emulator install/update test over Build #897; APK/web asset correspondence; recipient Corresponding Source archive; clean extracted-source rebuild.

The PR #58 workflow is the authoritative record of the result of each required validation. Until all checks pass, the candidate is not approved for merging or distribution.
