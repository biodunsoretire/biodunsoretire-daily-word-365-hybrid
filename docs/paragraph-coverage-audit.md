# Bible translation paragraph coverage audit

This report describes the paragraph metadata found in the PWA's 14 bundled offline Bible packs. Counts were produced from the actual verse records. A marker on verse 1 is treated as a chapter opening, not as evidence of an internal paragraph boundary.

| Edition | Mid-chapter paragraph starts | Chapters with multiple starts | Chapters with no markers |
|---|---:|---:|---:|
| BLI | 0 | 0 | 0 |
| BSB | 10,819 | 941 | 0 |
| GRK | 1,056 | 219 | 0 |
| HAU | 16,658 | 1,185 | 0 |
| HEB | 0 | 0 | 1 |
| IBO | 16,658 | 1,185 | 0 |
| KJV | 10,819 | 941 | 0 |
| LAT | 2,377 | 150 | 0 |
| LSG | 9,942 | 1,066 | 0 |
| LXX | 23 | 10 | 915 |
| LXXEXT | 0 | 0 | 227 |
| OST | 0 | 0 | 0 |
| OYCB | 16,644 | 1,185 | 0 |
| WEY | 0 | 0 | 260 |

## Rendering strategy

1. Preserve an edition's own internal paragraph markers whenever present.
2. If a chapter has no internal markers, an explicitly labelled **reference-edition layout** may be mapped by canonical book/chapter/verse from a trusted reference edition (initially BSB). This is reader formatting, not a claim that the target translation's publisher chose those boundaries.
3. If neither source nor reference boundaries exist, keep verse-separated blocks. Never create one chapter-sized paragraph.
4. Verse numbers remain independent DOM targets in either layout, so audio focus, selection, search, highlighting and navigation continue to work.
5. Poetry and line formatting require their own structural metadata; they must not be flattened into ordinary prose paragraphs by this resolver.

The standard USFM format distinguishes normal paragraphs (for example \\p and \\m) from poetic line markers (\\q#). A production importer should preserve these distinctions rather than infer all formatting from punctuation. See the [USFM paragraph marker specification](https://ubsicap.github.io/usfm/v3.0.1/paragraphs/index.html) and [USFM poetry specification](https://ubsicap.github.io/usfm/usfm3.0.3/poetry/index.html).

## Interpretation

- Strong internal marker coverage exists in KJV, BSB, OYCB, IBO, HAU, LSG, GRK and LAT.
- LXX is sparse: 23 internal starts across 927 chapters; 915 chapters have no markers.
- BLI, OST, HEB, WEY and LXXEXT have no usable internal paragraph markers in this audit.
- YOR is selectable in the PWA but has no matching offline folder; KJV Lite is derived from KJV; NLT/AMP/MSG are API.Bible editions and are not among the 14 local packs.

## Rights note

Paragraph structure does not establish text redistribution rights. Each translation remains subject to its own edition/source licence. The current catalogue conservatively leaves uncertain editions uncleared; API.Bible access does not by itself authorize offline redistribution or TTS.
