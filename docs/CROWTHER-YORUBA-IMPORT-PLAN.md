# Crowther-line Yoruba Bible: source and import gate

## Decision

The only Yoruba edition to be considered for Daily Word 365 is the historical **Old Yoruba Bible (YOROLD)** in the Samuel Ajayi Crowther tradition. Do not restore HelloAO YOR, Biblica OYCB, or any modern Bible Society of Nigeria digital edition.

## Primary bibliographic and rights evidence

- Digital Bible Society catalogue: https://arc.dbs.org/data/scripture/YOROLD/
  - Identifies YOROLD as Yoruba, full Protestant canon, Nigeria, Crowther-line nineteenth-century Bible, completed 1884, and marks it **Public Domain**.
  - Its linked reading copy is the 1900 Bible scan hosted by Internet Archive.
- 1884 Google Books/National Library of Scotland bibliographic record: https://books.google.com/books?id=RVbYzwEACAAJ
  - Full title: *Bibeli mimọ́ evi ni ọrọ Ọlọrun ti Testamenti Lailai ati ti Titọn*.
  - Historical attribution: translated into Yoruba by Samuel A. Crowther, except Matthew and John, translated by Thomas King; edited by David Hinderer.
- CrossWire historical module request: https://wiki.crosswire.org/Module_Requests
  - Describes the complete Yoruba Bible completed in the mid-1880s and states that the 1884 text must be public domain; it also records that a digital text was difficult to locate.
- WorldCat catalogue record for the 1900 print witness: https://search.worldcat.org/title/771216411
  - Identifies *Bibeli Mimo tabi Majemu Lailai ati Titun*, Yoruba, published by B. & F.B.S., London, 1900.
- Open Library / Harvard MARC record: https://openlibrary.org/show-records/harvard_bibliographic_metadata/20220215_005.bib.mrc:248298908:1291
  - Confirms the digitised library copy is a 1900 edition with a 1912 printing note, 966 pages, digitised by Google Books Library Project in 2010.
  - Harvard's record explicitly warns that access to portions may be restricted. Do not treat that Google scan as an unrestricted redistribution source.
- Google Books 1884 full-view record: https://books.google.com/books?id=GnX5SYjRUnkC
  - Search indexing exposes Yoruba OCR words and bibliographic details, suggesting a useful research/collation source. It is not a complete, downloadable, verse-structured text and must not be scraped or repackaged absent applicable access and rights.
- Public-domain 1887 NT witness at Emory Pitts: https://digital.pitts.emory.edu/s/digital-collections/item/8182
  - Emory's record explicitly describes the online edition as public domain. It may support a separately labelled NT collation dataset, but it does not solve the full-Bible source requirement.
- Emory Pitts Digital Collections 1887 New Testament: https://digital.pitts.emory.edu/s/digital-collections/item/8182
  - A separate public-domain 1887 Yoruba New Testament scan. It is useful as a secondary collation witness only; it is not a complete Bible and must not be silently combined with a different edition.

## Candidates explicitly rejected as app text

- https://github.com/Niger-Volta-LTI/yoruba-text — its README lists the modern Bíbélì Mímọ́ ní Èdè Yorùbá Òde-Òní (BMY) as the Bible source. This is not evidence of Crowther text and is not suitable.
- https://github.com/OlacodesLA/yoruba_bible_json — README says its yor_bib text comes from HelloAO and is provided under the Biblica licence. Reject.
- https://github.com/tayoraph/yoruba-Bible-in-json — README gives no edition, source, or licence evidence. Do not import.
- Bible.com version 2754 labels its text “Yoruba Bible 1884 Edition (Crowther)” but identifies Bible Society of Nigeria as publisher. The label alone does not establish redistribution rights for that digital transcription; do not scrape or package it without written permission.
- The modern reserved-rights YORBSN edition and OYCB remain excluded.

## Acquired scan and current status

The user has now supplied `Bibeli_mimo copy.pdf`. It is a 977-page, 47,595,674-byte PDF (SHA-256 `1d599ff4d2f8736d6a73a6b1320f2c18d9410c3c9d75f6191dd83a12325bc637`).

- PDF page 6 title page: *Bibeli Mimo tabi Majemu Lailai ati Titun*, British and Foreign Bible Society, London, 1900.
- PDF page 7 Harvard library leaf: gift dated 23 September 1910; notes "5000 reprinted 1908."
- PDF page 8 contents: 39 OT books and 27 NT books; listed chapter counts sum to 1,189 (929 OT + 260 NT).
- Scripture body begins at PDF page 10 (Genesis 1) and ends at PDF page 971 (Revelation 22; printed page 966); printer's colophon is PDF page 972.
- The PDF itself carries Google Books digitisation notices and Harvard/BFBS provenance. Do not package or redistribute the scan itself.

Poppler text extraction produced about 4.9 MB / 55,200 lines / 866,255 tokens. The scan uses two columns. The embedded OCR and a separate 300-dpi Tesseract sample both contain material errors in Yoruba diacritics, proper names and verse numbers. These are candidate transcriptions, not app-ready scripture. Do not import them directly.

See [CROWTHER-YORUBA-SOURCE-AUDIT.md](CROWTHER-YORUBA-SOURCE-AUDIT.md) for file checksum, page landmarks, extraction observations and release requirements.

The source is now available for the extraction and proofing work. The active translation catalogue remains free of YOR and OYCB until a corrected, verse-validated Crowther-line resource is ready.
 
## Import workflow and release gates

1. Acquire the full scan and record its exact source URL, file checksum, edition/title page, publication date, repository rights statement, and acquisition date.
2. Confirm that the selected 1900 witness is textually appropriate for the 1884 Crowther-line YOROLD catalogue record. Record edition differences; do not silently conflate the 1884 first complete edition with later revisions or the 1957 BFBS reprint (which used a 1909 OT and 1930 revised NT).
3. OCR page images while preserving Yoruba diacritics and historical spelling. Keep page coordinates and page-image references for audit.
4. Build a 66-book canonical map with source book names, chapter counts, and original printed verse numbering. Never infer missing chapters or verses from an English Bible.
5. Validate every chapter's verse sequence and count; flag headings, poetry, superscriptions, marginal notes, and footnotes separately from verse text.
6. Human-review OCR against page images, prioritising all uncertain diacritics, proper names, and verse boundaries. Automated similarity checks alone are insufficient.
7. Cross-check selected passages against the 1887 Emory NT witness where the edition relationship is confirmed. Treat differences as editorial evidence, not automatic correction.
8. Generate app-compatible JSON, provenance metadata, attribution, licence notice, and file hashes. Label the edition clearly as historical Crowther-line Yoruba; credit Thomas King for Matthew and John according to the 1884 title record.
9. Add tests for full canon coverage, chapter/verse integrity, diacritic preservation, source attribution, offline loading, and absence of any restricted Yoruba source.
10. Only then expose the edition in the translation selector and build an APK for device validation.

## Current status

- Restricted Yoruba editions YOR and OYCB have been removed from the Hybrid catalogue and packaged assets; Build #401 was confirmed by the user as Yoruba-free.
- Crowther-line YOROLD is a researched future resource, **not yet packaged**.
- Blocking dependency: obtain the complete source scan in a workspace where OCR and page-by-page verification can be performed.