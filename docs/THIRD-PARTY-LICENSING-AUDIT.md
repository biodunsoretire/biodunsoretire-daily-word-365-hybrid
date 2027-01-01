# Third-party licensing audit — v2.1.7 review

**Status: open. This is an audit register, not a clearance certificate.**

## Scope

This review is based on the public v2.1.7 Build 612 source tag (`919ef7531ad4b52681e835b4b929a247d92dbce6`). The licensing proposal in earlier draft PRs #51–#53 was based on older v2.1.6 source and must not be assumed to apply cleanly to this release.

## Known boundaries

- The Daily Word 365 software licence must not be used to relicense Bible translations, dictionaries, commentaries, lexicons, fonts, images, audio, datasets, frameworks, libraries or other third-party materials.
- Each included resource requires its own source, edition, rights holder, licence/permission, attribution and redistribution assessment.
- API access or the ability to display a resource online is not by itself permission to bundle or redistribute it offline.
- Build-time inputs from the separate PWA repository must be identified and assessed separately from original Hybrid application code.
- Copyright ownership claims apply only to work actually authored by Abiodun Soretire, subject to contributor rights and third-party exclusions.

## Required checks before a GPL release

1. Reconcile every source file and generated asset in the exact v2.1.7 APK with its origin and rights status.
2. Verify all Bible editions and study resources against the exact packaged files and applicable permissions.
3. Inventory npm, Maven/Gradle, Capacitor, Android and GitHub Actions dependencies at the exact release versions; verify licence texts, notices and compatibility.
4. Identify any files authored by contributors, contractors or third parties and confirm the necessary rights and licence grants.
5. Verify icons, artwork, fonts, audio and other media ownership and permissions.
6. Generate and inspect the final in-app third-party notices from the exact dependency/resource set.
7. Verify the full Corresponding Source and installation information for the exact APK.
8. Obtain Nigerian intellectual-property legal review, including GPLv3 section 6 and the proposed trademark policy.

## Prior proposal status

PR #52 and stacked PR #53 contain earlier licensing and resource work, but they are draft proposals on an older source branch. They are not part of the v2.1.7 release tag. Their audits and build results are useful evidence, but must be rerun or reconciled against v2.1.7 before relying on them.
