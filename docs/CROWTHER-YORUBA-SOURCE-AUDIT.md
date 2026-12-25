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

## Reproducible review index\n\nThe repository now contains `scripts/prepare-crowther-review.py`. Run it with Poppler installed:\n\n```bash\npython3 scripts/prepare-crowther-review.py \\\n  \\\"Bibeli_mimo copy.pdf\\\" \\\n  --out crowther-review\n```\n\nIt creates a raw text extraction, a CSV of page/line chapter-heading and verse-start candidates, and a JSON audit containing the input checksum. It intentionally does not assign book IDs or repair OCR.\n\n## Import decision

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

The source PDF was materialised for analysis in the current work session at `/mnt/data/files/Bibeli_mimo copy.pdf`. The exact file checksum above identifies this witness. The extracted text was kept as an analysis artifact and has not been committed as scripture data.


## Additional visually verified book-opening landmarks

The following are page-image checks against the supplied PDF, not OCR-only inferences:

- PDF page 119: **NUMERI**, ORI 1 begins in the lower portion after Leviticus 27 ends in the upper portion.
- PDF page 158: **DEUTERONOMI 1** begins at the top of the page.
- PDF page 190: **JOSUA 1** begins at the top of the page.

These observations reinforce the need to record a book/chapter start as a page location plus its position within the page (column and vertical region), not merely as a page number. The page-image samples are available in the analysis workspace; the source PDF checksum above remains the identifier for the witness.


## Further visually verified book-opening landmarks

Continued page-image inspection of the same checksum-identified witness:

- PDF page 212: **IWE AWON ONIDAJO** (Judges), ORI 1 begins in the lower portion after Joshua concludes in the upper portion.
- PDF page 234: **IWE TI RUTU** (Ruth), ORI 1 begins in the lower portion after Judges concludes in the upper portion.

The printed page numbers visible in these images are 207 for the Judges opening and 229 for the Ruth opening. These are separate from the PDF page indices. Both openings were checked directly against page images; OCR was used only to locate candidate pages. The next mapping pass should continue with I Samueli and later books, while retaining both PDF and printed page references.


## Continued visually verified book-opening landmarks

Further checks against rendered page images of the same source PDF:

- PDF page 237: **IWE KINI TI SAMUELI** (1 Samuel), ORI 1 begins in the lower portion after Ruth concludes above. Printed page 232.
- PDF page 266: **IWE KEJI TI SAMUELI** (2 Samuel), ORI 1 begins in the lower portion after 1 Samuel concludes above. Printed page 261.
- PDF page 290: **IWE IKINI AWON QBA** (1 Kings), ORI 1 begins in the lower portion after 2 Samuel concludes above. Printed page 285.

These three entries were confirmed visually from the page images. The 1 Samuel and 2 Samuel title forms are transcribed as printed, not modernised. Page 290 also confirms that the source's printed title for 1 Kings uses the form **AWỌN ỌBA** (OCR commonly renders the vowels incorrectly). Both PDF and printed page numbers are retained.


Additional visually verified openings from rendered source pages:

- PDF page 317: **IWE EKEJI AWON QBA** (2 Kings), ORI 1 begins in the lower portion after 1 Kings concludes above. Printed page 312.
- PDF page 343: **IWE EKINI TI KRONIKA** (1 Chronicles), ORI 1 begins in the lower portion after 2 Kings concludes above. Printed page 338.

Both headings and chapter-one text were checked against the page images. The source's printed forms are retained; OCR variants are not used as authority.


- PDF page 370: **IWE EKEJI TI KRONIKA** (2 Chronicles), ORI 1 begins at the top of the page. The preceding 1 Chronicles ends on PDF page 369 (printed page 884); the next printed page is 885. The book title and chapter-one opening were visually confirmed.


Further visually verified book-opening landmarks from rendered source pages:

- PDF page 400: **EZRA**, ORI 1 begins at the top of the page. The heading and opening verses were checked visually. A printed page number is not legible on this opening page, so none is asserted.
- PDF page 409: **IWE NEHEMIAH**, ORI 1 begins in the lower portion after Ezra concludes above. Printed page 404 is visible at the top.
- PDF page 422: **IWE ESTERI**, ORI 1 begins in the lower portion after the preceding Nehemiah text concludes. Printed page 417 is visible.
- PDF page 429: **IWE JOBU**, ORI 1 begins at the top of the page. The heading and opening verses were checked visually; no printed page number is legible in the scan.

All four are image-verified. OCR was used only to identify candidate pages; the book headings and chapter-one positions were confirmed against the page images.


