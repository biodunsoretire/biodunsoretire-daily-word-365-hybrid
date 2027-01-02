# Third-party licensing audit — v2.1.7 review

**Status: consolidated review register.** This document records the v2.1.7 compliance work and carries forward prior resource-clearance decisions. It is not a substitute for each resource's individual licence notice.

## Scope and governing principles

- Release baseline: Daily Word 365 Android v2.1.7, Build 612, source tag commit `919ef7531ad4b52681e835b4b929a247d92dbce6`.
- The Daily Word 365 software licence applies only to original project software actually authored by Abiodun Soretire, subject to contributor rights.
- Bible translations, dictionaries, commentaries, lexicons, fonts, images, audio, datasets, frameworks, libraries and other third-party materials remain governed by their own rights and licence terms. They are not relicensed by the project's GPL notice.
- A missing entry in this v2.1.7 draft is not evidence that a resource failed or was never cleared. Prior resource verification and device/build evidence must be carried forward and reconciled, not repeated from scratch.

## Previously completed resource clearance — carry-forward

The following work was completed in the preceding resource audit and is carried forward into this review. These are not new audit tasks.

| Resource | Established clearance / verification record | Treatment in this review |
|---|---|---|
| Matthew Henry commentary | Complete 66-book coverage, including all eight Song of Solomon chapters and restoration of the 15 known API omissions from the original 1708 text hosted by CCEL. Complete chapter sequence and payload validation were part of the earlier build checks. | Carry forward as cleared under the earlier source/edition review. Do not reopen the content audit. |
| John Gill commentary | Complete 66-book / 1,189-chapter coverage was checked alongside Matthew Henry. | Carry forward as cleared under the earlier source/edition review. Do not reopen the content audit. |
| ISBE | Exact edition is the original 1915 Howard-Severance five-volume edition. The 1929 Kyle revision, 1979–1988 Bromiley revision and later publisher additions are expressly excluded. The project owner's decision to use the identified 1915 edition on the stated Nigerian public-domain basis is recorded in merged PR #54. | Carry forward the edition decision and completed archive/index validation. Do not substitute a later edition or restart the edition review. |
| Webster's 1828 Dictionary | Included in the previously completed third-party resource verification and clearance work. | Carry forward the completed clearance; do not relabel it uncleared because this draft omitted its earlier evidence. |
| Strong's Hebrew/Greek lexicon | Included in the previously completed third-party resource verification and clearance work. | Carry forward the completed clearance; do not relabel it uncleared because this draft omitted its earlier evidence. |

### Prior implementation and validation record

Merged PR #54, “Fix commentary chapter fallback and study dictionary controls,” records the completed Matthew Henry / John Gill restoration, the original 1915 ISBE edition decision, the pinned PWA source snapshot `7d4d908571d6ca532dc3936dbf6ce9994ee11f31`, immutable Git tree hashes for the two commentaries, resource integrity checks and Android asset identity validation. Its validation record includes Build #806 and the subsequent successful Build #852 CI and device-testing checkpoint. PR #54 was merged on 2027-01-01.

The resource clearances above are carried forward from that completed work and the preceding resource audit. This v2.1.7 document must not reverse those decisions merely because it was drafted from a narrower source snapshot.

## Separate v2.1.7 engineering/reproducibility checks

The following are distinct from resource copyright clearance. They concern whether a build consumes exactly the already-reviewed data and can be reproduced from immutable inputs.

