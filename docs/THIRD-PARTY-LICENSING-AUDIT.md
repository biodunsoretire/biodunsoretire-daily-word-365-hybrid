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
4. **Dependency reproducibility.** The review branch has no committed `package-lock.json` and the workflow uses `npm install`. Produce and review a lockfile from the intended dependency set, then use `npm ci`; capture the exact npm, Maven/Gradle, Android, Capacitor and GitHub Actions dependency versions and their applicable notices.
5. **Final binary/source correspondence.** Verify that the exact v2.1.7 review APK contains the same cleared resource bytes or immutable source inputs, and that the complete Corresponding Source and build instructions identify every external input.

## Bible editions and translation register

The 17-edition provenance catalogue in this review remains a metadata register; it must distinguish resources bundled in the APK from API/cache-only or derived catalogue entries. Restricted translations and API-only resources retain their own provider/publisher terms and must not be represented as freely redistributable merely because they appear in the app catalogue. Preserve the existing edition-specific provenance and licence distinctions; do not flatten all translation records into one blanket licence.

## Remaining project-wide compliance gates

- Complete contributor/authorship and rights-grant review for original project components.
- Complete the dependency and media notices against the exact release build.
- Verify the complete Corresponding Source, reproducible build inputs and Android GPLv3 §6 Installation Information assessment for the exact APK.
- Obtain Nigerian intellectual-property counsel review before making final public legal claims.

These remaining gates do not invalidate the completed resource clearances listed above. No merge, public release, APK publication or downloads-page change is authorised by this audit document.
