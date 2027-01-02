# Daily Word 365

The hybrid-native Android implementation of Daily Word 365. The Progressive Web App remains a separate edition with its own delivery and update path.

## App identity

- Display name: Daily Word 365
- Android application ID: `io.github.biodunsoretire.dailyword365hybrid`
- Repository: `biodunsoretire/biodunsoretire-daily-word-365-hybrid`

The Daily Word 365 PWA remains a separate edition. The Android application retains its own package identity, signing configuration and update path; no forced migration is required.

## Planned architecture

- **Hybrid shell:** Capacitor with an independently built Android application.
- **Shared application layer:** Reuse the existing Bible reader, translation catalogue, search, reading plan, memory verse, study tools and offline resources where licensing and technical boundaries permit.
- **Native Android capabilities:** Implement reminders, notification handling, lifecycle/reboot recovery and other device integrations natively where reliability requires it.
- **Independent delivery:** Separate package ID, signing configuration, CI workflow, versioning and release artifacts.

## Non-negotiable safeguards

1. Do not modify the existing PWA or TWA repositories as part of this project without separate, explicit approval.
2. Preserve the existing TWA package `io.github.biodunsoretire.twa`; both editions must be installable side by side.
3. Treat Run #91 as the behavioural reference for background Bible audio.
4. Do not modify the existing app's background TTS service, audio queue/refill logic, persistent notification or playback lifecycle.
5. Keep existing protected pull requests #35 (startup screen) and #65 (background audio queue) open and untouched.
6. Audit translation and commentary licences before copying or bundling any resource.
7. Keep credentials, signing keys, API secrets and private configuration out of source control.

## Development sequence

1. Establish the independent Capacitor/Android project and verify its package identity.
2. Add native reminder scheduling, permission handling, notifications, reboot recovery and timezone/device-policy handling.
3. Integrate the Bible application layer and permitted offline resources.
4. Implement and test native background audio independently against the Run #91 behavioural baseline.
5. Run side-by-side installation, lifecycle, offline, reminder, audio and release-signing tests.

No existing-app migration is planned. The two editions remain independently installable and maintainable.


## Software licensing proposal

The intended licence for original Daily Word 365 software authored by Abiodun Soretire is **GNU General Public License version 3 or (at your option) any later version (GPL-3.0-or-later)**. The `LICENSE` file contains the complete GPL version 3 text; this paragraph records the intended “or later” grant for eligible original project code.

This proposed grant does not relicense Bible translations, commentaries, dictionaries, lexicons, datasets, fonts, artwork, frameworks, libraries, APIs or other third-party materials. Their individual copyright owners and licence terms remain applicable. See `COPYRIGHT.md`, `TRADEMARKS.md` and `docs/THIRD-PARTY-LICENSING-AUDIT.md`.

**Compliance status (2 January 2027):** the project-owner authorship declaration and third-party boundary are documented; the Corresponding Source archive has passed CI assembly and clean extracted-archive rebuild checks; Android installation information and the project's Nigerian-law/GPLv3 assessment are recorded; and the latest push, pull-request and Reader foundation validations have passed. These are substantial compliance preparations, not a claim that every repository item is DW365-owned or that a public GPL-labelled binary has been released. The previously completed third-party resource clearances are carried forward and are not being reopened. Before publication, use the matching permanent binary/source release procedure and retain its source snapshot and notices. Independent Nigerian IP counsel may provide an additional review, but this is not a reason to repeat completed resource audits.
