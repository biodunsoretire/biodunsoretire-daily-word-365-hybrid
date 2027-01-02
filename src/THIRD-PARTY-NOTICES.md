# Daily Word 365 — third-party software and content notices

**Android candidate:** v2.1.8 · Build 613.

This notice accompanies the application binary. Original Daily Word 365 software authored by Abiodun Soretire is licensed separately under GNU GPL-3.0-or-later. Third-party software and content retain their own licences, copyright notices and attribution requirements; they are not relicensed by the application's GPL grant.

## Android runtime libraries

The carried-forward Android runtime dependency audit identifies 123 Maven coordinates. POM metadata declares Apache License 2.0 for 122 coordinates. The remaining coordinate, `com.google.guava:listenablefuture:1.0`, has no licence declaration in its POM; its upstream Google Guava project is distributed under Apache License 2.0. Preserve each dependency's own copyright and NOTICE files. The full Apache License 2.0 text is included at `licenses/Apache-2.0.txt`.

The 33 additional Maven coordinates with missing POM licence declarations occur only in the Gradle build-tool graph, not the Android runtime graph. They are build-environment dependencies and are not included in the APK runtime dependency closure. The completed dependency review and its evidence are recorded in the repository's third-party licensing audit; the prior review is carried forward rather than restarted without a changed dependency graph or new evidence.

## npm packages

The prior dependency inventory recorded 95 installed package name/version entries. The build regenerates a package-by-package register from the lockfile-resolved `node_modules` tree and copies available upstream licence and NOTICE texts into `third-party-licenses/`. The generated register is appended to this notice in the packaged web assets. The generator fails the build if a package lacks declared licence metadata or a standalone/supplied licence text.

## Content resources

Bible translations, dictionaries, commentaries, lexicons and encyclopaedia content are not relicensed by the software licence. Their individual attribution, source and licence terms are recorded in the in-app Copyright and Resource Licences screen and the generated `offline-library/RESOURCE-NOTICES.md` and `offline-library/resource-manifest.json` files.

The following established clearances are carried forward:
- **Webster's 1828 Dictionary:** CC BY-SA 4.0; preserve source attribution and ShareAlike notice.
- **Matthew Henry and John Gill commentaries:** prior project clearance and pinned complete offline packs, each covering 66 books and 1,189 chapters; retain the source/API Public Domain Mark 1.0 notices and attributions.
- **Strong's Hebrew and Greek Lexicon:** public-domain underlying lexical text; preserve Open Scriptures digitisation attribution.
- **ISBE:** only the pinned original 1915 five-volume edition edited by James Orr and published by The Howard-Severance Company is used. The project records its completed public-domain clearance for this exact edition. The 1929 Kyle revision, 1979–1988 Bromiley revision and later additions are excluded.
- **Bible translations:** each edition retains its own provenance, licence, attribution and rights-status record. A translation's appearance in the app does not grant blanket redistribution rights.

The generated resource manifest records actual packaged assets, coverage, hashes, source locks and each resource's own rights notice. It does not turn a source or API catalogue statement into a blanket licence for unrelated content.

Do not remove, obscure or replace third-party notices when redistributing the application.
