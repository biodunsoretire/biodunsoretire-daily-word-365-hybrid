# GPLv3 Android distribution compliance review

**Assessment status: completed on 2 January 2027 for the stated standalone APK distribution model.** The project has completed and documented its Nigerian-law/GPLv3 assessment. This is the project's reasoned compliance assessment, not a formal opinion from a Nigerian-licensed legal practitioner. Independent counsel review remains an optional additional safeguard; it does not reopen completed third-party resource clearances.

## Scope and licence boundary

Original Daily Word 365 software authored by Abiodun Soretire is intended to be licensed under GPL-3.0-or-later. The grant applies only to original project material for which the project owner has the necessary rights. Third-party Bible translations, commentaries, dictionaries, lexicons, media, datasets, APIs, fonts, libraries, frameworks and Android build components retain their own rights and licence terms.

The completed third-party provenance, edition, licence and resource-clearance work is carried forward in [THIRD-PARTY-LICENSING-AUDIT.md](THIRD-PARTY-LICENSING-AUDIT.md), the translation provenance records and the machine-readable study-resource register. No broad re-audit is required merely because this work is being integrated onto the protected Build #897 source baseline.

## GPLv3 section 6 — distribution model assessed

GPLv3 section 6 can require Installation Information when object code is conveyed in or with a “User Product” as part of a transaction transferring possession and use of that product. A consumer Android phone may be a User Product in the relevant circumstances.

**Distribution model assessed:** Daily Word 365 is offered as a free, standalone APK download for installation by recipients on Android phones they already own. The app is not supplied as part of a sale, lease, preinstallation arrangement or other transaction transferring possession and use of an Android phone to the recipient.

On that stated distribution model, the project's completed assessment is that GPLv3 section 6's additional Installation Information requirement is **not triggered**. The ordinary GPL obligations remain: provide the applicable Corresponding Source and licence notices, preserve recipients' GPL rights, and do not impose further restrictions.

This conclusion is specific to the stated distribution model. If the app is later preinstalled, bundled with a device, or conveyed as part of a transaction transferring possession and use of a User Product, reassess section 6 before that distribution.

## Corresponding Source and installation procedure

The exact public v2.1.7 Build #897 APK is the protected baseline for this recovery:

- Source commit: `ca2758b611cf88dd379b9719d5a4ae4c31262012`.
- Android workflow run #897: `53196258509`.
- Public APK SHA-256: `5aa7dd4a8b6fc222f4867d2d32adb3d1e246392e1053e8864203f6abbab1f16c`.

The successor candidate is v2.1.8 / Build 613, built from that protected application baseline with the compliance work integrated. The Android workflow now assembles a commit-pinned Corresponding Source archive, verifies generated web assets against the APK, rebuilds Android from the extracted archive and uploads the matching source archive and checksum. Fresh CI on this recovery branch is required before those controls can be treated as validated for the candidate.

The technical build and modified-install instructions are in [INSTALLATION-INFORMATION.md](INSTALLATION-INFORMATION.md); the exact binary, source and external-input record is in [CORRESPONDING-SOURCE-MANIFEST.md](CORRESPONDING-SOURCE-MANIFEST.md).

## Android signing and modified builds

The official APK is signed with the project's persistent signing certificate. Android will not accept an APK signed with a different certificate as an in-place update to the installed official package. A recipient building a modified version can sign it with their own key and either:

1. install it after backing up any needed app data and uninstalling the official package; or
2. change the modified build's application ID and install it as a separate app.

The original private signing key and CI secrets are not included in the Corresponding Source archive. The project does not distribute private signing credentials. The documented modified-build path uses the recipient's own signing key.

## Technical controls and validation

The recovery branch carries the following controls onto the protected Build #897 application tree:

- committed npm lockfile v3 and `npm ci`;
- Node.js 24, Java 21, pinned Gradle wrapper and Android Gradle Plugin checks;
- immutable Webster 1828 and original 1915 ISBE source commits and Git blob verification;
- the five-resource provenance manifest and generated resource/third-party notices;
- complete pinned Matthew Henry and John Gill packs, each with 66 books and 1,189 chapters;
- GPL, copyright, trademark, installation and source documentation in the app package;
- APK-to-web-asset byte correspondence verification;
- recipient Corresponding Source archive assembly and clean extracted-source Android rebuild;
- explicit publication confirmation gate, with no automatic public release from ordinary CI.

A fresh CI run on the exact recovery branch must pass. The candidate must also be tested as an update over the protected public v2.1.7 APK using the same signing certificate before it can be described as install-compatible. These are engineering validation gates; they do not reopen the completed legal/resource assessment.

## Release rule

The public v2.1.7 Build #897 APK and its source baseline remain protected and unchanged. No merge to the production branch, release tag, public APK publication or downloads-page update is authorised by this assessment or by successful CI alone. Those actions require separate explicit approval.

Before a successor release is authorised, verify the exact APK and matching Corresponding Source archive, the checksum sidecars, the signing-certificate identity, clean source rebuild, all existing application regressions, and installation over the protected public APK. Publish the matching source archive and checksum alongside any GPL-covered APK distribution.
