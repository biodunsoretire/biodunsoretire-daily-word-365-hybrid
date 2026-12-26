# Daily Word 365 Hybrid — translation provenance and rights register

**Scope:** independent Hybrid Bible Reader and its offline/API translation sources. The licensed Open Yoruba Contemporary Bible (OYCB) is now an active offline edition under CC BY-SA 4.0. The 1900 Crowther historical edition remains a separate future digitisation project pending verified text acquisition and audit.  
**Reference audit:** Daily Word 365 PWA `BIBLE_TRANSLATION_CATALOG.md` (18 December 2026), Hybrid offline-library manifest and current reader integration.  
**Status key:** `Cleared for stated use` means the referenced source audit identifies a licence/permission basis for that specific use; it is not a blanket legal opinion. `Conditional` means additional edition-specific evidence or attribution is required. `Restricted` means access must remain within the stated API/publisher limits. `Unverified` means do not package or redistribute the text until resolved.

## Governing rules

1. A translation ID is not a licence. Every edition has its own source, copyright holder, licence, coverage and attribution.
2. A translation being downloadable or visible through an API does not grant permission to bundle, redistribute, adapt, or synthesize its text.
3. Public-domain status must be assessed for the exact edition and applicable territories. Where the PWA audit only confirms US public-domain status, do not silently upgrade that to worldwide clearance.
4. Keep each translation separately identifiable. Preserve copyright, trademark, attribution, change notices and ShareAlike obligations.
5. Keep Yoruba editions distinct. OYCB is included under its CC BY-SA 4.0 licence with the required Biblica attribution, conversion notice and ShareAlike terms. Do not import the 1900 Crowther historical edition until its exact source, transcription and public-domain provenance have been verified. Do not reintroduce restricted HelloAO `yor_bib` or YOR editions without separate rights review.
6. API.Bible NLT, AMP and MSG remain API/publisher-governed. Do not package their full texts or turn chapter cache into a full-book/full-Bible download without written permission.
7. The app's user-confirmed audio policy is separate from text access: NLT and MSG may use TTS one chapter at a time; AMP TTS remains restricted. Do not enable continuous multi-chapter TTS for NLT/MSG.
8. This register describes the current integration and known evidence. Before a public release, refresh source notices, edition/version, coverage and file checksums.

## Active reader catalogue (18 IDs)

