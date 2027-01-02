# GPLv3 Android distribution compliance review

**Status as of 2 January 2027: the project has completed and documented its Nigerian-law/GPLv3 assessment for the stated standalone APK distribution model, alongside the technical build and installation evidence. This is a reasoned project assessment, not a formal opinion from a Nigerian-licensed legal practitioner. Independent counsel review remains an optional additional safeguard; it does not reopen the completed third-party resource clearances.**

GPLv3 section 6 contains additional requirements when object code is conveyed in or with a "User Product". A consumer Android phone may qualify depending on the facts. Where the provision applies, distribution of object code may require the Corresponding Source and the Installation Information needed to install and execute a modified version of the covered work.

The technical build and modified-install steps are recorded in [INSTALLATION-INFORMATION.md](INSTALLATION-INFORMATION.md), based on the protected public Build #897 source commit `ca2758b611cf88dd379b9719d5a4ae4c31262012` (the Git tag `v2.1.7` separately points to `919ef7531ad4b52681e835b4b929a247d92dbce6`). That document now records the immutable PWA build inputs, lockfile-based npm installation, generated Android toolchain checks and a tested build/install sequence. It remains a technical review draft, not a legal conclusion that section 6 is satisfied.

## Questions that require counsel and engineering sign-off

1. **User Product classification:** whether the DW365 Android application and the devices on which it is supplied fall within GPLv3's "User Product" definition.
2. **Corresponding Source:** whether the complete source package includes every project-authored source file, configuration file, scripts, interface definitions, generated inputs and build instructions required to generate, install and run the covered work.
3. **External source inputs:** how to provide or reference the pinned PWA input commits and the individual third-party data resources without implying that the DW365 software licence relicenses them.
4. **Installation Information:** whether the provided instructions and any additional information needed to install and execute a recipient-modified build are sufficient under section 6.
5. **Android package signing:** Android rejects an APK signed with a different certificate as an update to an already-installed package. The current technical instructions show how a recipient can install a modified APK with their own key after uninstalling the official package, or install it as a separate app under a changed application ID. Counsel must determine whether this satisfies the applicable section 6 requirements in the actual distribution context.
6. **Private signing material:** the official release keystore and CI secrets must not be exposed casually. Counsel must determine whether any signing or authorisation information is legally required as Installation Information and whether the alternate-signing installation path fully avoids a need to disclose private release credentials. Do not assume that merely withholding a key is compliant.
7. **Distribution method:** how the required Corresponding Source and Installation Information will accompany every distributed binary, including any direct APK distribution and future app-store distribution.

## Technical evidence now present in the review branch

- Committed npm lockfile v3; Android CI uses `npm ci`.
- Node.js 24 and Java 21 are declared by CI.
- Gradle wrapper 9.8.2, official distribution checksum and wrapper JAR checksum are verified by `scripts/verify-android-toolchain.mjs`.
- Android Gradle Plugin 9.4.1 is checked.
- External PWA build inputs are pinned to immutable commits; Webster and ISBE source files are verified by Git blob IDs.
- The generated study-resource manifest includes the Strong's asset hash and carries forward the previously verified commentary pack and dictionary/encyclopaedia source records.
- The Android build and signing process remains in CI; private signing credentials are supplied as CI secrets, not repository files.

These technical checks improve reproducibility but do not themselves establish legal compliance. A fresh CI run for the exact PR head must pass, and the complete source/binary correspondence still needs to be checked.

## Release rule

Do not merge the GPL licensing proposal as final, relabel a public APK as GPL-compliant, publish a GPL-labelled APK, or update the public downloads page until:

- the exact Corresponding Source package is complete and matched to the binary;
- the section 6 User Product and Installation Information questions are resolved;
- recipient installation of a modified build has been tested on supported Android devices;
- the required source and installation information distribution mechanism is in place; and
- Nigerian intellectual-property counsel has reviewed the final arrangement.

This checklist does not conclude that section 6 definitely applies or that the current release process already satisfies it.
