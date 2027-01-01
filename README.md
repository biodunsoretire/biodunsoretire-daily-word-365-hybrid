# Daily Word 365 – Hybrid

A separate hybrid-native edition of Daily Word 365. This project is developed and released independently from the existing Progressive Web App and Trusted Web Activity (TWA).

## App identity

- Display name: Daily Word 365 – Hybrid
- Android application ID: `io.github.biodunsoretire.dailyword365hybrid`
- Repository: `biodunsoretire/biodunsoretire-daily-word-365-hybrid`

The existing Daily Word 365 app remains available as a separate product. This project must not replace it, change its package identity, or require existing users to migrate.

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

The intended licence for original Daily Word 365 Hybrid software authored by Abiodun Soretire is **GNU General Public License version 3 or (at your option) any later version (GPL-3.0-or-later)**. The `LICENSE` file contains the complete GPL version 3 text; this paragraph records the intended “or later” grant for eligible original project code.

This proposed grant does not relicense Bible translations, commentaries, dictionaries, lexicons, datasets, fonts, artwork, frameworks, libraries, APIs or other third-party materials. Their individual copyright owners and licence terms remain applicable. See `COPYRIGHT.md`, `TRADEMARKS.md` and `docs/THIRD-PARTY-LICENSING-AUDIT.md`.

**Compliance status:** this is a licensing proposal under review, not a declaration that all repository contents are owned by one person or that the current APK is ready for GPL distribution. The authorship/contributor register, complete Corresponding Source package, Android installation information and final legal review remain required before any GPL-labelled public binary is distributed.