| ID | Edition / language | Source and coverage known to this project | Rights / attribution status | Hybrid use decision |
|---|---|---|---|---|
| KJV | King James Version, 1769 standardized reference text / English | Bolls Life static KJV dataset; current resource notice describes five Pentateuch books in the earlier manifest. PWA source has broader KJV data. | Public Domain. Reference notice: https://ebible.org/eng-kjv/copyright.htm. | Cleared as public-domain text. KJV Lite is derived from this text. Verify packaged book coverage and source checksums per build. |
| KJV Lite | KJV without Strong's numbers / English | Derived from KJV; not an independent translation or source edition. | Inherits the underlying KJV text status; removal of Strong's markup does not clear third-party lexicon apparatus. | Cleared only as a KJV text derivative. Keep Strong's data out of KJV Lite. |
| BSB | Berean Standard Bible / English | PWA's bundled BSB source; used also as paragraph-boundary fallback map only where a target translation has no meaningful native paragraph markers. | BSB text dedicated to the public domain on 30 April 2023, per the project's prior source verification. | Cleared as public-domain text. Preserve the rule that BSB paragraph mapping is structural fallback only, never overrides target-edition paragraph markers. |
| NLT | New Living Translation / English | API.Bible; live chapter retrieval and bounded cache. | Copyrighted publisher text; governed by API.Bible and publisher agreement. API access is not a full-text redistribution licence. | API/cache only within agreement. No bundled full text. User-confirmed TTS limit: one chapter at a time; no continuous multi-chapter TTS. |
| AMP | Amplified Bible / English | API.Bible; live chapter retrieval and bounded cache. | Copyrighted publisher text; governed by API.Bible and publisher agreement. | API/cache only within agreement. No bundled full text. TTS restricted; do not enable AMP TTS. |
| MSG | The Message / English | API.Bible; live chapter retrieval and bounded cache. | Copyrighted publisher text; governed by API.Bible and publisher agreement. | API/cache only within agreement. No bundled full text. User-confirmed TTS limit: one chapter at a time; no continuous multi-chapter TTS. |
| WEY | Weymouth New Testament in Modern Speech, Third Edition (1912) / English | New Testament only (27 books). The edition was authored by Richard Francis Weymouth and edited/partly revised by Ernest Hampden-Cook. The PWA audit records Project Gutenberg source eBooks 8828 and 8849. | Public Domain in Nigeria under Copyright Act 2022 §19(1)(a): Weymouth died 27 December 1902; Hampden-Cook died 5 December 1932; the later life-plus-70-year term ended 31 December 2002. Evidence: Oxford Dictionary of National Biography; St John's College, Cambridge, *The Eagle*, June 1933 obituary; official Nigerian Copyright Act. | Cleared for the identified historical text in Nigeria. Keep the 27-book New Testament-only label. Do not use Project Gutenberg branding or imply that the later fourth edition/revisions are included. |
| LXX | Greek Septuagint (Swete base with eBible Ecclesiastes supplement) / Ancient Greek | 39 app-mapped OT books (927 chapters); Greek Esdras B is split into Ezra and Nehemiah. Swete source pinned to `26bad3eb42bba98471d154c954e36a6f30a0279d`; Proverbs is Swete's native 29-chapter Greek text; Ecclesiastes is separately supplemented. Build #375 APK audit verified 39 book files, 927 chapters and 22,906 verse records. | 38 Swete books including Proverbs: CC BY-SA 4.0 for digital text/annotations. Ecclesiastes supplement: Public Domain eBible GRCLXX. Preserve separate source notices. | Conditional/cleared by component. Attribute all Swete-derived books, including Proverbs, under CC BY-SA 4.0; attribute the eBible Ecclesiastes supplement separately. Do not apply a uniform public-domain label to the full LXX pack. |
| LXXEXT | Expanded Greek Septuagint collection / Ancient Greek | Separate collection with 18 book/text entries and 227 chapters in the packaged source inventory: 1ES, 1MA, 2MA, 3MA, 4MA, BAR, BEL, DANOG, EST (Esther with its additions; 10 chapters), JDT, LJE, ODE, PS151, PS2, SIR, SUS, TOB and WIS. Source pinned to the Swete repository revision. Preserve source omissions and chapter-number gaps (including Odes 4 and Wisdom 15). | CC BY-SA 4.0 for digital text and annotations. Source: https://github.com/nathans/lxx-swete and https://creativecommons.org/licenses/by-sa/4.0/. | Cleared subject to CC BY-SA 4.0, source attribution, change notice and clear distinction from the 39-book LXX navigator. |
| OYCB | Open Yoruba Contemporary Bible (2017) / Yoruba | eBible.org: https://ebible.org/bible/details.php?id=yor. Complete 66-book Bible; hybrid offline pack contains 66 book files and 1,189 chapters. | CC BY-SA 4.0; copyright © 2009, 2017 Biblica, Inc. Preserve the required attribution, source availability notice and ShareAlike obligation. | Included as a separately labelled offline translation. The chapter JSON packs are converted from the existing PWA USFM-derived source data; the conversion is identified in `src/offline-library/bible/OYCB/NOTICE.txt`. Biblica does not endorse Daily Word 365. |\n| IBO | Biblica Open Igbo Contemporary Bible / Igbo | eBible.org: https://ebible.org/details.php?id=ibo. Complete Bible listing. | CC BY-SA 4.0; preserve Biblica trademark and attribution notice. | Cleared subject to CC BY-SA 4.0 and exact source notice. |
| LSG | Louis Segond 1910 / French | eBible.org: https://ebible.org/details.php?id=fraLSG. Complete Bible. | Public Domain according to the PWA audit. | Cleared as public-domain text; validate the exact downloaded edition and retain source metadata. |
| OST | Ostervald, La Sainte Bible / French | eBible.org: https://ebible.org/details.php?id=fra_fob. Complete Bible. | Public Domain according to the PWA audit. | Cleared as public-domain text; validate exact edition and source files. |
| BLI | Bíblia Livre (Brazilian Portuguese) / Portuguese | eBible.org: https://ebible.org/details.php?id=porbr2018. | CC BY 3.0 Brazil; preserve author/source attribution and applicable licence notice. | Cleared subject to CC BY 3.0 Brazil attribution and source-specific conditions. |
| HAU | Biblica Open Hausa Contemporary Bible (2020) / Hausa | eBible.org source archive: https://ebible.org/Scriptures/hausa_usfm.zip. Complete 66-book Bible. | CC BY-SA 4.0; preserve Biblica trademark and attribution notice; identify conversion changes. | Cleared subject to CC BY-SA 4.0, source notice and ShareAlike for adapted text packs. |
| HEB | Westminster Leningrad Codex, eBible edition / Biblical Hebrew | eBible.org: https://ebible.org/details.php?id=hebwlc. OT, 39 books. Use eBible PD edition, not the separate Groves Center NC-ND morphology/syntax datasets. | Public Domain for the eBible edition identified in the PWA audit. | Cleared for the stated 39-book OT text only. Do not imply the separate morphology/syntax data is included or cleared. |
| GRK | SBL Greek New Testament / Ancient Greek | eBible.org source archive: https://ebible.org/Scriptures/grcsbl_usfm.zip. NT, 27 books. | CC BY 4.0; retain copyright/source notice and indicate conversion changes. | Cleared subject to CC BY 4.0 attribution and change notice. Do not label as a complete Bible. |
| LAT | Clementine Vulgate 1598 (Glossa Ordinaria Migne 1880 source edition) / Latin | eBible.org: https://ebible.org/details.php?id=latVUC. Current app pack limited to the 66-book navigator; deuterocanonical books not represented. | Public Domain according to the PWA audit for the identified edition. | Cleared for the stated app-supported 66-book coverage. Do not claim deuterocanonical coverage. |