## Psalms: book opening and poetic chapter structure

- PDF page 453: **ORIN DAFIDI**, **IWE I**, and **ORIN 1** are clearly printed. Psalm 1 begins at the top of the first column; Psalms 2, 3 and 4 begin later on the same page. All four chapter starts were visually confirmed from the page image.
- PDF page 454 carries the running header **ORIN DAFIDI 5—7** and contains the starts of Psalms 5, 6 and 7. Its printed page number is 449.
- This is a poetry book. Chapter headings such as **ORIN 2**, **ORIN 3**, etc. are chapter boundaries, not prose paragraph markers. Verse numbers and poetic line/stanza layout must be preserved independently; do not merge the lines into ordinary prose paragraphs.
- The book-opening page itself has no clearly legible printed page number in the scan; the following page is printed 449. No printed page number is assigned to PDF page 453.
- The embedded text extraction identifies later chapter headings, but this entry records only the visually checked opening page and the following page. A complete 150-Psalm heading/verse audit remains outstanding.


## Proverbs: visually verified book opening

- PDF page 510, printed page 505: Psalms 136–140 conclude on the preceding pages. A clear divider separates the Psalm text from the new book.
- The new heading **IWE OWE.** appears in the lower half of PDF page 510, followed by **ORI 1.** and the opening text of Proverbs 1.
- **ORI 2.** begins in the lower right column of the same page. Both chapter headings and their positions were checked against the page image.
- The source uses a two-column page layout. The importer must preserve column order when reconstructing text; a simple top-to-bottom extraction across the full page would interleave the columns.
- Printed page 505 is clearly visible. This entry is based on direct image inspection; OCR was used only to locate the candidate page.


## Ecclesiastes and Song of Solomon: visually verified openings

- PDF page 529, printed page 524: Proverbs concludes in the upper portion. A divider precedes the new heading **IWE ONIWASU.** Ecclesiastes **ORI 1** begins in the lower left column; **ORI 2** begins in the lower right column. The printed page number and both chapter starts were visually confirmed.
- PDF page 536, printed page 531: Song of Solomon begins under the heading **ORIN SOLOMONI.** The running header identifies chapters 1 and 2; **ORI 1** begins in the left column and **ORI 2** in the right column. Both chapter starts and the book heading were visually confirmed.
- Both pages use two columns. Column order must be retained when reconstructing the text.
- Song of Solomon is poetry: preserve its verse and poetic line layout; do not flatten it into prose paragraphs. Ecclesiastes is wisdom literature and its chapter headings must remain distinct from paragraph boundaries.


## Isaiah and Jeremiah: visually verified book openings

- PDF page 539, printed page 534: Song of Solomon concludes in the upper portion. A divider separates it from the prophetic books. The heading **IWE WOLI ISAIAH.** appears below; **ORI 1.** and Isaiah 1 begin in the lower portion. The book heading and chapter opening were visually confirmed.
- PDF page 582: **IWE WOLI JEREMIAH.** and **ORI 1.** begin at the top. Jeremiah 1 starts in the left column; **ORI 2.** begins in the right column on the same page. Both chapter starts and the two-column reading order were visually confirmed. A printed folio is not legible on this page, so none is assigned.
- These are prophetic books. Chapter headings are structural boundaries; retain verse numbering and column order. Do not infer prose paragraph boundaries from line breaks alone.


## Lamentations, Ezekiel and Daniel: visually verified openings

- PDF page 630, printed page 625: Jeremiah concludes in the upper portion. A divider separates the next book, headed **EKÚN JEREMIAH.** Lamentations **ORI 1.** begins in the lower half. The heading and opening chapter were visually confirmed.
- PDF page 631, printed page 626: running header **EKÚN JEREMIAH 2**; **ORI 2.** begins in the left column. This confirms the chapter progression in the five-chapter Lamentations section.
- PDF page 634, printed page 629: the running header identifies **ESEKIELI 1.** The page begins with the preceding Ezekiel text and **ORI 5** above; a divider introduces **IWE WOLI ESEKIELI.**, then **ORI 1.** and Ezekiel 1 begin in the lower portion. The page image confirms the transition and the chapter-one start.
- PDF page 678: **IWE WOLI DANIELI.** and **ORI 1.** begin at the top of the page; **ORI 2.** begins in the lower right column. Both starts were visually confirmed. A printed folio is not legible in this image, so none is assigned.
- These pages use two-column text. Column order and chapter headings must be preserved. Lamentations' poetic structure should not be flattened into prose paragraphs.
