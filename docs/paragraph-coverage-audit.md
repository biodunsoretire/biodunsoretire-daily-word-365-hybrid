# Bible translation paragraph coverage audit

This report describes the paragraph metadata found in the PWA's 14 bundled offline Bible packs. Counts were produced by `scripts/audit-pwa-paragraphs.mjs` from the actual verse records. A marker on verse 1 is treated as a chapter opening, not as evidence of an internal paragraph boundary.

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

## Interpretation

- **Usable source markers across the audited chapters:** KJV, BSB, OYCB, IBO, HAU, LSG, GRK and LAT. The number of boundaries varies by edition and chapter.
- **Sparse source markers:** LXX has only 23 internal starts across 927 chapters; 915 chapters have no markers. A chapter without an internal marker must not be rendered as one enormous paragraph.
- **No usable internal paragraph markers:** BLI, OST, HEB, WEY and LXXEXT. Their available markers are only chapter-opening markers or absent.
- **Not part of these 14 offline packs:** YOR (selectable in the PWA but no matching offline folder), KJV Lite (derived from KJV), and NLT/AMP/MSG (API.Bible editions).

## Rendering rule

Paragraph mode must use source paragraph boundaries when they exist. If a chapter has no usable internal boundaries, the renderer must not invent translator-authored paragraph divisions or join the entire chapter into one block. Until a separately sourced or explicitly app-generated paragraph map is available, retain verse-separated blocks for that chapter. Every verse must remain an independently addressable node for selection, audio focus, search, highlighting and navigation.

## Rights note

Paragraph structure does not establish text redistribution rights. Each translation remains subject to its own edition/source licence. The current catalogue conservatively leaves uncertain editions uncleared; API.Bible access does not by itself authorize offline redistribution or TTS.
