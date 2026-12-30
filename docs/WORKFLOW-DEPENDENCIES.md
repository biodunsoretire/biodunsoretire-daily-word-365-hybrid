# GitHub Actions dependency provenance

Audit date: 30 December 2026.

The workflows on this licensing branch pin the following third-party actions to immutable commit SHAs rather than floating major-version tags. The licence was checked from the `LICENSE` file at the pinned revision.

| Action | Pinned commit | Licence |
|---|---|---|
| actions/checkout | `11d5960a326750d5838078e36cf38b85af677262` | MIT |
| actions/setup-python | `a26af69be951a213d495a4c3e4e4022e16d87065` | MIT |
| actions/setup-node | `49933ea5288caeca8642d1e84afbd3f7d6820020` | MIT |
| actions/setup-java | `cf277c60eb25467037889841efdb72551f06f6c3` | MIT |
| actions/upload-artifact | `ea165f8d65b6e75b540449e92b4886f43607fa02` | MIT |
| android-actions/setup-android | `9fc6c4e9069bf8d3d10b2204b1fb8f6ef7065407` | MIT |

Upstream repositories:
- https://github.com/actions/checkout
- https://github.com/actions/setup-python
- https://github.com/actions/setup-node
- https://github.com/actions/setup-java
- https://github.com/actions/upload-artifact
- https://github.com/android-actions/setup-android

These actions are build/CI dependencies, not Android application runtime libraries. Their MIT notices must be preserved if their source code is redistributed; use of hosted GitHub Actions does not itself bundle their action code into the APK. Re-check pinned commits and licences when workflow actions are upgraded.

This register does not replace the separate npm and generated Maven/Gradle dependency audit.
