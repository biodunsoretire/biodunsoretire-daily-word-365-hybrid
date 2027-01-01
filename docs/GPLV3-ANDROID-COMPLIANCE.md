# GPLv3 Android distribution compliance review

**Status: required legal and engineering review before distributing Android binaries under GPL-3.0-or-later.**

GPLv3 section 6 contains additional requirements when object code is conveyed in or with a "User Product". A consumer Android phone may qualify depending on the facts. Where the provision applies, distribution of object code may require the Corresponding Source and the Installation Information needed to install and execute a modified version of the covered work.

Technical build and modified-install steps are recorded as a v2.1.7 Build 612 review draft in [INSTALLATION-INFORMATION.md](INSTALLATION-INFORMATION.md), based on source tag `v2.1.7` (commit `919ef7531ad4b52681e835b4b929a247d92dbce6`). That document is not a legal conclusion that the GPLv3 §6 requirement is satisfied.

Before publishing an APK under GPLv3, review:
- whether the DW365 Android application and the devices on which it is supplied fall within the GPLv3 "User Product" definition;
- what constitutes the Corresponding Source for the APK, including application source, build scripts, configuration and relevant interface definitions;
- what Installation Information is required for recipients to install and run their modified builds;
- whether Android package signing, signature-based update rules, permissions or distribution mechanisms create any obstacle to recipients installing a modified build;
- how to provide the required source and installation information alongside every distributed binary.

Do not publish signing secrets or private credentials. GPLv3 installation-information obligations must be assessed and met without exposing unrelated private credentials. Obtain advice from counsel familiar with GPLv3 before release.

This note is a compliance checklist, not a conclusion that section 6 definitely applies or that the current release process already satisfies it.
