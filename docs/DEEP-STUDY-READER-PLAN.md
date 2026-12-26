# Deep Study Reader architecture and porting plan

## Decision
Build a dedicated Deep Study Reader presentation and interaction layer on the existing Hybrid Bible engine. Do not create a second Bible-data/navigation engine and do not replace the current standard reader.

## Proven TWA/PWA behaviours identified in the existing application
- Webster 1828: every eligible English word in Deep Study scripture is wrapped as an individual keyboard-accessible link; existing links are not nested. The dictionary opens the matching headword.
- ISBE 1915: a heading index is loaded and matched against Scripture text; recognised entities are visually distinguished and open the corresponding encyclopedia article. The existing matcher applies safeguards to avoid linking ordinary lower-case prose indiscriminately.
- Commentaries: Henry and Gill controls are inserted at verse/paragraph boundaries. The current PWA implementation also supports commentary navigation and linked references.
- Audio: Deep Study has Once/Repeat playback modes, pause/resume/stop, speaking-verse highlighting and a shared TTS queue. TWA native playback uses a foreground service and queue bridge; that bridge must be reimplemented for Capacitor, not copied verbatim.

## Hybrid architecture
- Keep the existing standard Bible Reader and its offline cascading Book → Chapter → Verse selector intact.
- Reuse the existing Bible chapter loader, verse model, translation/Strong's support, offline storage and navigation primitives.
- Add a dedicated Deep Study screen/component with its own presentation, verse actions, commentary panel, dictionary/ISBE dialogs, notes and repeat-audio controls.
- Add a context-aware navigation return state so closing a dictionary/commentary or leaving Deep Study restores the same study day, book, chapter, verse and scroll anchor.
- Keep resources behind adapters so licensed/downloaded resources can be resolved offline without coupling the UI to a particular storage implementation.

## Required behaviours and acceptance criteria
1. Webster: every eligible English word in every displayed Deep Study verse is independently keyboard/touch accessible and opens its exact Webster 1828 entry; punctuation and verse markup remain intact; no nested anchors.
2. ISBE: every recognised ISBE heading/entity is highlighted and opens the matching article; matching avoids false positives and handles multi-word headings.
3. Henry and Gill: each verse ending exposes distinct Matthew Henry and John Gill tabs/actions; each opens the correct verse/chapter commentary, with cross-reference links preserved. Missing commentary is reported clearly without breaking the chapter.
4. Audio: Once and Repeat modes; pause/resume/stop; repeat restarts the selected study passage reliably; current verse is highlighted; the new Capacitor-native foreground service supplies notification controls and wake-lock handling. Build and device validation against the established Run #91 behaviour remain mandatory.
5. Offline: previously downloaded Bible and reference resources remain available offline; unavailable resources show a clear download/connect message.
6. Navigation: returning from a reference entry restores the exact Deep Study day and reading position.
7. Regression: standard reader, cascading selector, KJV Lite, KJV Strong's and offline Hebrew/Greek lookup continue to pass device tests.

## Staged implementation
A. Extract and document Hybrid reader interfaces and resource storage contracts.
B. Create the dedicated Deep Study screen shell and navigation context.
C. [x] Port Webster word linking and entry lookup with lazy IndexedDB caching.
D. [x] Port ISBE heading matching, highlighting and article lookup; use the compact headword index separately from the full article archive.
E. [x] Add per-verse Henry/Gill actions, Henry paragraph-range mapping, Gill verse mapping, and linked Scripture references.
F. [in progress] Add Once/Repeat audio controls, pause/resume/stop, speaking-verse highlighting, and the independent Capacitor-native foreground TTS service with notification controls and wake-lock handling. Native integration is written but not yet build- or device-validated.
G. Expand automated tests, run Android CI, and device-test online/offline and regression cases.

## Safety boundaries
- This branch is stacked on programme-screen integration PR #6 and the programme data PR #5. Do not merge automatically.
- Do not change the original PWA or TWA repositories as part of Hybrid implementation.
- Do not modify TWA Run #91 or protected TWA PRs #35 and #65.
- Check redistribution/licensing requirements before bundling any dictionary, encyclopedia or commentary assets.
