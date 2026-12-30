# Hybrid resource reuse and licence gate

Audit date: 23 December 2026

This audit is based on the current `biodunsoretire/bible-study-app` repository, its `BIBLE_TRANSLATION_CATALOG.md`, `offline-library/manifest.json`, and `dictionaries/README.md`. It is an implementation gate, not legal advice.

## Decision summary

Do not copy the entire offline library or the monolithic web-app entry point into the Hybrid repository. Each resource must carry its own source, licence, attribution, coverage and transformation metadata.

### Scripture resources

| Resource | Existing source status | Hybrid decision |
|---|---|---|
| KJV / KJV Lite | Present in the existing app inventory. the source builder identifies the base text as public domain, supplied by Bolls Life and reconciled against the eBible.org standardized 1769 KJV reference. The exact Genesis compressed pack was copied unchanged for the pilot. | Genesis is now the first pilot pack. Its source blob is recorded in the resource manifest and a resource notice accompanies it. KJV Lite must be generated from cleared KJV text and independently checked to contain no Strong's markup. |
| BSB | Present in the existing app. The current translation catalogue is incomplete/out of date on this point; the source app's offline-library builder explicitly records BSB as CC0. Keep the source builder's notice and verify that this status applies to the exact text and any publisher material before expanding the pack. | Hold. Do not bundle or copy until the exact text edition, publisher terms and redistribution permission are documented. |
| OYCB | Catalogue identifies CC BY-SA 4.0 and Biblica attribution/trademark requirements. | Eligible only with exact notices, source identification, ShareAlike compliance and change disclosure. |
| Bíbélì Mímọ́ (YOR) | Catalogue explicitly says its rights/source must be confirmed separately; do not infer rights from OYCB. | Hold pending exact source and permission. |
| IBO, HAU and other eBible texts | Catalogue lists individual eligible CC BY-SA editions and coverage; the catalogue also identifies editions that are non-commercial or otherwise excluded. | Evaluate one edition at a time; preserve each notice, licence, trademark requirements and exact canon/coverage. Never treat the eBible catalogue as a blanket licence. |
| NLT, AMP and The Message | Existing app catalogue identifies API.Bible/publisher terms and chapter caching only under current permissions. | API access only within the applicable agreement. No full-text bundle or offline redistribution without written permission. |
| GRK, HEB, LAT, LXX and related texts | Catalogue records distinct source editions, licences, book scopes and ShareAlike obligations. | Keep separate data packs and exact source notices; do not label partial 27-book or 39-book collections as complete Bibles. |

## Study resources

- **Smith's Bible Dictionary:** the existing dictionary README identifies the 1863 work as public domain and the parsed dataset as CC BY 4.0 from neuu-org/bible-dictionary-dataset. Retain dataset attribution.
- **Webster 1828:** the existing dictionary README identifies the source project and CC BY-SA 4.0 terms. Preserve attribution and ShareAlike for redistributed adapted data.
- **Strong's lexicon:** the existing README identifies James Strong's 1890/1894 work as public-domain text sourced from Open Scriptures. Preserve source attribution; verify the exact extraction and schema before porting.
- **ISBE (1915):** the exact digital source, edition match and redistribution rights remain unverified. The licensing branch disables article lookup/download and removes its fetch/cache path. Restore only after the exact pre-Karr edition, transcription provenance, applicable territorial rights and checksums are established.
- **Matthew Henry and John Gill:** the works are historical, but the source builder identifies the commentary texts as public domain and points to the HelloAO API terms. Preserve the source/edition attribution and verify the terms for the actual digital payload before redistribution.

## Technical integration boundary

1. Do not transplant the 554 KB monolithic `index.html`; extract the Bible reader and data access into small modules.
2. Keep each translation in a separately identifiable pack with a resource manifest: ID, display name, language, edition/source URL, licence identifier and URL, copyright/attribution text, coverage, transformation note, and checksum.
3. Keep CC BY-SA resources separate from public-domain resources so notices and downstream licensing remain clear.
4. Keep API-licensed translations out of bundled assets unless written permission expressly allows it.
5. Use app-local assets and an explicit loader; do not depend on the old PWA service worker or assume browser-origin storage transfers to Capacitor.
6. Do not migrate existing user settings, highlights, bookmarks or reading progress in this stage.

## First reader pilot

The first technical pilot should be a single KJV book/chapter, not the full Bible library. ISBE must remain disabled until its exact source and redistribution rights are verified. Before adding the asset:
- identify and record the exact source and provenance of the existing KJV pack;
- inspect the compressed JSON schema and verse/heading/footnote representation;
- add the resource notice and manifest entry;
- implement a loader that works from packaged Capacitor assets;
- validate verse ordering, chapter counts, navigation and offline launch on Android.

Only after that pilot passes should the same loader be extended to additional books or translations.

## Sources inspected

- `bible-study-app/BIBLE_TRANSLATION_CATALOG.md`
- `bible-study-app/offline-library/manifest.json`
- `bible-study-app/dictionaries/README.md`
- `bible-study-app/dictionaries/WEBSTER-1828-LICENSE.txt`
- `bible-study-app/scripts/build_offline_library.py` (KJV/BSB provenance and manifest notes)
- `bible-study-app/index.html` (file inventory/entry-point size only)
