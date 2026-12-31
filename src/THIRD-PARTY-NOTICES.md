# Daily Word 365 — third-party software notices

This file accompanies the application binary. The original Daily Word 365 software is separately licensed under GPL-3.0-or-later. Third-party software and content listed here retain their own licences.

## Android runtime libraries

The v2.1.6 Build 611 Android debug runtime dependency audit identified 123 Maven coordinates. POM metadata declares Apache License 2.0 for 122 coordinates. The remaining coordinate, `com.google.guava:listenablefuture:1.0`, has no licence declaration in its POM; its upstream Google Guava project is distributed under Apache License 2.0. The runtime graph is therefore treated as Apache-2.0-covered, subject to preserving each dependency's own copyright and NOTICE files. The full Apache License 2.0 text is included at `licenses/Apache-2.0.txt`.

The 33 additional Maven coordinates whose POMs omit licence declarations occur only in the Gradle build-tool graph, not the Android runtime graph. They are build-environment dependencies and are not included in the APK's runtime dependency closure. See the source audit for the exact build graph and unresolved upstream metadata.

## npm packages

The build's npm dependency inventory contains 95 package records. Every package declared a licence identifier in the audited dependency tree. The build generates a package-by-package register and copies available upstream licence texts into `third-party-licenses/` at build time. The generated register follows this section.

## Content resources

Bible translations, dictionaries, commentaries and other content are not relicensed by the software licence. Their own attribution and licence notices are shown in the in-app Copyright and Resource Licences screen and in the per-edition resource notices. In particular:
- Webster's 1828 dictionary data is subject to CC BY-SA 4.0.
- The pinned source register records prior Free Use Bible API Public Domain Mark 1.0 evidence. This Hybrid build verifies the exact pinned PWA source revision, selected pack inventories, gzip/JSON integrity and directory tree hashes against the commentary source lock; it does not fetch live catalogue metadata at runtime.
- Strong's lexicon text is public domain and attributed to Open Scriptures.
- ISBE is withheld pending verification of its exact digital source and redistribution rights.

Do not remove, obscure or replace third-party notices when redistributing the application.