1. **Runtime resource source pinning — corrected on this branch.** `src/deep-study-resources.js` now pins Webster 1828 to PWA commit `7d4d908571d6ca532dc3936dbf6ce9994ee11f31`; all 14 CSV file Git blob IDs are recorded in `src/offline-library/webster-source-lock.json`. The original 1915 ISBE article archive and headword index use the exact immutable commits and blob IDs already recorded in merged PR #54; those values are now carried into `src/offline-library/isbe-source-lock.json` and used directly by the runtime module. Focused tests assert all three immutable runtime URLs and both ISBE blob identities. These are source-identity/reproducibility records and do not reopen the completed resource clearance.
2. **Commentary delivery path — baseline distinction.** The v2.1.7 Build 612 baseline in this PR uses the HelloAO chapter API at runtime. Merged PR #54, on its stacked `feat/offline-gill-henry-packs` base, contains the separately validated offline-pack implementation, source lock, immutable PWA tree hashes and full 66-book / 1,189-chapter checks. Those completed rights and content checks remain carried forward. This v2.1.7 compliance branch has not silently imported the later offline-pack feature branch or changed the Build 612 feature baseline. Before any future GPL-labelled binary is published, the release owner must decide whether the offline-pack implementation is to be ported as a separate reviewed change or whether the Build 612 API-only delivery is retained with its provider terms and network dependency accurately documented. This is not a request to repeat the commentary clearance.
3. **Strong's packaging manifest.** Ensure the already-cleared Strong's dataset and its existing provenance/attribution are represented in the packaged-resource inventory. The inventory generator's current Bible-only scope must not be mistaken for a missing clearance.
4. **Dependency reproducibility — lockfile carried forward.** A lockfile was already generated and verified with `npm ci` in the completed PR #54 dependency work. That exact lockfile v3 dependency resolution has now been carried into this v2.1.7 review branch and reconciled with the current `package.json` direct dependencies (the prior branch-only `@capacitor/app` entry was removed; current package version `0.1.0` is reflected). The Android workflow now uses `npm ci --no-audit --no-fund`, and the lockfile is included in the workflow path filter. The latest v2.1.7 branch still needs a fresh CI `npm ci` run before this carry-forward is treated as validated against the exact branch manifest.
5. **Final binary/source correspondence.** Verify that the exact v2.1.7 review APK contains the same cleared resource bytes or immutable source inputs, and that the complete Corresponding Source and build instructions identify every external input.

## Bible editions and translation register

The 17-edition provenance catalogue in this review remains a metadata register; it must distinguish resources bundled in the APK from API/cache-only or derived catalogue entries. Restricted translations and API-only resources retain their own provider/publisher terms and must not be represented as freely redistributable merely because they appear in the app catalogue. Preserve the existing edition-specific provenance and licence distinctions; do not flatten all translation records into one blanket licence.

## Dependency audit evidence carried forward from merged PR #54

The following work is prior completed evidence and is not being repeated as a new audit:

- npm dependency inventory: 95 installed package name/version entries, with declared licence metadata and the upstream licence files collected by `scripts/generate-npm-notices.mjs`. The current branch carries forward that notice generator and now runs it against the lockfile-resolved `node_modules` tree to place licence texts and a package register into the Android web assets.
- Android/Maven inventory: the earlier audit examined 288 coordinates across generated Gradle reports. The Android runtime graph contained 123 coordinates; 122 declared Apache-2.0, and `com.google.guava:listenablefuture:1.0` was the one runtime POM omission, classified against the upstream Guava project licence. The full Apache-2.0 text is carried into `src/licenses/Apache-2.0.txt` and copied into the generated Android notices.
- Build-tool graph: 143 coordinates, with 33 POM licence declarations missing. The earlier audit recorded upstream project-level classifications for these build-only dependencies. Those classifications are retained as review evidence, not treated as proof that every exact version licence text has been verified.
- Prior report artifacts and run references remain in the original PR #54 audit record: npm/Gradle report run 52713761033 and the later POM inventory run 52850258400. Do not rerun the full broad inventory unless the actual dependency graph changes.

The current branch adds a separate CI check for the generated Android toolchain: Gradle 9.8.2 distribution and wrapper JAR checksums, Android Gradle Plugin 9.4.1, and the expected Java-only Capacitor Android template. The script also inserts the official Gradle distribution checksum if absent. A fresh run against this PR's generated Android project is still required.

## Study-resource notice generation

`src/data/study-resource-provenance.json` now records five non-Bible resources in the Build 612 baseline: Strong's lexicon, Webster 1828, original 1915 ISBE, Matthew Henry and John Gill. The resource-notice generator validates Strong's 14,197 entries (8,674 Hebrew and 5,523 Greek) and emits the exact packaged SHA-256; includes Webster's 14 source file identities; carries forward the ISBE article/index commit and blob IDs; and embeds the earlier Matthew Henry / John Gill complete-pack tree hashes and source commit from PR #54.

