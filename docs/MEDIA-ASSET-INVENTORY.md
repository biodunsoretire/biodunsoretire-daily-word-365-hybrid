# Media and visual asset inventory — v2.1.7 review

**Status:** Run #944 APK inventory completed. Native launcher and splash asset provenance has now been verified against the exact Capacitor 9.2.1 Android template. This is an evidence record, not a legal opinion or a final release approval.

## Run #944 APK inventory

- Workflow run: `53206945918`
- Source commit: `241bbcb2a9929d76a61d22afea350a7f8c4b30a9`
- Artifact: `daily-word-365-hybrid-signed` (32,949,349 bytes)
- Artifact ZIP SHA-256: `20aec582f5a4b5d700fd459f9e25dea4592cc9d49064b7da3fc18fed6d9c821d`
- Extracted APK: `Daily-Word-365-Hybrid.apk` (33,600,451 bytes)
- APK SHA-256: `7488a30bbeb8bb692b70b3b4420e15f95cce39607fbd9cac3606027f79afdcbe`

The APK archive contains 192 image files. The native launcher and splash asset paths are:

- Launcher icon, foreground and round variants under `res/mipmap-{mdpi,hdpi,xhdpi,xxhdpi,xxxhdpi}-v4/`.
- Splash images under `res/drawable/splash.png`, `res/drawable-land-*-v4/splash.png` and `res/drawable-port-*-v4/splash.png`.

## Verified Capacitor template provenance

All 26 launcher and splash PNG files in the Run #944 APK were compared byte-for-byte using Git blob SHA-1 identities against the corresponding files in the official `ionic-team/capacitor` repository's `9.2.1` release tag. Every APK file's Git blob hash exactly matches its upstream template counterpart.

- Upstream repository: https://github.com/ionic-team/capacitor
- Release tag: `9.2.1`
- Release commit: `d38050b68fda01ee418dbb4d31435307d3d3d98e`
- Template root: `android-template/app/src/main/res/`
- Upstream repository `LICENSE` blob: `c3e903bdded1959466a54a74dd3e9361481f8144`
- Upstream licence: MIT, copyright `2017-present Drifty Co.`

The APK's generated `THIRD-PARTY-NOTICES.md` lists `@capacitor/android` version `9.2.1` under MIT and points to `third-party-licenses/_capacitor_android-9.2.1-LICENSE`. That bundled file contains the MIT notice and Drifty Co. copyright line. The match establishes that the blue geometric launcher/splash mark is the unmodified Capacitor 9.2.1 template artwork, not original Daily Word 365 artwork. It is therefore recorded as third-party template material, not as the owner's original brand identity.

### Exact upstream blob identities

Each hash below is the Git blob SHA-1 of the APK file and the matching upstream template file. APK resource directory names include Android's generated `-v4` qualifier; the corresponding source template directories do not.

