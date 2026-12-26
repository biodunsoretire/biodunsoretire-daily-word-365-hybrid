# Crowther-line Yoruba scan: acquisition and OCR audit

## Acquired witness

- User-supplied file: `Bibeli_mimo copy.pdf`
- PDF pages: 977
- File size: 47,595,674 bytes
- SHA-256: `1d599ff4d2f8736d6a73a6b1320f2c18d9410c3c9d75f6191dd83a12325bc637`
- Title page: PDF page 6, *Bibeli Mimo tabi Majemu Lailai ati Titun*, London, British and Foreign Bible Society, 1900.
- Harvard library leaf: PDF page 7; gift dated 23 September 1910; printed note says "5000 reprinted 1908." Preserve this nuance: the title page is dated 1900, while the library leaf records a 1908 reprint statement.
- Contents: PDF page 8.
- Scripture begins: PDF page 10, Genesis 1.
- Final scripture page: PDF page 971, Revelation 22, printed page 966.
- Printer's colophon: PDF page 972, Richard Clay & Sons, Limited, London and Bungay.
- The PDF contains Google Books digitisation notices and a Harvard/British and Foreign Bible Society provenance leaf. Do not redistribute the scan itself as an app asset.

## Canonical structure checked against the printed contents page

The contents page lists 39 Old Testament books and 27 New Testament books. The chapter counts printed there sum to 929 OT chapters + 260 NT chapters = 1,189 chapters across 66 books. This is consistent with the standard Protestant canon. I inspected the page image (not OCR alone) to resolve the labels Rutu, I/II Awon Qba (Kings), and I/II Kronika (Chronicles), which were garbled or displaced in the extracted text. The research-only machine-readable book map is `src/data/crowther-yoruba-source-catalogue.json`. This is a contents-page check, not yet proof that every chapter is present and correctly transcribed in the body.

## Text extraction experiment

Using Poppler `pdftotext -raw` on the user-supplied PDF produced a text layer of approximately 4.9 MB, 55,200 lines and 866,255 whitespace-delimited tokens. The PDF has 969 non-empty text pages, including front matter and the printer's colophon. A review-index script was run against this exact checksum and produced 820 isolated chapter-heading candidates and 30,063 verse-start line candidates. Those counts are deliberately reported as candidates: the 820 chapter headings are fewer than the 1,189 chapters listed in the contents, so the index is not complete and must not be treated as a parsed canon.

Sampled locations and page-image checks:
- PDF page 10: Genesis 1; the opening book title and chapter heading are visibly present.
- PDF page 55: Genesis 50 concludes in the upper portion; the new book title **EKSODU** and `ORI 1` begin in the lower portion. This confirms that book boundaries can occur mid-page and must retain column/vertical-position provenance.
- PDF page 92: Exodus 40 concludes in the upper portion; **LEFITIKU** and `ORI 1` begin in the lower portion. This independently confirms a second mid-page book transition.
- PDF page 500: Psalm 119.
- PDF page 901: 2 Corinthians 9–10.
- PDF page 971: Revelation 22.