## Not in the active reader catalogue: historical Yoruba project

The 1900 Crowther historical edition is a separate future digitisation project, not the current Yoruba translation being integrated. In parallel, written permission has been requested from the Bible Society of Nigeria for the later 1960 Yoruba Ajayi Crowther-line edition. That 1960 edition must not be added unless the rights holder confirms redistribution rights and supplies or authorises a complete digital text. OYCB remains the active open-licensed Yoruba translation while that request is pending.

**Located primary scan candidate (not yet packaged):**
- Digital Bible Society YOROLD record: https://arc.dbs.org/data/scripture/YOROLD/ — identifies a full Protestant-canon Yoruba Bible in the Crowther line, completed 1884, and marks it Public Domain.
- Digitised 1900 printed witness: https://bibeliyoruba.com/wp-content/uploads/2024/01/Bibeli_mimo.pdf — title page identifies *Bibeli Mimo tabi Majemu Lailai ati Titun*, London, British and Foreign Bible Society, 1900; contents list 39 Old Testament and 27 New Testament books. The scan is a Google Books/Harvard library reproduction.
- Google Books 1884 title record: https://books.google.com/books?id=RVbYzwEACAAJ — attributes the translation to Samuel A. Crowther except Matthew and John, translated by Thomas King.
- CrossWire historical note: https://wiki.crosswire.org/Module_Requests — identifies the 1884 Crowther text as public domain, but notes that a usable digital version was historically difficult to locate.
- Distinguish this candidate from the later Bible Society of Nigeria 2004/2012/2003-era editions and the modern Biblica OYCB. The DBS catalogue identifies the later BSN edition as reserved; OYCB is CC BY-SA. Neither is our target.
- Before import, obtain the scan or an authoritative machine-readable transcription, collate the printed 1900 witness against the 1884 Crowther bibliographic record, confirm the text's book/chapter/verse coverage, preserve archaic spelling and Yoruba diacritics, and manually review OCR against page images. Matthew and John attribution to Thomas King must be retained. The PWA audit identifies additional Nigerian-language editions (including Hausa NT, Tarok, Etulo NT, Amo NT, Ga'anda portions and Bu NT) and French, Spanish, Portuguese and original-language candidates. Each requires its own exact source, licence, coverage and app-validation record before inclusion. Do not add Nigerian Pidgin or Ikwo editions marked All Rights Reserved without separate written permission; do not add Boko under CC BY-NC-ND under the project's commercial-redistribution policy. No Syriac/Aramaic edition is cleared yet.

## Resource-level fields still required for release

For every actual bundled file/pack, the generated manifest or accompanying metadata must record:

- translation ID and exact edition/title;
- source URL and source revision/date (including pinned commit where relevant);
- copyright holder and exact licence identifier/URL or publisher/API agreement reference;
- language and dialect;
- actual book/chapter coverage (not assumed canonical coverage);
- transformation/conversion description and whether the pack is adapted;
- required attribution, trademark, ShareAlike and change notices;
- checksum for the source archive and generated pack;
- retrieval/build date.

The current `src/offline-library/RESOURCE-NOTICES.md` only describes the earlier KJV Pentateuch resource subset. It must not be treated as the complete notice for every translation. Expand the generated notices/manifest from the resource-level fields above before release. Do not fabricate missing checksums, source revisions or rights-holder details.

## Verification gates

- Keep API.Bible texts out of bundled offline translation packs unless written rights explicitly allow it.
- Crowther Yoruba is a future candidate: Digital Bible Society catalogues Old Yoruba Bible (YOROLD) as public domain, and CrossWire identifies the 1884 text as public domain. Obtain and validate the complete digitised Crowther-line text before adding it. The 1884 edition credits Thomas King for Matthew and John; preserve accurate historical attribution. Do not substitute HelloAO `yor_bib` / Biblica OYCB.
- Confirm each offline pack's actual book/chapter coverage against the source and generated asset list. For LXX, Build #375 verified 39 app-mapped books, 927 chapters and 22,906 verse records.
- Verify CC BY/CC BY-SA attribution and adapted-pack notices are visible in-app and included with distributable resources.
- Re-run this audit when source edition, archive, licence, pack contents or transformation changes.

This is an engineering provenance register, not legal advice. A listed source or licence is not a substitute for checking the exact release artifact.
