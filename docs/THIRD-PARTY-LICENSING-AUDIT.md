# Third-party licensing audit — Hybrid

**Status: in progress; not a clearance certificate.**

This register supplements [translation provenance](TRANSLATION-PROVENANCE.md) and [resource notices](../src/offline-library/RESOURCE-NOTICES.md). Those source records remain authoritative for individual editions and must be refreshed against the exact packaged files before each release.

## Known content boundaries

- KJV: identified as public domain; the current resource notice describes five Pentateuch books in the earlier manifest. Confirm the exact contents of every current build.
- BSB: identified in the provenance register as dedicated to the public domain; confirm the exact edition and source files.
- NLT, AMP and MSG: publisher/API.Bible governed; API access is not a licence to bundle full texts or redistribute chapter caches beyond the applicable agreement.
- IBO, HAU, LXX, LXXEXT and BLI: retain their respective CC BY-SA or CC BY terms, required attribution, change notices and ShareAlike obligations.
- WEY, LSG, OST, HEB, GRK and LAT: use only the exact editions and territorial rights basis recorded in the provenance register; do not generalise clearance to other editions.
- Yoruba: no unverified or restricted Yoruba translation may be bundled. The Crowther-line project remains separately gated pending source and rights verification.
- Dictionaries, commentaries, Strong's/lexicon data, fonts, icons, audio, images and other assets require their own source and licence evidence. Scripture permission does not clear accompanying apparatus or media.

## Software dependency audit

The JavaScript, TypeScript, Capacitor, Android and other dependency licences have not yet been audited as a complete dependency closure. Generate and review a dependency inventory from the lockfile and Android build configuration, including transitive dependencies and any copied/minified vendor code.

## Required release evidence

For every bundled resource, record: exact title/edition, author/publisher, source URL and pinned revision, copyright notice, licence identifier and version, territory/term basis where relevant, permitted use, modifications, attribution text, packaged path, checksum and approval status.

Do not mark this audit complete until:
1. Every distributed file is mapped to original DW365 authorship or a specific third-party licence.
2. All permissions cover the actual distribution and transformation method.
3. API caches and restricted resources comply with their publisher agreements.
4. Every required notice is included in the Android and PWA distribution.
5. A Nigerian IP lawyer has reviewed uncertain rights and the final arrangement.
