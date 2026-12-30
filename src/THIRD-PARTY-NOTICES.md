# Daily Word 365 — third-party software notices

This notice covers third-party software identified in the locked production dependency graph and the signed Android debug APK inspected for the licensing review. It is separate from the Bible translation, dictionary and commentary resource notices.

## Capacitor Android and Core — MIT License

Packages:
- `@capacitor/android` 9.2.1
- `@capacitor/core` 9.2.1

Copyright (c) 2017-present Drifty Co.

MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Capacitor Local Notifications — MIT License

Package:
- `@capacitor/local-notifications` 9.0.1

Copyright 2020-present Ionic
https://ionic.io

MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## tslib — 0BSD License

Package:
- `tslib` 2.9.1

Copyright (c) Microsoft Corporation.

Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

## Google Guava ListenableFuture — Apache License 2.0

Runtime artifact:
- `com.google.guava:listenablefuture:1.0`

The signed APK inspection found the ListenableFuture class in the DEX payload. Maven Central's artifact record identifies this artifact as Apache License 2.0. The full Apache License 2.0 text is included in the APK under the AndroidX `META-INF/.../LICENSE.txt` entries listed below. Project source: https://github.com/google/guava. Artifact record: https://central.sonatype.com/artifact/com.google.guava/listenablefuture/1.0.

## AndroidX — Apache License 2.0

The inspected APK contains these Apache-2.0 licence files:
- `androidx.annotation:annotation` — `META-INF/androidx/annotation/annotation/LICENSE.txt`
- `androidx.collection:collection` — `META-INF/androidx/collection/collection/LICENSE.txt`
- `androidx.lifecycle:lifecycle-common` — `META-INF/androidx/lifecycle/lifecycle-common/LICENSE.txt`

The full Apache License 2.0 text is included in each listed APK licence file. Apache License 2.0: https://www.apache.org/licenses/LICENSE-2.0.

## Build-only dependencies

The following development/build dependencies are not included in the APK runtime payload and are not re-licensed by Daily Word 365:
- `@capacitor/cli` and its transitive dependencies, including packages under the Blue Oak Model License 1.0.0.
- TypeScript and its build-time dependency graph.
- Gradle, Android Gradle Plugin and build-tool-only Maven coordinates.

Their licences are recorded in `docs/THIRD-PARTY-LICENSING-AUDIT.md`. Blue Oak Model License 1.0.0 requires recipients of any distributed copy of those packages to receive the licence text or a link: https://blueoakcouncil.org/license/1.0.0.

This notice is based on the inspected lockfile and APK build. Re-run the dependency audit and regenerate this notice whenever production dependencies or the Android runtime graph change.
