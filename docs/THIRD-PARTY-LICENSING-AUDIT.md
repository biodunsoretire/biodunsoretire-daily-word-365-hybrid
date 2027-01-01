# Third-party licensing audit — v2.1.7 review

**Status: open. This is an audit register, not a clearance certificate.**

## Scope

This review is based on the public v2.1.7 Build 612 source tag (`919ef7531ad4b52681e835b4b929a247d92dbce6`). The licensing proposal in earlier draft PRs #51–#53 was based on older v2.1.6 source and must not be assumed to apply cleanly to this release.

## Known boundaries

- The Daily Word 365 software licence must not be used to relicense Bible translations, dictionaries, commentaries, lexicons, fonts, images, audio, datasets, frameworks, libraries or other third-party materials.
- Each included resource requires its own source, edition, rights holder, licence/permission, attribution and redistribution assessment.
- API access or the ability to display a resource online is not by itself permission to bundle or redistribute it offline.
- Build-time inputs from the separate PWA repository must be identified and assessed separately from original Hybrid application code.
- Copyright ownership claims apply only to work actually authored by Abiodun Soretire, subject to contributor rights and third-party exclusions.

## Required checks before a GPL release

1. Reconcile every source file and generated asset in the exact v2.1.7 APK with its origin and rights status.
2. Verify all Bible editions and study resources against the exact packaged files and applicable permissions.
3. Inventory npm, Maven/Gradle, Capacitor, Android and GitHub Actions dependencies at the exact release versions; verify licence texts, notices and compatibility.
4. Identify any files authored by contributors, contractors or third parties and confirm the necessary rights and licence grants.
5. Verify icons, artwork, fonts, audio and other media ownership and permissions.
6. Generate and inspect the final in-app third-party notices from the exact dependency/resource set.
7. Verify the full Corresponding Source and installation information for the exact APK.
8. Obtain Nigerian intellectual-property legal review, including GPLv3 section 6 and the proposed trademark policy.

## Prior proposal status

PR #52 and stacked PR #53 contain earlier licensing and resource work, but they are draft proposals on an older source branch. They are not part of the v2.1.7 release tag. Their audits and build results are useful evidence, but must be rerun or reconciled against v2.1.7 before relying on them.

## Findings from the v2.1.7 Hybrid source-code review (2027-01-01)

The following integration paths were identified in the Hybrid application source. They are additional to the 17 Bible-edition records above and are **not cleared by those records**.

| Resource | Observed integration | Current audit finding / required action |
|---|---|---|
| Webster's 1828 Dictionary | `src/deep-study-resources.js` downloads 14 CSV segments from `https://raw.githubusercontent.com/biodunsoretire/bible-study-app/main/dictionaries/` and stores parsed entries in IndexedDB; the app can prepare all segments for offline use. | Source is a moving `main` branch, not a pinned revision. Exact source files, edition, copyright/rights basis, attribution and permission for redistribution/offline caching have not yet been verified. Pin the source commit and add checksums and a separate notice before treating this as cleared. |
| International Standard Bible Encyclopedia (1915) | The same module downloads `isbe.json.gz` and `isbe-headings.json` from the PWA repository's moving `main` branch; articles are cached in IndexedDB. | Exact edition/transcription provenance, source commit, file checksums, rights basis and attribution remain unverified. The historical publication date alone is not a substitute for checking the exact digital edition and applicable rights. |
| Matthew Henry and John Gill commentaries | `src/deep-study-commentary.js` fetches chapter JSON from the HelloAO commentary API and caches parsed sections in IndexedDB. | API availability is not a redistribution licence. Identify the exact commentary edition, source/API terms, copyright status, attribution and permitted caching/offline duration. Confirm that 404/missing chapters and all downloaded content comply with the provider's terms. |
| Strong's Hebrew/Greek lexicon | `src/strongs-lexicon-worker.js` loads `./offline-library/lexicon/strongs.json` as a bundled asset and expects at least 14,000 entries. | The Bible-only resource generator does not inventory this lexicon file. Identify the exact lexicon dataset/edition, source revision, copyright holder, licence, attribution, transformations and SHA-256; add it to the generated resource manifest and in-app notices. Do not assume that public-domain Strong's numbering makes a modern digital lexicon dataset public domain. |

### Build and notice-system limitations found

- `scripts/generate-resource-notices.mjs` walks only the Bible asset directory supplied to it. It does not inventory the bundled Strong's lexicon, commentary/API caches, Webster dictionary segments, ISBE articles, fonts, images, icons, audio or other app assets. Its generated Bible manifest therefore must not be described as a complete third-party asset manifest.
- The source file `src/offline-library/RESOURCE-NOTICES.md` currently describes only the KJV Pentateuch subset. CI generates a broader Bible-only notice into the build output, but neither notice currently covers all study resources and application dependencies.
- The Android workflow checks out the PWA repository at a fixed commit for translation packs and BSB paragraph metadata. However, the runtime resource module still requests Webster and ISBE data from that repository's moving `main` branch. The build-time pin does not pin those runtime URLs.
- The repository has no committed `package-lock.json` on this review branch, and CI uses `npm install`. Generate and review a lockfile, then use `npm ci` in CI. Also capture exact resolved npm, Maven/Gradle, Android, Capacitor and GitHub Actions dependency versions and their licences/notices.
- The 17-edition provenance register is a metadata catalogue, not proof that all 17 editions are bundled. The build generator explicitly reports some editions as API/cache or derived behaviour when no Bible file is bundled. Release documentation must distinguish active catalogue entries from actual binary contents.

### Required next steps

1. Pin the PWA repository revision used by Webster and ISBE, or move those data assets into a controlled, versioned source input with recorded checksums.
2. Obtain and record authoritative provenance and permissions for Webster 1828, ISBE 1915, Matthew Henry, John Gill and Strong's lexicon; keep restricted or unresolved resources out of any redistribution bundle until cleared.
3. Extend the asset inventory generator to include every bundled non-Bible asset and every source-controlled resource file. Record exact file paths, source, edition, licence, attribution, transformation and checksum.
4. Decide and document whether runtime API resources may be cached, for how long, and whether offline preparation is permitted under each provider's terms.
5. Add the lockfile and dependency notices, then run the full build and verify the final APK's asset inventory against the source register.

These findings are engineering audit observations, not legal conclusions. No resource is deemed cleared merely because the app can fetch, display or cache it.