Important implementation distinction: this v2.1.7 baseline still retrieves Matthew Henry and John Gill chapter content from the live HelloAO API and caches chapters. The separately validated PR #54 offline packs remain the completed, immutable 66-book / 1,189-chapter content baseline. The current API catalogue's Matthew Henry entry reports 65 books / 1,167 chapters and a changed catalogue SHA; John Gill reports 66 / 1,189 chapters but still carries the previously recorded anomalous RTL metadata for English. This is a delivery/content-identity distinction, not a reversal of the completed rights clearance. Do not silently replace the validated offline packs with changed live API content.

The generator now emits a schema-version-3 resource manifest and extends `RESOURCE-NOTICES.md` to include these study resources as well as the 17 translation editions. It verifies actual packaged Strong's asset bytes and references the immutable source-lock records. A new CI assertion checks that the manifest contains all five study resources and the source identities. The Android About screen now links directly to the generated `THIRD-PARTY-NOTICES.md`, so recipients can open the full npm licence register and bundled licence texts from within the app. CI run #928 has already passed npm installation, npm licence collection, study-resource manifest generation and the generated Android toolchain verification; the APK build/signing steps are still running.

## Current compliance position — 2 January 2027

The following work is now completed or validated on the PR #56 review branch:

- The project-owner's express sole-authorship declaration for original DW365 application work is recorded, with third-party materials expressly excluded (`docs/AUTHORSHIP-REVIEW.md`).
- The earlier completed resource clearances listed above remain carried forward. They have not been restarted.
- Dependency licence notices, the Android Apache-2.0 notice, resource manifests, translation provenance, Strong's packaged hash, Webster/ISBE immutable source identities and media-template provenance are represented in the review branch and checked by CI.
- The Corresponding Source archive is assembled by CI and the Android project has been rebuilt successfully from the extracted archive plus its separately pinned external inputs. Generated web payloads are checked against the APK.
- The standalone-APK GPLv3 §6 assessment and modified-build installation instructions are documented in `docs/INSTALLATION-INFORMATION.md` and `docs/GPLV3-ANDROID-COMPLIANCE.md`.
- Android push run #1031, pull-request run #1032 and Reader foundation run #721 passed on PR head `b41e0f8fde84760ee8cf0f961224caa98cffa877`.
- A second private source backup has been provisioned and retrieval-identity checked for the recorded source snapshot `084fbb415a1b13f42614f940f292cb58426017e8`. It is a private archival copy, not a public source offer.

This closes the previously listed project-preparation tasks to the extent described by the recorded evidence. It does not turn the engineering checks into a claim of bit-for-bit reproducibility, exhaustive binary-to-source mapping, or blanket relicensing of third-party material. The Nigerian-law and GPLv3 assessment already completed for this project is carried forward; independent Nigerian IP counsel remains an optional additional safeguard before public distribution, not a reason to repeat completed resource audits. The public release procedure, matching permanent source offer and exact release snapshot must still be executed only after explicit owner approval. No merge, public release, APK publication or downloads-page change is authorised by this audit document.


## Run #928 APK inspection

The temporary signed CI APK from commit `e807c927c57ea048a6d9a6daf166913f19bcfb07` was extracted and inspected. APK SHA-256: `db94bd5abe7ece4e01826b54460f199dd45d7ab9968267ca55ea2c4a8aec9fd3`. The generated resource manifest inside the APK records Strong's SHA-256 `d5f3198ca3534580fb4898a3dba05d19e040ef0a16678e712fa34db18a526f79`; the extracted Strong's file matches exactly. The APK contains the generated npm third-party notices, Apache-2.0 and GPL-3.0 texts, the 17-edition Bible resource manifest and all five study-resource entries. This is a targeted asset identity check, not the final complete binary/source correspondence audit, and the artifact is not a public release.


## Media asset inventory carried forward

A targeted inspection of the run #928 APK is recorded in `docs/MEDIA-ASSET-INVENTORY.md`. No font or recorded-audio files were found in that APK. Native launcher and splash graphics are present; they visually show a blue abstract template mark rather than the DW365 Bible identity. The prior repository audit's source icons (`src/icon.svg`, `src/icon-192.png`, `src/icon-512.png`) still have an unresolved origin/creator record and were not used for the run #928 native launcher assets. The generated native mark must be traced to the exact Capacitor template/licence, and the DW365 source icons must not be represented as original owner artwork until their provenance is confirmed. This is a genuine separate media-provenance gate, not a reopening of the cleared Bible/commentary/dictionary resources.