| APK resource | Matching upstream template blob |
|---|---|
| `res/drawable-land-hdpi-v4/splash.png` | `e31573b4fc93e60d171f4046c0220e1463075d9e` |
| `res/drawable-land-mdpi-v4/splash.png` | `f7a64923ea1a0565d25fa139c176d6bf42184e48` |
| `res/drawable-land-xhdpi-v4/splash.png` | `807725501bdd92e94e51e7b2b0006f69e0083a0b` |
| `res/drawable-land-xxhdpi-v4/splash.png` | `14c6c8fe39fcd51a0414866ad28cbe8ff3acb060` |
| `res/drawable-land-xxxhdpi-v4/splash.png` | `244ca2506dbe0fd8f6a05520ac7d1a629ea81438` |
| `res/drawable-port-hdpi-v4/splash.png` | `74faaa583c8221c27a8cb822c3fbe218bafa3299` |
| `res/drawable-port-mdpi-v4/splash.png` | `e944f4ad4e1ca1c8cf9a87b366acc01c4e5c1616` |
| `res/drawable-port-xhdpi-v4/splash.png` | `564a82ff954aec267492467c0169a270c4e8fea9` |
| `res/drawable-port-xxhdpi-v4/splash.png` | `bfabe6871a17a5e95b78fb30d49b7d2b4d2fe4c0` |
| `res/drawable-port-xxxhdpi-v4/splash.png` | `6929071268eb03ee0f088142b6523566b78550e2` |
| `res/drawable/splash.png` | `f7a64923ea1a0565d25fa139c176d6bf42184e48` |
| `res/mipmap-mdpi-v4/ic_launcher.png` | `72905b854cb4d39e8717090424302e370239a08e` |
| `res/mipmap-mdpi-v4/ic_launcher_foreground.png` | `8ed0605c27c764f865674ab0b14c859a1ba29ce6` |
| `res/mipmap-mdpi-v4/ic_launcher_round.png` | `9502e47a2c575c50c925b987f397bc5244c57b90` |
| `res/mipmap-hdpi-v4/ic_launcher.png` | `c023e50595074292c7361183a64de08cf9686c9c` |
| `res/mipmap-hdpi-v4/ic_launcher_foreground.png` | `2127973b2d318df7085734d236d0ec649a2b0292` |
| `res/mipmap-hdpi-v4/ic_launcher_round.png` | `b441f37d6a2a58cfdda841fbc8148a474a4ece3f` |
| `res/mipmap-xhdpi-v4/ic_launcher.png` | `4d1e077104cd61e6a4c3707e87363b523077245a` |
| `res/mipmap-xhdpi-v4/ic_launcher_foreground.png` | `df0f15880bee46332dfc6622583215194f948b0f` |
| `res/mipmap-xhdpi-v4/ic_launcher_round.png` | `853db043d8a21a3f2429bb521e373e8b1d39cacd` |
| `res/mipmap-xxhdpi-v4/ic_launcher.png` | `6cdf97c1196d48e9833487ff6de7c4cfc4e1232d` |
| `res/mipmap-xxhdpi-v4/ic_launcher_foreground.png` | `2960cbb6104b915c84760f889deed9bff2b3e17a` |
| `res/mipmap-xxhdpi-v4/ic_launcher_round.png` | `8e3093a86fffb4d02383785a46189822142d5607` |
| `res/mipmap-xxxhdpi-v4/ic_launcher.png` | `46de6e255a95abb68a915d7cb45776d890768922` |
| `res/mipmap-xxxhdpi-v4/ic_launcher_foreground.png` | `d2ea9abed395c5fb38369a54896c51c8e8bdff72` |
| `res/mipmap-xxxhdpi-v4/ic_launcher_round.png` | `a40d73e9c68ea638c28c7b13e4bcd1e179a3a102` |

## DW365 source artwork paths

An earlier draft of this inventory referred to `src/icon.svg`, `src/icon-192.png` and `src/icon-512.png` as source artwork paths. Direct checks against the current PR #56 head returned 404 for `src/icon.svg`; those paths are not established as present in this v2.1.7 review branch. They are not used as evidence of original ownership and are not claimed as artwork included in this APK. Any future DW365-specific icon must have its own source/creator record and asset-level licence review before replacing the Capacitor template artwork.

## Fonts and audio

A full APK archive inventory for Run #944 found no bundled `.ttf`, `.otf`, `.woff`, `.woff2`, `.mp3`, `.m4a`, `.ogg` or `.wav` files. TTS output is generated at runtime through the Android text-to-speech service rather than distributed as recorded audio files.

## Third-party framework resources

The APK also contains AndroidX/Android framework drawable resources and native library resources. Those belong to the resolved Android runtime dependency graph and are covered by the separate Maven/Gradle dependency inventory and required upstream notices, not by the DW365 artwork register.

## Evidence limits and remaining work

- The 26 exact template-file matches and the packaged MIT notice resolve the origin/licence record for the native launcher and splash graphics in this candidate.
- This does not establish the provenance of unrelated or future DW365 artwork, translations, commentary, fonts or media.
- Repeat this inventory if the native template assets change.
- Continue the separate authorship/contributor review, complete Corresponding Source and Android GPLv3 §6 Installation Information verification, and final binary-to-source/resource correspondence checks.
- This inventory is not a legal opinion and does not authorise merge, release publication, or public downloads-page changes.


## Protected public Build #897 APK cross-check

The exact public v2.1.7 Build #897 artifact was independently downloaded and inspected during recovery. APK SHA-256: `5aa7dd4a8b6fc222f4867d2d32adb3d1e246392e1053e8864203f6abbab1f16c`. This is a separate APK from the later Run #944 inventory recorded above. The #897 archive's visual-asset findings must not be inferred from Run #944; the Run #944 source-template provenance result remains carried forward as later evidence, and the #897 binary hash is recorded separately in the Corresponding Source manifest.