The source pages use two-column typography. Raw text extraction generally follows the column reading order, but the embedded OCR contains material errors in Yoruba characters, names, punctuation and verse numbers. A separate 300-dpi Tesseract pass on sample pages also misrecognised Yoruba diacritics and some verse numbers. Visual comparison confirms concrete errors: on PDF page 10 the scan clearly labels the verse beginning “Ki nwọn ki o si jẹ imọlẹ...” as verse 15, while the embedded text layer labels it 16 (duplicating the next verse's 16); on PDF page 11 the scan clearly labels “Ati olukuluku igi igbe...” as Genesis 2:5, while the embedded text layer labels it 6, then also labels the following verse 6. The first verse in a chapter is printed without a numeric label in these examples, so an importer must identify chapter starts rather than simply count OCR numbers. OCR output is therefore a working transcription only, not app-ready scripture.

## Reproducible review index

The repository contains `scripts/prepare-crowther-review.py`. Run it with Poppler installed:

```bash
python3 scripts/prepare-crowther-review.py "Bibeli_mimo copy.pdf" --out crowther-review
```

It creates a raw text extraction, a CSV of page/line chapter-heading and verse-start candidates, and a JSON audit containing the input checksum. It intentionally does not assign book IDs or repair OCR.

## Import decision

**Do not add the extracted text to the selectable translation catalogue yet.** First build a reproducible page/column/chapter/verse extraction pipeline and a human-review queue. Preserve the scan's historic spelling and diacritics; do not modernise, silently correct, or infer missing text.

Required validation before import:
1. Map all 66 printed book headings to stable app book IDs.
2. Detect and index every chapter heading (`ORI`) with source PDF page and printed page.
3. Split verse records while preserving source order and page/column provenance.
4. Compare OCR verse numbering and text against page images; flag ambiguous or missing verse numbers rather than guessing.
5. Review Yoruba diacritics, proper names, punctuation, poetry and paragraph boundaries.
6. Compare selected New Testament passages with the separately catalogued public-domain 1887 witness only as a collation aid; do not silently merge editions.
7. Validate each book's chapter count against the contents page, and every chapter's verse sequence against an independently checked reference.
8. Keep this edition separate from modern YOR/HelloAO and OYCB. The active app remains Yoruba-free until the Crowther-line resource passes review.

## Historical attribution

The title page of this 1900 witness names the BFBS publisher, not the translator. The historical 1884 bibliographic record attributes the Yoruba translation to Samuel A. Crowther except Matthew and John, translated by Thomas King, with David Hinderer as editor. Keep that distinction in the edition's attribution and verify the relationship between this 1900 printing and the 1884 edition before release.

## Reproducibility

The source PDF was analysed in the work session at `/mnt/data/Bibeli_mimo copy.pdf`. The exact file checksum above identifies this witness. The extracted text was kept as an analysis artifact and has not been committed as scripture data.

## Visually verified Old Testament book-opening landmarks

All entries below were checked against rendered page images of the checksum-identified source PDF. PDF page and printed page are separate references.

| Book | PDF page | Printed page | Opening position / note |
|---|---:|---:|---|
| Genesis | 10 | — | Chapter 1 |
| Exodus | 55 | — | Chapter 1, lower portion |
| Leviticus | 92 | — | Chapter 1, lower portion |
| Numbers | 119 | — | Chapter 1, lower portion |
| Deuteronomy | 158 | — | Chapter 1, top |
| Joshua | 190 | — | Chapter 1, top |
| Judges | 212 | 207 | Chapter 1, lower portion |
| Ruth | 234 | 229 | Chapter 1, lower portion |
| 1 Samuel | 237 | 232 | Chapter 1, lower portion |
| 2 Samuel | 266 | 261 | Chapter 1, lower portion |
| 1 Kings | 290 | 285 | Chapter 1, lower portion |
| 2 Kings | 317 | 312 | Chapter 1, lower portion |
| 1 Chronicles | 343 | 338 | Chapter 1, lower portion |
| 2 Chronicles | 370 | 885* | Chapter 1, top |
| Ezra | 400 | — | Chapter 1, top |
| Nehemiah | 409 | 404 | Chapter 1, lower portion |
| Esther | 422 | 417 | Chapter 1, lower portion |
| Job | 429 | — | Chapter 1, top |
| Psalms | 453 | — | Chapter 1; Psalms 1–4 begin on this page |
| Proverbs | 510 | 505 | Chapter 1, lower half; chapter 2 begins in right column |
| Ecclesiastes | 529 | 524 | Chapter 1, lower left; chapter 2, lower right |
| Song of Solomon | 536 | 531 | Chapters 1 and 2 begin in separate columns |
| Isaiah | 539 | 534 | Chapter 1, lower portion |
| Jeremiah | 582 | — | Chapter 1, top; chapter 2 in right column |
| Lamentations | 630 | 625 | Chapter 1, lower half |
| Ezekiel | 634 | 629 | Chapter 1, lower portion |
| Daniel | 678 | — | Chapter 1, top; chapter 2 in lower right column |
| Hosea | 691 | 686 | Chapter 1, lower half |
| Joel | 698 | 693 | Chapter 1, top |
| Amos | 700 | 695 | Chapter 1, lower half |
| Obadiah | 705 | 700 | Chapter 1, lower half |
| Nahum | 712 | 707 | Chapter 1, lower half |
| Habakkuk | 714 | 709 | Chapter 1, upper portion |
| Zephaniah | 716 | 711 | Chapter 1, upper portion |
| Haggai | 718 | 713 | Chapter 1, upper portion |
| Zechariah | 719 | 714 | Chapter 1, lower half |
| Malachi | 727 | 722 | Chapter 1, top |

*For 2 Chronicles, the preceding page is printed 884 and the next page is inferred as 885; the printed number on PDF page 370 itself is not clearly legible. A dash means no printed folio was legible in the inspected image.*

### Additional structural observations

- Psalms: PDF page 453 visibly contains `ORIN DAFIDI`, `IWE I`, and `ORIN 1`; Psalms 1–4 begin on that page. PDF page 454 (printed page 449) contains Psalms 5–7. Preserve the 150 chapter headings and poetic line/stanza layout; do not flatten poetry into prose.
- Lamentations: PDF page 631 (printed page 626) has the running header for chapter 2 and `ORI 2` in the left column.
- The scan uses two-column pages throughout much of the canon. Page/column/vertical position must be retained when reconstructing text. Chapter headings are structural boundaries, not paragraph markers.

## New Testament: Matthew opening visually verified

- PDF page 730 is the New Testament title page, headed **MAJÈMU TITUN**, with the 1900 BFBS imprint.
- PDF page 731 is a blank leaf.
- PDF page 732 is headed **IHIN RERE TI MATTEU.** and begins **ORI 1.** at the top of the left column. **ORI 2.** begins in the right column on the same page.
- The page image clearly shows the book heading and both chapter starts. The printed folio is not clearly legible in the rendered image, so no printed page number is asserted.
- Matthew's opening has now been visually verified. This is a page-layout landmark only; it does not validate the complete Matthew transcription or settle the historical translator attribution for this 1900 witness.


## Mark: New Testament opening visually verified

- PDF page 762, printed page 757: the final portion of Matthew concludes in the upper part of the page. A divider separates it from the new heading **IHIN-RERE TI MARKU.**
- **ORI 1.** begins in the lower left column; the chapter continues in the right column. The book heading, chapter heading and two-column reading order were checked directly against the rendered page image.
- This is an image-verified book-opening landmark only. The complete Mark transcription and verse sequence remain unvalidated.


## Luke: New Testament book opening visually verified

- PDF page 782 is headed **IHIN RERE TI LUKU.**
- **ORI 1.** begins at the top of the left column. The chapter continues in the right column; the visible opening includes verses 16 onward in that column.
- The book heading, chapter-one heading and two-column order were checked directly against the rendered page image.
- No printed folio is asserted from this image. This is an opening-layout check, not a complete Luke transcription or verse-sequence validation.

## John: New Testament book opening visually verified

- PDF page 814, printed page 809: the final portion of Luke concludes in the upper part of the page.
- A divider separates it from **IHIN RERE TI JOHANNU.** in the lower half.
- **ORI 1.** begins below the book heading in the lower left column; the chapter continues in the right column.
- The book heading, chapter-one start and two-column layout were confirmed from the page image. This does not validate the complete John transcription.

## Acts: New Testament book opening visually verified

- PDF page 839, printed page 834: the preceding Gospel text concludes in the upper portion.
- A divider separates it from **IṢE AWỌN APOSTELI.** (Acts), which begins in the lower half of the page.
- **ORI 1.** begins below the heading in the left column; the text continues in the right column.
- The printed folio, book heading and chapter-one start were visually confirmed. This remains a page-layout landmark only; the complete Acts transcription and verse sequence have not been audited.


## Romans: Pauline epistle opening visually verified

- PDF page 870, printed page 865: the end of Acts 28 occupies the upper portion.
- A divider separates it from **EPISTELI TI PAULU APOSTELI SI AWỌN ARA ROMU.**
- **ORI 1.** begins below the epistle heading in the lower left column; the text continues in the right column.
- The title, chapter-one heading, printed folio and page layout were checked directly against the rendered image. This is not a full Romans text audit.

## First Corinthians: Pauline epistle opening visually verified

- PDF page 883: the page is headed **EPISTELI IKINI TI PAULU APOSTELI SI AWỌN ARA KORINTI.**
- **ORI 1.** begins below the title in the left column; the chapter continues in the right column.
- The page image was checked directly. No printed folio is asserted from this image. This is an opening-layout landmark only, not a validation of the complete epistle transcription.


## Second Corinthians: Pauline epistle opening visually verified

- PDF page 896 is headed **EPISTELI KEJI TI PAULU APOSTELI** and **AWỌN ARA KORINTI.**
- **ORI 1.** begins below the epistle title at the top of the left column; the chapter continues in the right column.
- The title, chapter heading and two-column layout were checked directly against the page image. No printed folio is asserted from this image.

## Galatians: Pauline epistle opening visually verified

- PDF page 904, printed page 899: the end of 2 Corinthians appears in the upper portion.
- A divider separates it from **AWỌN ARA GALATIA.** in the lower half.
- **ORI 1.** begins below the title in the left column. The page image confirms the printed folio, title and chapter opening.

## Ephesians: Pauline epistle opening visually verified

- PDF page 909: **AWỌN ARA EFESU.** appears at the top of the page.
- **ORI 1.** begins below the title in the left column; **ORI 2.** begins lower in the right column.
- The heading and both chapter starts were checked against the page image. No printed folio is asserted.

## Philippians: Pauline epistle opening visually verified

- PDF page 913, printed page 908: the final portion of Ephesians concludes in the upper half.
- A divider separates it from **AWỌN ARA FILIPPI.** in the lower half.
- **ORI 1.** begins below the title in the left column. The book heading, chapter start and printed folio were checked visually.

## Colossians: Pauline epistle opening visually verified

- PDF page 917: **AWỌN ARA KOLOSSE.** appears at the top of the page.
- **ORI 1.** begins below the title in the left column; the text continues in the right column.
- The title, chapter-one start and two-column layout were checked directly against the page image. No printed folio is asserted.

## First Thessalonians: Pauline epistle opening visually verified

- PDF page 920 is headed **EPISTELI IKINI TI PAULU APOSTELI** and **AWỌN ARA TESSALONIKA.**
- **ORI 1.** begins below the title in the left column. **ORI 2.** begins in the lower left column on the same page.
- Both chapter starts and the two-column layout were checked against the page image. No printed folio is asserted.

These are visual checks of book/epistle headings and page structure only. They do not validate complete text, verse numbering or the entire chapter sequence of any of these epistles.


## Further New Testament openings checked against page images

The following are direct page-image checks of book/epistle headings and chapter-one starts. They are structural landmarks, not full-text or verse-sequence validation.

| Book / epistle | PDF page | Printed page | Image-checked position |
|---|---:|---:|---|
| 2 Thessalonians | 923 | — | Title and ORI 1 at top; ORI 2 begins in right column |
| 1 Timothy | 924 | 919 | Title and ORI 1 begin in lower portion |
| 2 Timothy | 928 | — | Title and ORI 1 begin in lower portion |
| Titus | 931 | — | Title and ORI 1 at top |
| Philemon | 932 | 927 | Title and opening text begin in lower portion |
| Hebrews | 933 | 928 | Title and ORI 1 begin in lower portion |
| James | 942 | 937 | Title and ORI 1 begin in lower portion |
| 1 Peter | 946 | — | Title and ORI 1 at top |
| 2 Peter | 949 | 944 | Title and ORI 1 begin in lower portion |
| 1 John | 952 | — | Title and ORI 1 at top |
| 3 John | 956 | — | Third epistle title and opening text at top; Jude begins lower on same page |
| Jude | 956 | — | Title and opening text begin in lower portion |
| Revelation | 957 | 952 | Title and ORI 1 begin in lower portion after Jude concludes |

Additional page observations:
- PDF page 924 shows the end of the preceding epistle above the 1 Timothy title and chapter-one opening.
- PDF page 928 shows the end of 1 Timothy above the 2 Timothy title and chapter-one opening.
- PDF page 932 shows the end of Titus above Philemon's title and opening.
- PDF page 933 shows the end of Philemon above Hebrews' title and chapter-one opening.
- PDF page 942 shows the end of Hebrews above James' title and chapter-one opening.
- PDF page 949 shows 1 Peter's conclusion above the 2 Peter title and chapter-one opening.
- PDF page 956 contains both 3 John and Jude, as separate epistle headings on the same page.
- PDF page 957 contains the end of Jude in the upper part and the Revelation title and chapter-one opening below it.

The image survey has not yet established the opening page for 2 John. PDF page 955 carries the running header **II. JOHANNU** and its text, but this inspection batch did not verify the beginning of that epistle. The 2 John opening remains an explicit page-location gap rather than an inferred one.


## Second John: opening visually verified (gap closed)

- PDF page 955, printed page 950.
- The upper portion of the page finishes the preceding text under the running header **II. JOHANNU**.
- A horizontal divider separates that text from the heading **EPISTELI EKEJI TI JOHANNU.**
- The Second John text begins below the title in the lower half of the page and continues in two columns.
- The page image confirms the title and opening text. The scan does not show a separate **ORI 1** heading here; do not insert one based on assumptions.
- This closes the previously recorded 2 John opening-page location gap. It is a page-structure observation only, not validation of every verse in the epistle.


## Jonah: opening visually verified

- PDF page 706, printed page 701.
- The preceding book's text ends in the upper portion of the page.
- A divider separates it from the heading **JONA.** in the lower half.
- **ORI 1.** begins below the Jonah title in the lower left column; the text continues in the right column.
- The title, chapter-one heading, page number and two-column layout were checked directly against the scan. This resolves the earlier uncertainty about Jonah's opening location.


## Full chapter inventory: first-book pilot and OCR method revision

The chapter inventory has now moved from isolated ORI heading extraction to a two-source page review method:

1. Capture each page's first four non-empty OCR lines as running-head candidates. The printed running heads frequently carry the book and chapter or chapter range, including where the OCR text layer fails to recognise an in-text ORI heading.
2. Retain isolated ORI heading candidates and verse-start candidates separately.
3. Compare those candidate locations with the scanned page image before marking a chapter as verified. OCR candidates alone never establish a chapter boundary.

### Genesis pilot (PDF pages 10–54)

- The 45-page Genesis body range was reviewed as a contact-sheet survey.
- The text-layer extractor found 40 isolated chapter-heading candidates in this range, but its apparent missing chapter numbers and misread digits show that this method is incomplete and sometimes wrong.
- The page images show running heads containing chapter labels/ranges and visible in-text chapter headings that the OCR extraction missed or corrupted. For example, the Genesis 2 page image shows ORI 2, while the embedded text layer misreads the heading as OEI 2 and mislabels the opening verse sequence in Genesis 2:5–6.
- Therefore, the earlier count of isolated headings must not be interpreted as the number of chapters present in the printed book. Genesis still requires chapter-by-chapter image verification before its inventory can be marked complete.

The review-index script now records up to the first four non-empty text-layer lines on every scripture page as page-header-candidate rows, in addition to its existing chapter-heading and verse-start candidates. This is a discovery aid only; all rows remain unverified until checked against page images.

**Current status:** no chapter in the 1,189-chapter inventory is being declared fully text-validated by this pilot. The work has improved the locator method, not yet produced a verified complete chapter inventory or a selectable Yoruba translation.


### Genesis running-head evidence captured page by page

A raw 45-page locator table has been committed as `docs/crowther-genesis-page-header-review.csv` for PDF pages 10–54. It preserves the first running-head text extracted from each page without silently correcting OCR. The table makes the OCR limitations visible: for example, page 11 reads `GENESISI 2, 8`, page 18 reads `GENESISI 12, 18. 18`, and page 43 reads `GENESISI 38, 89`. Those are raw strings, not accepted chapter references.

The contact-sheet image survey confirms that the printed running heads and in-text ORI headings are useful locators, but the extracted text is too noisy to build an authoritative chapter-to-page map automatically. The next review pass must compare each candidate against a high-resolution crop of the page header and the in-text chapter heading, recording separate evidence when the chapter begins mid-page or mid-column.

**Pilot result:** Genesis page-level raw evidence is now preserved; a complete 50-chapter verified location map has not yet been established. No scripture text has been imported or corrected.


### Genesis: visual running-head inventory completed for PDF pages 10–54

I generated enlarged header crops from the original scan and checked the running heads page by page. The visually transcribed record is in `docs/crowther-genesis-visual-running-heads.csv`. It covers all 45 Genesis body pages, including continuation pages, and deliberately distinguishes a printed chapter number in the running head from a verified in-text chapter start.

Examples of important corrections and cautions:
- PDF p11 visibly reads **GENESISI 2, 3**; the embedded text layer corrupts the second number.
- PDF p14 visibly reads **GENESISI 6, 7**, and the body visibly contains **ORI 6**.
- PDF p15 visibly reads **GENESISI 8, 9**, although the OCR chapter-heading scan finds neither heading on that page.
- PDF p20 visibly reads **GENESISI 15, 16**.
- PDF p38 visibly reads **GENESISI 33, 34**, and both ORI headings are detected in the text layer.
- PDF p43 visibly reads **GENESISI 38, 39**; the body contains the chapter 38 heading and the running head signals the later chapter.
- Pages 28, 36, 42 and 47 repeat the preceding chapter's running head and are recorded as continuation pages, not falsely counted as new chapters.

This is a verified *page-header inventory*, not yet a complete 50-row chapter-start register. A chapter number in a running head can refer to content carried over from a previous page, so the exact in-text start still needs to be located and checked. The source text remains untranscribed and unvalidated.

## Genesis: all 50 chapter starts visually verified

**Status update (supersedes the earlier Genesis-pilot statements above that said the 50-chapter map was still incomplete):** all 50 Genesis chapter openings have now been located and checked directly against the high-resolution page images of the checksum-identified 1900 scan. The complete register is committed at `docs/crowther-genesis-chapter-starts-verified.csv`.

The register contains exactly 50 unique chapter numbers (1–50), with no missing or duplicate chapter IDs. Each row records the PDF page, printed folio, column, approximate vertical region, visual-verification status and a short locator note. Several pages contain two chapter starts, and the register records both independently.

The final thirteen entries added in this review were checked as follows:

| Genesis chapter | PDF page | Printed folio | Column | Approximate position |
|---:|---:|---:|---|---|
| 38 | 43 | 38 | Left | Upper |
| 39 | 43 | 38 | Left | Lower |
| 40 | 44 | 39 | Right | Lower |
| 41 | 45 | 40 | Left | Lower |
| 42 | 46 | 41 | Right | Lower |
| 43 | 48 | 43 | Left | Upper-middle |
| 44 | 49 | 44 | Left | Middle |
| 45 | 50 | 45 | Left | Middle |
| 46 | 51 | 46 | Left | Upper-middle |
| 47 | 52 | 47 | Left | Middle |
| 48 | 53 | 48 | Left | Upper |
| 49 | 53 | 48 | Right | Lower |
| 50 | 54 | 49 | Right | Lower |

PDF page 42 was also inspected: it carries the continuation of Genesis 37 and does not contain a new ORI heading. PDF page 47 continues Genesis 42 and likewise has no new chapter heading. These negative checks help prevent false chapter-start assignments.

**Scope limitation:** this completes only the visual location register for the 50 Genesis chapter headings. It does not validate Genesis verse text, verse numbering, diacritics, punctuation, paragraph/poetry structure, or completeness of the OCR transcription. The Yoruba source remains research-only and must not be enabled or packaged as a selectable translation on the strength of this chapter map alone.

## Exodus: first 18 chapter starts visually indexed

The Exodus chapter-start review has begun using the same image-first method as the completed Genesis register. The first 18 chapter starts have been located in the original scan and recorded in `docs/exodus-chapter-starts-verified.csv`, with PDF page, printed folio, column and approximate vertical position.

Two chapters begin on the same page in this first segment (Exodus 5–6 on PDF page 59; Exodus 17–18 on PDF page 70). The scan's two-column layout is therefore retained in the register rather than reducing each chapter to a page number alone.

**Open typographic check:** PDF page 66 has a small chapter numeral in the running head and ORI heading that resembles an 8 at this rendering size, but the text immediately following is the opening of Exodus 13 (the consecration of the firstborn). The register provisionally identifies this as chapter 13 and explicitly flags the numeral for a second typographic check. This is not silently treated as certain from the OCR.

This is a partial structural inventory (18 of 40 Exodus chapters), not a verse transcription or a text-validation result. No extracted Yoruba text is being imported into the app.

## Exodus: chapter-start register completed (40 chapters)

**Status update (supersedes the preceding note that only the first 18 Exodus chapters had been indexed):** the scan-image survey now covers all 40 Exodus chapter openings. The complete page/column/position register is `docs/exodus-chapter-starts-verified.csv`.

The register contains 40 rows for chapter numbers 1–40, with no missing or duplicate chapter IDs. Each row records PDF page, printed folio, column and approximate vertical region. Multi-chapter pages are represented separately: chapters 5–6 (PDF p59), 17–18 (p70), 24–25 (p76), and 31–32 (p83). PDF p81 was checked as a continuation page within chapter 29; no new ORI heading was entered there.

**One explicit qualification:** on PDF page 66 (printed folio 61), the small running-head and ORI numeral is typographically ambiguous at the available scan rendering and resembles “18”. The chapter's opening wording and subject matter identify the passage as Exodus 13, so the register assigns chapter 13 but flags the numeral for a clearer crop/typographic recheck. This is a provisional chapter-number identification, not an OCR correction silently passed off as certain.

The 40-row inventory verifies structural locations only. It does not establish that all 40 chapters' verse text is complete or accurately transcribed, and it does not validate verse numbering, Yoruba diacritics, punctuation, paragraphing or poetry. The scan remains research-only; no scripture text has been added to the active app.

## Leviticus: all 27 chapter starts visually indexed

The page-image survey now covers all 27 Leviticus chapter openings. The complete register is `docs/leviticus-chapter-starts-verified.csv`. It records the PDF page, printed folio, column and approximate vertical position for every chapter.

The register contains 27 rows for chapter numbers 1–27, with no missing or duplicate chapter IDs. The book begins on PDF page 92 (printed folio 87), where **LEFITIKU** and ORI 1 appear in the lower left column. Leviticus concludes before the next book opening at PDF page 119.

Several pages contain two chapter starts and are recorded separately: chapters 2–3 (PDF p93), 9–10 (p99), and 17–18 (p108). Pages 103, 107 and 116 were checked as continuation pages; no new chapter opening was entered on those pages. Chapter 26 begins near the top of the left column on PDF p117, and chapter 27 begins in the lower left column on PDF p118.

**Scope limitation:** this is a structural chapter-location inventory only. It does not validate the completeness or accuracy of the Yoruba verse transcription, verse numbering, diacritics, punctuation, paragraph structure or poetry. No extracted scripture text has been imported into the active app; the Crowther-line edition remains research-only pending full text review.

## Numbers: all 36 chapter starts visually indexed

The scan-image survey now covers all 36 Numbers chapter openings. The complete register is `docs/numbers-chapter-starts-verified.csv`, recording PDF page, printed folio, column and approximate vertical region for each heading.

The register contains 36 entries for chapter numbers 1–36. Several pages contain multiple openings and are represented separately: chapters 6–7 (PDF p126), 9–10 (p130), 17–18 (p138), 19–20 (p140), and 23–24 (p144). The book title and ORI 1 were checked directly on PDF p119. The final chapter heading ORI 36 is visible on PDF p157, before the Deuteronomy title page at p158.

**Pagination note:** the printed folios in this scan are not fully sequential near the end of Numbers. The register preserves the folio printed on each page rather than calculating it from the PDF page number. For example, the scan visibly labels PDF p150 as folio 148, PDF p151 as folio 146, and PDF p157 as folio 151. These are source-printing anomalies, not corrections made by the audit.

**Scope limitation:** the inventory locates chapter headings only. It does not validate every verse, verse numbering, Yoruba diacritics, punctuation, poetry/paragraph structure or transcription completeness. No scripture text has been imported into the active app; the Crowther-line source remains research-only.

## Deuteronomy: all 34 chapter starts visually indexed

The scan-image survey now covers all 34 Deuteronomy chapter openings. The register is `docs/deuteronomy-chapter-starts-verified.csv`, with PDF page, printed folio, column and approximate vertical region for each start.

The first chapter begins on PDF p157, on the same page as the end of Numbers 36 and below the Deuteronomy title. The final chapter opening, Deuteronomy 34, is located on PDF p189. Multiple openings occur on shared pages, including chapters 18–19 (p175), 21–22 (p177), 23–24 (p179), and 26–27 (p181).

The Deuteronomy scan's printed folios run from 152 through 184 across the surveyed pages. The register records the printed folio visible on each page, not a computed page number.

**Scope limitation:** this is a structural chapter-opening inventory only. It does not validate verse-by-verse transcription, verse numbering, Yoruba diacritics, punctuation, poetry/paragraph structure or completeness. The Crowther-line text remains research-only and has not been imported into the active app.

## Joshua: all 24 chapter starts visually indexed

The scan-image survey now covers all 24 Joshua chapter openings. The register is `docs/joshua-chapter-starts-verified.csv`, recording PDF page, printed folio, column and approximate vertical region for each chapter start.

The register contains 24 entries for chapter numbers 1–24, with no missing or duplicate chapter IDs. Joshua opens on PDF p190 (printed folio 185), following the title and IWE JOSUA. Two chapters share PDF p192 (chapters 3 and 4), p204 (chapters 16 and 17), and p207 (chapters 20 and 21). Chapter 22 begins on PDF p209; p208 was checked as a continuation page. Chapters 23 and 24 begin on PDF p210 and p211 respectively. The survey used page images across PDF pp190–211, with enlarged checks of the shared-opening pages p192, p204 and p207.

**Scope limitation:** this is a structural chapter-opening inventory only. It does not validate verse-by-verse transcription, verse numbering, Yoruba diacritics, punctuation, poetry/paragraph structure or completeness. No scripture text has been imported into the active app; the Crowther-line source remains research-only.
## Judges: all 21 chapter starts visually indexed

The scan-image survey covers all 21 Judges chapter openings. The register is `docs/judges-chapter-starts-verified.csv`, recording PDF page, printed folio, column and approximate vertical region for each chapter start.

The register contains 21 entries for chapter numbers 1–21, with no missing or duplicate chapter IDs. Judges begins on PDF p212 (printed folio 207). Multiple chapter openings share pages: chapters 10–11 on PDF p223, chapters 12–13 on p225, chapters 15–16 on p227, and chapters 17–18 on p229. PDF p220 was checked as a continuation page before chapter 9 begins on p221. The final chapter, Judges 21, begins on PDF p233 (printed folio 228).

**Scope limitation:** this is a structural chapter-opening inventory only. It does not validate verse-by-verse transcription, verse numbering, Yoruba diacritics, punctuation, poetry/paragraph structure or completeness. No scripture text has been imported into the active app; the Crowther-line source remains research-only.
## Ruth: all 4 chapter starts visually indexed

The scan-image survey covers all four Ruth chapter openings. The register is `docs/ruth-chapter-starts-verified.csv`, recording PDF page, printed folio, column and approximate vertical region.

The register contains four entries for chapter numbers 1–4, with no missing or duplicate chapter IDs. Ruth 1 begins on PDF p234 (printed folio 229), Ruth 2 on p235 (folio 230), and Ruth 3 and 4 share PDF p236 (folio 231), in the left and right columns respectively.

**Scope limitation:** this is a structural chapter-opening inventory only. It does not validate verse-by-verse transcription, verse numbering, Yoruba diacritics, punctuation, poetry/paragraph structure or completeness. No scripture text has been imported into the active app; the Crowther-line source remains research-only.
## 1 Samuel: all 31 chapter starts visually indexed

The scan-image survey covers all 31 chapter openings. The register is `docs/1-samuel-chapter-starts-verified.csv`, recording PDF page, printed folio, column and approximate vertical region.

The register contains 31 entries for chapter numbers 1–31, with no missing or duplicate chapter IDs. The book begins on PDF p237 (printed folio 232). Multiple openings share pages: chapters 5–6 (p241), 8–9 (p243), 11–12 (p246), 19–20 (p255), 21–22 (p257), and 29–30 (p264). PDF p244 and p249 were checked as continuation pages between chapter-opening landmarks. Chapter 31 begins on PDF p265 (printed folio 260).

**Scope limitation:** this is a structural chapter-opening inventory only. It does not validate verse-by-verse transcription, verse numbering, Yoruba diacritics, punctuation, poetry/paragraph structure or completeness. No scripture text has been imported into the active app; the Crowther-line source remains research-only.
## 2 Samuel: all 24 chapter starts visually indexed

The scan-image survey covers all 24 chapter openings. The register is `docs/2-samuel-chapter-starts-verified.csv`, recording PDF page, printed folio, column and approximate vertical region.

The register contains 24 entries for chapter numbers 1–24, with no missing or duplicate chapter IDs. The book begins on PDF p266 (printed folio 261). Multiple openings share a page: chapters 6–7 and 10–11 both share their respective pages (p271 and p274). PDF p277 and p284 were checked as continuation pages; chapter 14 begins on p278 and chapter 20 on p285. Chapter 24 begins on PDF p289 (printed folio 284).

**Scope limitation:** this is a structural chapter-opening inventory only. It does not validate verse-by-verse transcription, verse numbering, Yoruba diacritics, punctuation, poetry/paragraph structure or completeness. No scripture text has been imported into the active app; the Crowther-line source remains research-only.
## 1 Kings: all 22 chapter starts visually indexed

The scan-image survey covers all 22 chapter openings. The register is `docs/1-kings-chapter-starts-verified.csv`, recording PDF page, printed folio, column and approximate vertical region.

The register contains 22 entries for chapter numbers 1–22, with no missing or duplicate chapter IDs. The book begins on PDF p290 (printed folio 285). Chapters 17 and 18 begin in opposite columns on the same page (PDF p310). The gap between chapters 8 and 9 was checked: PDF pp299–300 are continuations, with chapter 9 beginning on p301. PDF p306 continues chapter 13; chapter 14 begins on p307. Chapter 22 begins on PDF p315 (printed folio 310).

**Scope limitation:** this is a structural chapter-opening inventory only. It does not validate verse-by-verse transcription, verse numbering, Yoruba diacritics, punctuation, poetry/paragraph structure or completeness. No scripture text has been imported into the active app; the Crowther-line source remains research-only.
## 2 Kings: all 25 chapter starts visually indexed

The scan-image survey covers all 25 chapter openings. The register is `docs/2-kings-chapter-starts-verified.csv`, recording PDF page, printed folio, column and approximate vertical region.

The register contains 25 entries for chapter numbers 1–25, with no missing or duplicate chapter IDs. The book begins on PDF p317 (printed folio 312). Chapters 16 and 17 begin in opposite columns on PDF p333; chapters 20 and 21 begin in opposite columns on p338. PDF p323 was checked as a continuation before chapter 7 begins on p324. Chapter 25 begins on PDF p342 (printed folio 337).

**Scope limitation:** this is a structural chapter-opening inventory only. It does not validate verse-by-verse transcription, verse numbering, Yoruba diacritics, punctuation, poetry/paragraph structure or completeness. No scripture text has been imported into the active app; the Crowther-line source remains research-only.
## 1 Chronicles: all 29 chapter starts visually indexed

The scan-image survey covers all 29 chapter openings. The register is `docs/1-chronicles-chapter-starts-verified.csv`, recording PDF page, column and approximate vertical region, with printed folios where transcribed.

The register contains 29 entries for chapter numbers 1–29, with no missing or duplicate chapter IDs. The book begins on PDF p343. Multiple openings share pages: chapters 3–4 (p346), 13–14 (p356), 18–19 (p360), 20–21 (p361), and 28–29 (p368). The scan's printed foliation is irregular in this section; uncertain folio values are deliberately left blank rather than inferred. The PDF page and visual chapter heading are the controlling locator.

**Scope limitation:** this is a structural chapter-opening inventory only. It does not validate verse-by-verse transcription, verse numbering, Yoruba diacritics, punctuation, poetry/paragraph structure or completeness. No scripture text has been imported into the active app; the Crowther-line source remains research-only.
## 2 Chronicles: all 36 chapter starts visually indexed

The scan-image survey covers all 36 chapter openings. The register is `docs/2-chronicles-chapter-starts-verified.csv`, recording PDF page, column, approximate vertical region and printed folio where present.

The register contains 36 entries for chapter numbers 1–36, with no missing or duplicate chapter IDs. The book opens on PDF p370 and ends with chapter 36 beginning on PDF p399. Multiple chapter openings share pages: chapters 4–5 (p372), 11–12 (p378), 14–15 (p380), 16–17 (p381), 19–20 (p383), 21–22 (p385), and 27–28 (p390). PDF p384 is a continuation page, not a new chapter opening. Printed folios run from 366 on PDF p371 through 394 on PDF p399; the opening page p370 has no printed folio.

**Scope limitation:** this is a structural chapter-opening inventory only. It does not validate verse-by-verse transcription, verse numbering, Yoruba diacritics, punctuation, poetry/paragraph structure or completeness. No scripture text has been imported into the active app; the Crowther-line source remains research-only.


## Ezra: all ten chapter openings visually verified

The user-supplied 1900 scan was rendered and inspected directly for PDF pages 400–409. Ezra's ten chapter starts are recorded in `docs/ezra-chapter-starts-verified.csv`.

| Chapter | PDF page | Printed folio | Position |
|---:|---:|---:|---|
| 1 | 400 | — | Upper-left column |
| 2 | 400 | — | Upper-right column |
| 3 | 402 | 397 | Upper-left column |
| 4 | 402 | 397 | Right column, middle |
| 5 | 403 | 398 | Upper-right column |
| 6 | 404 | 399 | Lower-left column |
| 7 | 405 | 400 | Left column, middle |
| 8 | 406 | 401 | Upper-left column |
| 9 | 407 | 402 | Lower-left column |
| 10 | 408 | 403 | Upper-left column |

All ten chapter headings (`ORI 1` through `ORI 10`) were checked against the rendered page images. Chapters 1–2 share PDF page 400; chapters 3–4 share PDF page 402. PDF page 409 begins Nehemiah and was inspected as the following-book boundary. A dash means the printed folio was not legible/visible on the relevant page image.

This register validates chapter-opening locations only. It does not validate the complete Ezra text, individual verse numbering, or transcription accuracy.


## Nehemiah: all 13 chapter openings visually verified

The user-supplied 1900 scan was rendered and inspected directly for PDF pages 409–421. Nehemiah's thirteen chapter starts are recorded in `docs/nehemiah-chapter-starts-verified.csv`.

| Chapter | PDF page | Printed folio | Position |
|---:|---:|---:|---|
| 1 | 409 | 404 | Lower-left column |
| 2 | 409 | 404 | Lower-right column |
| 3 | 410 | 405 | Lower-right column |
| 4 | 411 | 406 | Lower-right column |
| 5 | 412 | 407 | Right column, middle |
| 6 | 413 | 408 | Lower-left column |
| 7 | 414 | 409 | Upper-left column |
| 8 | 415 | 410 | Right column, middle |
| 9 | 416 | 411 | Lower-left column |
| 10 | 418 | 413 | Upper-left column |
| 11 | 418 | 413 | Lower-right column |
| 12 | 419 | 414 | Lower-right column |
| 13 | 421 | 416 | Lower-left column |

All thirteen chapter headings (`ORI 1` through `ORI 13`) were checked against rendered page images. Chapters 1–2 share PDF page 409; chapters 10–11 share PDF page 418. PDF page 420 was checked as a continuation of chapter 12, not a new chapter opening. The printed folios are transcribed from the scan's page headers.

This register validates chapter-opening locations only. It does not validate the complete Nehemiah text, individual verse numbering, or transcription accuracy.


## Esther: all ten chapter openings visually verified

The user-supplied 1900 scan was rendered and inspected directly for PDF pages 422–428. Esther's ten chapter starts are recorded in `docs/esther-chapter-starts-verified.csv`.

| Chapter | PDF page | Printed folio | Position |
|---:|---:|---:|---|
| 1 | 422 | 417 | Lower-left column |
| 2 | 423 | 418 | Left column, middle |
| 3 | 424 | 419 | Left column, middle |
| 4 | 424 | 419 | Right column, middle |
| 5 | 425 | 420 | Lower-left column |
| 6 | 425 | 420 | Lower-right column |
| 7 | 426 | 421 | Upper-right column |
| 8 | 426 | 421 | Lower-right column |
| 9 | 427 | 422 | Right column, middle |
| 10 | 428 | 423 | Lower-right column |

All ten chapter headings (`ORI 1` through `ORI 10`) were checked against rendered page images. Chapters 3–4 share PDF page 424; chapters 5–6 share p425; chapters 7–8 share p426. The chapter 1 opening appears below the centered ESTERI title on p422.

This register validates chapter-opening locations only. It does not validate the complete Esther text, individual verse numbering, or transcription accuracy.


## Job: all 42 chapter openings visually verified

The user-supplied 1900 scan was rendered and inspected directly for PDF pages 429–452. Job's 42 chapter starts are recorded in `docs/job-chapter-starts-verified.csv`.

| Chapter | PDF page | Printed folio | Position |
|---:|---:|---:|---|
| 1 | 429 | — | Upper-left column |
| 2 | 430 | 425 | Upper-left column |
| 3 | 430 | 425 | Lower-left column |
| 4 | 431 | 426 | Left column, middle |
| 5 | 431 | 426 | Upper-right column |
| 6 | 432 | 427 | Left column, middle |
| 7 | 432 | 427 | Lower-right column |
| 8 | 433 | 428 | Lower-left column |
| 9 | 433 | 428 | Lower-right column |
| 10 | 434 | 429 | Lower-left column |
| 11 | 434 | 429 | Lower-right column |
| 12 | 435 | 430 | Lower-left column |
| 13 | 435 | 430 | Lower-right column |
| 14 | 436 | 431 | Upper-right column |
| 15 | 437 | 432 | Upper-left column |
| 16 | 437 | 432 | Right column, middle |
| 17 | 438 | 433 | Left column, middle |
| 18 | 438 | 433 | Upper-right column |
| 19 | 438 | 433 | Lower-right column |
| 20 | 439 | 434 | Right column, middle |
| 21 | 440 | 435 | Lower-left column |
| 22 | 440 | 435 | Lower-right column |
| 23 | 441 | 436 | Upper-right column |
| 24 | 441 | 436 | Lower-right column |
| 25 | 442 | 437 | Upper-right column |
| 26 | 442 | 437 | Right column, middle |
| 27 | 442 | 437 | Lower-right column |
| 28 | 443 | 438 | Lower-left column |
| 29 | 444 | 439 | Upper-left column |
| 30 | 444 | 439 | Upper-right column |
| 31 | 445 | 440 | Left column, middle |
| 32 | 446 | 441 | Lower-left column |
| 33 | 446 | 441 | Upper-right column |
| 34 | 447 | 442 | Lower-left column |
| 35 | 448 | 443 | Upper-left column |
| 36 | 448 | 443 | Lower-left column |
| 37 | 449 | 444 | Left column, middle |
| 38 | 449 | 444 | Right column, middle |
| 39 | 450 | 445 | Upper-right column |
| 40 | 451 | 446 | Upper-left column |
| 41 | 451 | 446 | Upper-right column |
| 42 | 452 | 447 | Lower-left column |

All 42 chapter headings (`ORI 1` through `ORI 42`) were checked against rendered page images. Multiple chapter openings share pages: 2–3 (p430), 4–5 (p431), 6–7 (p432), 8–9 (p433), 10–11 (p434), 12–13 (p435), 15–16 (p437), 17–19 (p438), 21–22 (p440), 23–24 (p441), 25–27 (p442), 29–30 (p444), 32–33 (p446), 35–36 (p448), 37–38 (p449), and 40–41 (p451). The opening page p429 has no legible printed folio in the scan; it is left blank rather than inferred.

This register validates chapter-opening locations only. It does not validate the complete Job text, individual verse numbering, or transcription accuracy.


## Psalms: all 150 chapter openings visually verified

The user-supplied 1900 scan was rendered and inspected across PDF pages 453–510. All 150 chapter headings (`ORIN 1` through `ORIN 150`) were located and recorded in `docs/psalms-chapter-starts-verified.csv`. The register records PDF page, printed folio where visible, column, and approximate vertical region.

Psalms begins on PDF page 453. The first opening page has no printed folio visible; from PDF page 454 onward, the printed folio is recorded. Psalm 119 is unusually long and spans multiple scanned pages; its opening is on PDF page 499 (printed folio 494). Psalms 150 begins on PDF page 509 and continues onto PDF page 510. The next book begins after that continuation.

The page-level visual survey shows many shared-page starts, including four Psalms on PDF page 453, four on page 456, four on page 457, and up to seven short psalms on page 503. OCR was used only as an aid to locating headings; OCR misreads and missed headings were checked against the rendered page images and corrected in the register.

This register validates chapter-opening locations only. It does not validate the complete Psalms text, individual verse numbering, poetic lineation, or transcription accuracy.


## Proverbs: all 31 chapter openings visually verified

The user-supplied 1900 scan was rendered and inspected directly for PDF pages 510–528. The 31 chapter headings (`ORI 1` through `ORI 31`) were checked against the page images. Their locations are recorded in `docs/proverbs-chapter-starts-verified.csv`.

| Chapter | PDF page | Printed folio | Position |
|---:|---:|---:|---|
| 1 | 510 | 505 | Left column, middle |
| 2 | 510 | 505 | Lower-right column |
| 3 | 511 | 506 | Lower-left column |
| 4 | 512 | 507 | Upper-left column |
| 5 | 512 | 507 | Right column, middle |
| 6 | 513 | 508 | Left column, middle |
| 7 | 513 | 508 | Lower-right column |
| 8 | 514 | 509 | Lower-left column |
| 9 | 515 | 510 | Left column, middle |
| 10 | 515 | 510 | Upper-right column |
| 11 | 516 | 511 | Left column, middle |
| 12 | 516 | 511 | Lower-right column |
| 13 | 517 | 512 | Lower-left column |
| 14 | 518 | 513 | Upper-left column |
| 15 | 518 | 513 | Lower-right column |
| 16 | 519 | 514 | Lower-left column |
| 17 | 520 | 515 | Left column, middle |
| 18 | 520 | 515 | Right column, middle |
| 19 | 521 | 516 | Left column, middle |
| 20 | 521 | 516 | Lower-right column |
| 21 | 522 | 517 | Lower-left column |
| 22 | 523 | 518 | Upper-left column |
| 23 | 523 | 518 | Upper-right column |
| 24 | 524 | 519 | Lower-left column |
| 25 | 525 | 520 | Left column, middle |
| 26 | 525 | 520 | Right column, middle |
| 27 | 526 | 521 | Lower-left column |
| 28 | 526 | 521 | Lower-right column |
| 29 | 527 | 522 | Upper-right column |
| 30 | 528 | 523 | Upper-left column |
| 31 | 528 | 523 | Lower-right column |

Multiple chapter openings share pages: 1–2 (p510), 4–5 (p512), 6–7 (p513), 9–10 (p515), 11–12 (p516), 14–15 (p518), 17–18 (p520), 19–20 (p521), 22–23 (p523), 25–26 (p525), and 27–28 (p526). The Proverbs title and chapter 1 appear on the same scan page. This register validates chapter-opening locations only; it does not validate the complete text, verse numbering, or transcription accuracy.


## Ecclesiastes: all 12 chapter openings visually verified

The 1900 scan was rendered and inspected directly for PDF pages 529–535. All 12 chapter headings (`ORI 1` through `ORI 12`) were checked against the page images. Their locations are recorded in `docs/ecclesiastes-chapter-starts-verified.csv`.

| Chapter | PDF page | Printed folio | Position |
|---:|---:|---:|---|
| 1 | 529 | 524 | Lower-left column, below book title |
| 2 | 530 | 525 | Left column, middle |
| 3 | 530 | 525 | Lower-right column |
| 4 | 531 | 526 | Upper-right column |
| 5 | 532 | 527 | Upper-left column |
| 6 | 532 | 527 | Right column, middle |
| 7 | 532 | 527 | Lower-right column |
| 8 | 533 | 528 | Right column, middle |
| 9 | 534 | 529 | Lower-left column |
| 10 | 534 | 529 | Lower-right column |
| 11 | 535 | 530 | Lower-left column |
| 12 | 535 | 530 | Upper-right column |

Multiple chapter openings share pages: 2–3 (p530), 5–7 (p532), 9–10 (p534), and 11–12 (p535). Chapter 1 begins on the same page as the Ecclesiastes title, below the heading. The printed folio on p529 is 524 because the preceding book's text occupies the upper portion of that scan page. This register validates chapter-opening locations only, not complete text, verse numbering, or transcription accuracy.


## Song of Solomon: all 8 chapter openings visually verified

The 1900 scan was rendered and inspected directly for PDF pages 536–539. All eight chapter headings (`ORI 1` through `ORI 8`) were checked against the page images. Their locations are recorded in `docs/song-of-solomon-chapter-starts-verified.csv`.

| Chapter | PDF page | Printed folio | Position |
|---:|---:|---:|---|
| 1 | 536 | 531 | Lower-left column, below book title |
| 2 | 536 | 531 | Lower-right column |
| 3 | 537 | 532 | Lower-left column |
| 4 | 537 | 532 | Upper-right column |
| 5 | 537 | 532 | Lower-right column |
| 6 | 538 | 533 | Lower-left column |
| 7 | 538 | 533 | Lower-right column |
| 8 | 539 | 534 | Left column, below upper continuation text |

Multiple chapter openings share pages: 1–2 (p536), 3–5 (p537), and 6–7 (p538). Chapter 1 begins below the book title, while the preceding book's final verses remain at the top of p536. Chapter 8 is the final chapter and appears on p539 before the Isaiah title and opening. This register validates chapter-opening locations only, not the complete text, verse numbering, or transcription accuracy.


## Isaiah: all 66 chapter openings visually verified

The 1900 scan was rendered and inspected directly across PDF pages 539–580. All 66 chapter headings (`ORI 1` through `ORI 66`) were located and recorded in `docs/isaiah-chapter-starts-verified.csv`. The register records PDF page, printed folio, column, approximate vertical region, and visual verification status.

Isaiah begins on PDF page 539 (printed folio 534), below the final Song of Solomon material on that page. Isaiah's final chapter, ORI 66, begins on PDF page 580 (printed folio 575). The book's chapter-opening register contains 66 rows, 66 unique chapter numbers, and no missing or duplicate chapter IDs.

Several chapter openings share a scan page, including 4–5 (p542), 6–7 (p543), 9–10 (p545), 12–13 (p547), 16–19 (p550), 20–21 (p551), 22–23 (p552), 25–26 (p554), 27–28 (p555), 31–32 (p558), 34–35 (p560), 36–37 (p561), 39–40 (p563), 46–47 (p569), 48–49 (p570), 52–53 (p573), 54–55 (p574), 56–57 (p575), 58–59 (p576), 61–62 (p578), 63–64 (p579), and 65–66 (p580). These shared-page cases were checked against the page images rather than inferred from OCR alone.

This register validates chapter-opening locations only. It does not validate the complete Isaiah text, individual verse numbering, or transcription accuracy.



## Lamentations: all 5 chapter openings visually verified

The 1900 scan was rendered and inspected directly across PDF pages 630–634. All five chapter headings (`ORI 1` through `ORI 5`) were checked against the page images and recorded in `docs/lamentations-chapter-starts-verified.csv`.

Lamentations begins on PDF page 630 (printed folio 625), below the continuation of Jeremiah. Its final chapter, `ORI 5`, begins on PDF page 634 (printed folio 629); the Ezekiel title follows lower on that page. The register contains five rows, five unique chapter numbers, and no missing or duplicate chapter IDs.

This register validates chapter-opening locations only. It does not validate the complete Lamentations text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.


## Ezekiel: 48 chapter openings registered

The 1900 scan was rendered and inspected directly across PDF pages 634–676. The 48 chapter headings (`ORI 1` through `ORI 48`) were checked against the page images and recorded in `docs/ezekiel-chapter-starts-verified.csv`. The register contains 48 rows and 48 unique chapter numbers. Printed folios in this range run from 629 to 671 (PDF page minus five).

Multiple chapter openings share scan pages, including 2–3 (p635), 5–6 (p637), 9–10 (p640), 11–12 (p641), 15–16 (p644), 25–26 (p654), 31–32 (p660), 35–36 (p664), 37–38 (p666), 43–44 (p672), and 45–46 (p674). Ezekiel begins on p634 immediately after the Lamentations ending on the same page; its final chapter begins on p676, with continuation on p677.

This register validates chapter-opening locations only. It does not validate the complete Ezekiel text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.


## Daniel: all 12 chapter openings visually verified

The 1900 scan was rendered and inspected directly across PDF pages 678–691. All 12 chapter headings (`ORI 1` through `ORI 12`) were checked against the page images and recorded in `docs/daniel-chapter-starts-verified.csv`. The register contains 12 rows, 12 unique chapter numbers, and no missing or duplicate chapter IDs. Daniel begins on PDF page 678 (printed folio 673), below the book title; chapter 12 begins on PDF page 690 (printed folio 685) and continues onto PDF page 691 before the Hosea title.

Chapter 2 begins on the same page as chapter 1 (p678). The remaining chapter openings are on p680 (3), p681 (4), p683 (5), p684 (6), p685 (7), p686 (8), p687 (9), p688 (10), p689 (11), and p690 (12). The intervening pages contain chapter continuations; chapter locations were checked against the printed `ORI` headings in the page images.

This register validates chapter-opening locations only. It does not validate the complete Daniel text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.


## Hosea: all 14 chapter openings visually verified

The 1900 scan was rendered and inspected directly across PDF pages 691–697. All 14 chapter headings (`ORI 1` through `ORI 14`) were checked against the page images and recorded in `docs/hosea-chapter-starts-verified.csv`. The register contains 14 rows, 14 unique chapter numbers, and no missing or duplicate chapter IDs. Hosea begins on PDF page 691 (printed folio 686), below the continuation of Daniel; chapter 14 begins on PDF page 697 (printed folio 692). Joel follows on PDF page 698.

Multiple chapter openings share pages: 2–4 (p692), 6–8 (p694), 9–10 (p695), and 11–12 (p696). Chapter 1 begins below the Hosea title on p691; chapter 5 begins in the right column of p693, and chapters 13–14 share p697. All locations were checked against the printed `ORI` headings in the page images.

This register validates chapter-opening locations only. It does not validate the complete Hosea text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.


## Joel: all 3 chapter openings visually verified

The 1900 scan was rendered and inspected directly across PDF pages 698–699. All three chapter headings (`ORI 1` through `ORI 3`) were checked against the page images and recorded in `docs/joel-chapter-starts-verified.csv`. The register contains three rows, three unique chapter numbers, and no missing or duplicate chapter IDs. Joel begins on PDF page 698 (printed folio 693), below the Joel title; chapters 1 and 2 both begin on p698. Chapter 3 begins on p699 (printed folio 694). Amos begins on PDF page 700.

This register validates chapter-opening locations only. It does not validate the complete Joel text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.


## Amos: all 9 chapter openings visually verified

The 1900 scan was rendered and inspected directly across PDF pages 700–705. All nine chapter headings (`ORI 1` through `ORI 9`) were checked against the page images and recorded in `docs/amos-chapter-starts-verified.csv`. The register contains nine rows, nine unique chapter numbers, and no missing or duplicate chapter IDs. Amos begins on PDF page 700 (printed folio 695), below the book title; chapter 9 begins on PDF page 705 (printed folio 700). Obadiah follows on the same page below the Amos text.

Multiple chapter openings share pages: 2–3 (p701), 4–5 (p702), and 7–8 (p704). Chapter 6 begins on p703 and chapter 9 on p705. All locations were checked against the printed `ORI` headings in the page images.

This register validates chapter-opening locations only. It does not validate the complete Amos text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.


## Obadiah: single chapter opening visually verified

Obadiah is a one-chapter book in this scan. Its opening was checked directly on PDF page 705 (printed folio 700), in the lower half of the page beneath the `OBADIAH` title. Unlike multi-chapter books in this edition, no separate `ORI 1` heading is printed; the chapter begins with the first verse immediately below the title. The page continues with the end of Amos above. The register is recorded in `docs/obadiah-chapter-starts-verified.csv` and contains one chapter row.

This register validates the chapter opening location only. It does not validate the complete Obadiah text, verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.


## Jonah: all 4 chapter openings visually verified

The 1900 scan was rendered and inspected directly across PDF pages 706–707. All four chapter headings (`ORI 1` through `ORI 4`) were checked against the page images and recorded in `docs/jonah-chapter-starts-verified.csv`. The register contains four rows, four unique chapter numbers, and no missing or duplicate chapter IDs. Jonah begins on PDF page 706 (printed folio 701), below the `JONA` title; chapter 1 begins in the lower-left column. Chapters 2, 3, and 4 all begin in the right column of PDF page 707 (printed folio 702), in upper, middle, and lower positions respectively. Micah begins on PDF page 708.

This register validates chapter-opening locations only. It does not validate the complete Jonah text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.


## Micah: all 7 chapter openings visually verified

The 1900 scan was rendered and inspected directly across PDF pages 708–711. All seven chapter headings (`ORI 1` through `ORI 7`) were checked against the page images and recorded in `docs/micah-chapter-starts-verified.csv`. The register contains seven rows, seven unique chapter numbers, and no missing or duplicate chapter IDs. Micah begins on PDF page 708 beneath the `MIKA` title; chapter 1 begins in the lower-left column. Chapters 2–4 begin on PDF page 709; chapter 5 begins on p710; chapters 6–7 begin on p711. Nahum begins on PDF page 712.

The printed folio on PDF p708 appears as `708`, while the next pages are numbered 704, 705, and 706. This visible pagination discontinuity is preserved in the register rather than silently normalised. All chapter positions were checked against the printed `ORI` headings in the page images.

This register validates chapter-opening locations only. It does not validate the complete Micah text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.


## Nahum: all 3 chapter openings visually verified

The 1900 scan was rendered and inspected directly on PDF pages 712–713. All three chapter headings (`ORI 1` through `ORI 3`) were checked against the page images and recorded in `docs/nahum-chapter-starts-verified.csv`. The register contains three rows, three unique chapter numbers, and no missing or duplicate chapter IDs. Nahum begins on PDF page 712 (printed folio 707), below the `NAHUMU` title; chapter 1 begins in the lower-left column and chapter 2 in the upper-right column of that page. Chapter 3 begins in the lower-left column of PDF page 713 (printed folio 708).

This register validates chapter-opening locations only. It does not validate the complete Nahum text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.

## Habakkuk: all 3 chapter openings visually verified

The 1900 scan was rendered and inspected directly on PDF pages 714–715. All three chapter headings (`ORI 1` through `ORI 3`) were checked against the page images and recorded in `docs/habakkuk-chapter-starts-verified.csv`. The register contains three rows, three unique chapter numbers, and no missing or duplicate chapter IDs. Habakkuk begins on PDF page 714 (printed folio 709), below the `HABAKKUKU` title; chapter 1 begins in the upper-left column and chapter 2 in the lower-right column of that page. Chapter 3 begins in the lower-left column of PDF page 715 (printed folio 710), while chapter 2 continues above. Zephaniah begins on PDF page 716.

This register validates chapter-opening locations only. It does not validate the complete Habakkuk text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.

## Zephaniah: all 3 chapter openings visually verified

The 1900 scan was rendered and inspected directly on PDF pages 716–717. All three chapter headings (`ORI 1` through `ORI 3`) were checked against the page images and recorded in `docs/zephaniah-chapter-starts-verified.csv`. The register contains three rows, three unique chapter numbers, and no missing or duplicate chapter IDs. Zephaniah begins on PDF page 716 (printed folio 711), below the `SEFANIAH` title; chapter 1 begins in the upper-left column and chapter 2 in the lower-right column of that page. Chapter 3 begins in the lower-left column of PDF page 717 (printed folio 712). Haggai begins on PDF page 718.

This register validates chapter-opening locations only. It does not validate the complete Zephaniah text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.

## Haggai: all 2 chapter openings visually verified

The 1900 scan was rendered and inspected directly on PDF page 718. Both chapter headings (`ORI 1` and `ORI 2`) were checked against the page image and recorded in `docs/haggai-chapter-starts-verified.csv`. The register contains two rows, two unique chapter numbers, and no missing or duplicate chapter IDs. Haggai begins on PDF page 718 (printed folio 713), below the `HAGGAI` title; chapter 1 begins in the upper-left column and chapter 2 in the upper-right column on the same page. Zechariah begins on PDF page 719.

This register validates chapter-opening locations only. It does not validate the complete Haggai text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.

## Zechariah: all 14 chapter openings visually verified

The 1900 scan was rendered and inspected directly across PDF pages 719–726. All 14 chapter headings (`ORI 1` through `ORI 14`) were checked against the page images and recorded in `docs/zechariah-chapter-starts-verified.csv`. The register contains 14 rows, 14 unique chapter numbers, and no missing or duplicate chapter IDs. Zechariah begins on PDF page 719 (printed folio 714), below the `SEKARIAH` title. The final chapter, ORI 14, begins in the upper-left column of PDF page 726 (printed folio 721); Malachi begins on PDF page 727.

Several chapter openings share pages: 2–3 (p720), 4–6 (p721), 7–8 (p722), 10–11 (p724), and 12–13 (p725). Each heading was checked directly in the rendered page images.

This register validates chapter-opening locations only. It does not validate the complete Zechariah text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.

## Malachi: all 4 chapter openings visually verified

The 1900 scan was rendered and inspected directly across PDF pages 727–729. All four chapter headings (`ORI 1` through `ORI 4`) were checked against the page images and recorded in `docs/malachi-chapter-starts-verified.csv`. The register contains 4 rows, 4 unique chapter numbers, and no missing or duplicate chapter IDs. Malachi begins on PDF page 727 (printed folio 722); chapter 1 begins in the upper-left column below the `MALAKI` title, and chapter 2 begins in the right column on the same page. Chapter 3 begins in the lower-left column of PDF page 728 (printed folio 723), and chapter 4 begins at the upper-left of PDF page 729 (printed folio 724).

This register validates chapter-opening locations only. It does not validate the complete Malachi text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.

## Matthew: all 28 chapter openings visually verified

The 1900 scan was rendered and inspected directly across PDF pages 732–761. All 28 chapter headings (`ORI 1` through `ORI 28`) were checked against the rendered page images and recorded in `docs/matthew-chapter-starts-verified.csv`. The register contains 28 rows, 28 unique chapter numbers, and no missing or duplicate chapter IDs. Matthew begins on PDF page 732 beneath the `MATTEU` title. Chapter 28 begins on PDF page 761. Several chapters share pages, including 1–2 (p732), 4–5 (p734), 7–8 (p737), and 16–17 (p747). The printed folio on the opening leaf is not clearly legible and is left blank rather than inferred.

This register validates chapter-opening locations only. It does not validate the complete Matthew text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.

## Mark: all 16 chapter openings visually verified

The 1900 scan was rendered and inspected directly across PDF pages 762–781. All 16 chapter headings (`ORI 1` through `ORI 16`) were checked against the page images and recorded in `docs/mark-chapter-starts-verified.csv`. The register contains 16 rows, 16 unique chapter numbers, and no missing or duplicate chapter IDs. Mark begins on PDF page 762 (printed folio 757) beneath the `MARKU` title. Chapter 16 begins on PDF page 781 (printed folio 776). Some chapters begin on pages after a continuation page rather than immediately following the preceding chapter's opening; the register records the actual page containing each visible heading.

This register validates chapter-opening locations only. It does not validate the complete Mark text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.

## Luke: all 24 chapter openings visually verified

The 1900 scan was rendered and inspected directly across PDF pages 782–812. All 24 chapter headings (`ORI 1` through `ORI 24`) were checked against the page images and recorded in `docs/luke-chapter-starts-verified.csv`. The register contains 24 rows, 24 unique chapter numbers, and no missing or duplicate chapter IDs. Luke begins on PDF page 782 beneath the `LUKU` title; chapter 24 begins on PDF page 812. Chapters 15 and 16 share PDF page 802. The opening leaf's printed folio is not clearly visible and is left blank rather than inferred. John begins on PDF page 814.

This register validates chapter-opening locations only. It does not validate the complete Luke text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.

## John: all 21 chapter openings visually verified

The 1900 scan was rendered and inspected directly across PDF pages 814–838. All 21 chapter headings (`ORI 1` through `ORI 21`) were checked against the rendered page images and recorded in `docs/john-chapter-starts-verified.csv`. The register contains 21 rows, 21 unique chapter numbers, and no missing or duplicate chapter IDs. John begins on PDF page 814 (printed folio 809), below the `JOHANNU` title. Chapter 21 begins on PDF page 838 (printed folio 833). Several chapters share pages or begin after a continuation page; the register records the page containing each visible chapter heading.

This register validates chapter-opening locations only. It does not validate the complete John text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.

## Acts: all 28 chapter openings visually checked

The 1900 scan was rendered and inspected across PDF pages 839–869. The 28 chapter-opening locations are recorded in `docs/acts-chapter-starts-verified.csv`; the register has 28 rows, 28 unique chapter numbers, and no missing or duplicate chapter IDs. Acts begins on PDF page 839 (printed folio 834) beneath the `ISE AWON APOSTELI` title. Chapter 28 begins on PDF page 869 (printed folio 864). Several chapter openings share a page, and some intervening pages carry continuation text; the register records the page bearing each chapter heading.

This register validates chapter-opening locations only. It does not validate the complete Acts text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.

## Romans: all 16 chapter openings visually verified

The 1900 scan was rendered and inspected directly across PDF pages 870–882. All 16 chapter headings (`ORI 1` through `ORI 16`) were checked against the page images and recorded in `docs/romans-chapter-starts-verified.csv`. The register contains 16 rows, 16 unique chapter numbers, and no missing or duplicate chapter IDs. Romans begins on PDF page 870 (printed folio 865) beneath the `AWON ARA ROMU` title. Chapter 16 begins on PDF page 882 (printed folio 877). Chapters 4–5 share page 873, chapters 9–10 share page 877, and chapters 13–14 share page 880.

This register validates chapter-opening locations only. It does not validate the complete Romans text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.

## 1 Corinthians: all 16 chapter openings visually verified

The 1900 scan was rendered and inspected directly across PDF pages 883–895. All 16 chapter headings (`ORI 1` through `ORI 16`) were checked against the page images and recorded in `docs/1-corinthians-chapter-starts-verified.csv`. The register contains 16 rows, 16 unique chapter numbers, and no missing or duplicate chapter IDs. The opening chapter begins beneath the `AWON ARA KORINTI` title on PDF page 883; its printed folio is not visible. Chapter 16 begins on PDF page 895 (printed folio 890). Chapters 2–3 share page 884, 4–5 share page 885, 6–7 share page 886, 8–9 share page 888, and 13–14 share page 892. Chapter 15 begins on page 893 and continues across pages 894–895.

This register validates chapter-opening locations only. It does not validate the complete 1 Corinthians text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.

## 2 Corinthians: all 13 chapter openings visually verified

The 1900 scan was rendered and inspected directly across PDF pages 896–904. All 13 chapter headings (`ORI 1` through `ORI 13`) were checked against the page images and recorded in `docs/2-corinthians-chapter-starts-verified.csv`. The register contains 13 rows, 13 unique chapter numbers, and no missing or duplicate chapter IDs. Chapter 1 begins beneath the `AWON ARA KORINTI` title on PDF page 896; the printed folio is not confidently legible. Chapter 13 begins on PDF page 904 (printed folio 899), above the `GALATIA` title; Galatians begins lower on that same page. Chapters 2–3 share page 897, 4–5 share page 898, and 6–7 share page 899.

This register validates chapter-opening locations only. It does not validate the complete 2 Corinthians text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.

## Galatians: all 6 chapter openings visually verified

The 1900 scan was rendered and inspected directly across PDF pages 904–908. All six chapter headings (`ORI 1` through `ORI 6`) were checked against the page images and recorded in `docs/galatians-chapter-starts-verified.csv`. The register contains six rows, six unique chapter numbers, and no missing or duplicate chapter IDs. Chapter 1 begins on PDF page 904 (printed folio 899) beneath the `GALATIA 1` running heading. Chapter 6 begins on PDF page 908 (printed folio 903). Chapters 4 and 5 share PDF page 907, in opposite columns.

This register validates chapter-opening locations only. It does not validate the complete Galatians text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.

## Ephesians: all 6 chapter openings visually verified

The 1900 scan was rendered and inspected directly across PDF pages 909–912. All six chapter headings (`ORI 1` through `ORI 6`) were checked against the page images and recorded in `docs/ephesians-chapter-starts-verified.csv`. The register contains six rows, six unique chapter numbers, and no missing or duplicate chapter IDs. Chapter 1 begins on PDF page 909 (printed folio 81) beneath the `AWON ARA EFESU` title. Chapter 6 begins on PDF page 912 (printed folio 907). Chapters 1–2 share page 909, and chapters 4–5 share page 911.

This register validates chapter-opening locations only. It does not validate the complete Ephesians text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.

## Philippians: all 4 chapter openings visually verified

The 1900 scan was rendered and inspected directly across PDF pages 913–916. All four chapter headings (`ORI 1` through `ORI 4`) were checked against the page images and recorded in `docs/philippians-chapter-starts-verified.csv`. The register contains four rows, four unique chapter numbers, and no missing or duplicate chapter IDs. Chapter 1 begins on PDF page 913 (printed folio 908) beneath the `AWON ARA FILIPPI` title. Chapters 2, 3, and 4 begin respectively on PDF pages 914, 915, and 916. Colossians begins on PDF page 917.

This register validates chapter-opening locations only. It does not validate the complete Philippians text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.

## Colossians: all 4 chapter openings visually verified

The 1900 scan was rendered and inspected directly across PDF pages 917–919. All four chapter headings (`ORI 1` through `ORI 4`) were checked against the page images and recorded in `docs/colossians-chapter-starts-verified.csv`. The register contains four rows, four unique chapter numbers, and no missing or duplicate chapter IDs. Chapter 1 begins beneath the `AWON ARA KOLOSSE` title on PDF page 917; its printed folio is not visible. Chapters 2 and 3 share PDF page 918 (printed folio 913), in opposite columns. Chapter 4 begins in the lower-left column of PDF page 919 (printed folio 914). First Thessalonians begins on PDF page 920.

This register validates chapter-opening locations only. It does not validate the complete Colossians text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.

## 1 Thessalonians: all 5 chapter openings visually verified

The 1900 scan was rendered and inspected directly across PDF pages 920–922. All five chapter headings (`ORI 1` through `ORI 5`) were checked against the page images and recorded in `docs/1-thessalonians-chapter-starts-verified.csv`. The register contains five rows, five unique chapter numbers, and no missing or duplicate chapter IDs. Chapter 1 begins beneath the `AWON ARA TESSALONIKA` title on PDF page 920; its printed folio is not visible. Chapter 5 begins on PDF page 922 (printed folio 917). Chapters 1–2 share page 920, and chapters 3–4 share page 921 (printed folio 916). The following page, PDF 923, begins 2 Thessalonians and is not part of this register.

This register validates chapter-opening locations only. It does not validate the complete 1 Thessalonians text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.

## 2 Thessalonians: all 3 chapter openings visually verified

The 1900 scan pages 923–924 were rendered and inspected directly. All three chapter headings (`ORI 1` through `ORI 3`) were checked against the page images and recorded in `docs/2-thessalonians-chapter-starts-verified.csv`. The register contains three rows, three unique chapter numbers, and no missing or duplicate chapter IDs. Chapters 1 and 2 begin in opposite columns on PDF page 923 (printed folio 918); chapter 3 begins in the lower-left column of PDF page 924 (printed folio 919). The epistle concludes on page 924, before 1 Timothy begins lower on that page.

This register validates chapter-opening locations only. It does not validate the complete 2 Thessalonians text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.

## 1 Timothy: all 6 chapter openings visually verified

The 1900 scan was rendered and inspected directly across PDF pages 924–927. All six chapter headings (`ORI 1` through `ORI 6`) were checked against the page images and recorded in `docs/1-timothy-chapter-starts-verified.csv`. The register contains six rows, six unique chapter numbers, and no missing or duplicate chapter IDs. Chapter 1 begins beneath the `TIMOTEU` title on PDF page 924 (printed folio 919). Chapters 2–3 share page 925 (printed folio 920), chapters 4–5 share page 926 (printed folio 921), and chapter 6 begins on page 927 (printed folio 922).

This register validates chapter-opening locations only. It does not validate the complete 1 Timothy text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.

## 2 Timothy: all 4 chapter openings visually verified

The 1900 scan pages 928–930 were rendered and inspected directly. All four chapter headings (`ORI 1` through `ORI 4`) were checked against the page images and recorded in `docs/2-timothy-chapter-starts-verified.csv`. The register contains four rows, four unique chapter numbers, and no missing or duplicate chapter IDs. Chapter 1 begins in the lower-left portion of PDF page 928 (printed folio 923), beneath the `TIMOTEU` title. Chapters 2 and 3 begin in opposite columns on PDF page 929 (printed folio 924). Chapter 4 begins in the lower-left portion of PDF page 930 (printed folio 925). Titus begins on PDF page 931.

This register validates chapter-opening locations only. It does not validate the complete 2 Timothy text, individual verse numbering, or transcription accuracy. Jeremiah's separate chapter-opening register remains pending and is not counted as completed.

### Titus — 3/3 chapters visually verified

- PDF pages 931–932.
- Chapter 1 begins on PDF p931, left column, upper half, beneath the TITU title.
- Chapter 2 begins on PDF p931, right column, upper half.
- Chapter 3 begins on PDF p932 (printed folio 927), left column, middle region; Titus concludes on that page before the Filemoni title.
- Register: `docs/titus-chapter-starts-verified.csv` (3 entries; chapters 1–3, no gaps or duplicates).

### Philemon — 1/1 chapter visually verified

- The single chapter begins on PDF p932 (printed folio 927), beneath the `FILEMONI` title in the lower half of the page.
- No separate `ORI 1` heading is printed; the chapter begins directly with the opening text.
- Hebrews begins on PDF p933.
- Register: `docs/philemon-chapter-starts-verified.csv` (1 entry; chapter 1).

### Hebrews — 13/13 chapters visually verified

- Chapter openings visually checked on PDF pages 933–941.
- Mapping: 1 p933; 2–3 p934; 4–5 p935; 6–7 p936; 8–9 p937; 10 p938; 11 p939; 12–13 p941.
- Printed folios: p933=928, p934=929, p935=930, p936=931, p937=932, p938=933, p939=934, p941=936.
- James begins on PDF p942.
- Register: `docs/hebrews-chapter-starts-verified.csv` (13 entries; chapters 1–13, no gaps or duplicates).

### James — 5/5 chapters visually verified

- Chapter openings visually checked on PDF pages 942–945.
- Mapping: chapter 1 p942; chapter 2 p943; chapters 3–4 p944; chapter 5 p945.
- Printed folios: p942=937, p943=938, p944=939, p945=940.
- 1 Peter begins after James on the next source page.
- Register: `docs/james-chapter-starts-verified.csv` (5 entries; chapters 1–5, no gaps or duplicates).

### 1 Peter — 5/5 chapters visually verified

- Chapter openings visually checked on PDF pages 946–949.
- Mapping: chapter 1 p946; chapters 2–3 p947; chapter 4 p948; chapter 5 p949.
- Printed folios: p947=942, p948=943, p949=944; opening page p946 has no legible printed folio.
- 2 Peter begins on PDF p949 beneath the closing portion of 1 Peter.
- Register: `docs/1-peter-chapter-starts-verified.csv` (5 entries; chapters 1–5, no gaps or duplicates).

### 2 Peter — 3/3 chapters visually verified

- Chapter openings visually checked on PDF pages 949–951.
- Mapping: chapter 1 p949 (printed folio 944); chapter 2 p950 (printed folio 945); chapter 3 p951 (printed folio 946).
- The three chapter headings begin in the left column: chapter 1 lower half, chapter 2 upper half, chapter 3 lower half.
- Register: `docs/2-peter-chapter-starts-verified.csv` (3 entries; chapters 1–3, no gaps or duplicates).

### 1 John — 5/5 chapters visually verified

- Chapter openings visually checked on PDF pages 952–954.
- Mapping: chapters 1–2 p952; chapter 3 p953; chapters 4–5 p954.
- Printed folios: p953=948 and p954=949; no legible printed folio on opening page p952.
- Register: `docs/1-john-chapter-starts-verified.csv` (5 entries; chapters 1–5, no gaps or duplicates).

### 2 John — 1/1 chapter visually verified

- The single chapter begins on PDF page 955, printed folio 950, in the lower-left portion beneath the heading `EPISTELI EKEJI TI JOHANNU`.
- No separate `ORI 1` heading is printed.
- Register: `docs/2-john-chapter-starts-verified.csv` (1 entry).

### 3 John — 1/1 chapter visually verified

- The single chapter begins on PDF page 956 in the upper-left portion beneath the heading `EPISTELI EKETA TI JOHANNU`.
- No separate `ORI 1` heading or legible printed folio is visible on the opening page.
- Register: `docs/3-john-chapter-starts-verified.csv` (1 entry).

### Jude — 1/1 chapter visually verified

- The single chapter begins on PDF page 956, printed folio 951, in the lower-left portion beneath the heading `EPISTELI TI JUDA`.
- Jude shares PDF page 956 with the continuation of 3 John above it; there is no separate `ORI 1` heading.
- Register: `docs/jude-chapter-starts-verified.csv` (1 entry).

### Revelation — 22/22 chapters visually verified

- Chapter openings visually checked on PDF pages 957–971.
- Chapter page mapping: 1 p957; 2 p958; 3 p959; 4–5 p960; 6–7 p961; 8–9 p962; 10–11 p963; 12 p964; 13–14 p965; 15–16 p966; 17 p967; 18 p968; 19–20 p969; 21 p970; 22 p971.
- Printed folios run from 952 (PDF p957) through 966 (PDF p971).
- The Revelation text concludes on PDF p971; the following scan pages are non-text/back matter.
- Register: `docs/revelation-chapter-starts-verified.csv` (22 entries; chapters 1–22, no gaps or duplicates).

### Jeremiah — 52/52 chapter openings revisited and visually verified

- The complete Jeremiah sequence was rechecked against the scanned page images on PDF pages 582–629. All 52 chapter openings are now indexed; several chapters share a page.
- Chapter page mapping: 1–2 p582; 3 p583; 4 p584; 5 p585; 6 p586; 7 p587; 8 p588; 9 p589; 10 p590; 11 p591; 12–13 p592; 14 p593; 15 p594; 16–17 p595; 18 p596; 19 p597; 20–21 p598; 22 p599; 23 p600; 24 p601; 25 p602; 26 p603; 27 p604; 28–29 p605; 30 p606; 31 p607; 32 p609; 33 p610; 34 p611; 35 p612; 36 p613; 37 p614; 38 p615; 39 p616; 40–41 p617; 42 p618; 43–44 p619; 45–46 p621; 47–48 p622; 49 p624; 50 p625; 51 p627; 52 p629.
- Printed folios on the sequence are irregular in the scan; the register records the visible folio corresponding to each PDF page rather than assuming continuous pagination.
- Register: `docs/jeremiah-chapter-starts-verified.csv` (52 entries; chapters 1–52, no gaps or duplicates).


### Acts landmark quality-control pass — in progress

A higher-resolution review of the Acts scan (PDF pages 839–869) found and corrected several inaccuracies in the earlier chapter-opening register. Confirmed corrections in `docs/acts-chapter-starts-verified.csv`:

- Chapter 3: PDF p842, left column, upper section (previously p841).
- Chapter 4: PDF p842, right column, lower section.
- Chapter 5: PDF p843, right column, lower section (previously p842).
- Chapter 6: PDF p845, left column, lower section (previously p843).
- Chapter 16: PDF p856, right column, upper section (not lower).
- Chapter 17: PDF p857, right column, lower section (not left).

The chapter sequence remains 1–28 with no missing chapter IDs, but this does not yet certify every Acts page/column landmark. The remaining entries still require page-image review. This is a landmark audit only, not verse transcription or segmentation validation.


Additional Acts landmark corrections from the continued high-resolution pass:

- Chapter 20: PDF p861, left column, upper section (corrected from lower section).
- Chapter 21: PDF p862, left column, middle section (corrected from right/lower).
- Chapter 27: PDF p868, left column, middle section (corrected from right/lower).

These changes correct the chapter-opening position metadata only; the PDF page and printed folio values remain unchanged. The Acts landmark QC is still in progress, and the register must not yet be described as fully certified.


### Acts landmark QC — opening section rechecked

A further high-resolution page-image review of PDF pages 839–858 rechecked the chapter-opening sequence from Acts 1 through the opening of Acts 18 against the CSV register. The page/column placements were consistent with the scan; no additional corrections were identified in this pass. This review supplements, but does not replace, the previously recorded individual corrections for chapters 3–6 and 16–17. The vertical-region labels remain descriptive landmarks rather than exact coordinates. The Acts register is still subject to a final completeness review before this stage is closed.


### Acts landmark QC — final consistency check passed

The complete 28-row Acts register was checked for sequential chapter IDs (1–28), page range (PDF pp. 839–869), nondecreasing page order, populated left/right column labels, and visual-verification status. All checks passed. The printed folio values were also checked against the page images and the register's page-to-folio mapping. This caught one additional metadata error: chapter 3 is on PDF p842, whose visible printed folio is 837 (not 836); the CSV has been corrected. The Acts chapter-opening landmark register is now complete for this stage. This certifies chapter-opening locations and their page/column metadata only; it does not certify verse transcription, verse numbering, or the complete Acts text.


### Acts 1 verse-segmentation pilot — completed

PDF pages 839–840 (printed folios 834–835) were rendered at 220 dpi and visually reviewed. Acts 1 begins below the *IṢẸ AWỌN APOSTELI* title on p839. The visible verse markers run 1–26 without a missing or duplicated marker. Continuity points: verse 3 crosses the column break on p839; verse 6 crosses the page break from p839 to p840; verse 21 crosses the column break on p840. Acts 2 begins below Acts 1:26 on p840 under ORI 2. This pilot records physical segmentation only, not full wording verification. See docs/crowther-acts-1-verse-segmentation-review.md for the page/column map and limitations.
