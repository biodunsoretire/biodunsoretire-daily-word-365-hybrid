# Architecture baseline

## Application identity

The hybrid edition is a distinct Android app:

- Application ID: `io.github.biodunsoretire.dailyword365hybrid`
- Existing TWA identity remains `io.github.biodunsoretire.twa`

Never reuse the existing TWA application ID, signing identity, Digital Asset Links relationship or release pipeline for the hybrid app.

## Runtime boundaries

### Web/application layer

The existing Bible application is the reference for user-facing Bible features and offline content. Reuse must be deliberate: first identify feature boundaries, data formats, licensing notices, storage assumptions and web/native bridge dependencies. Do not blindly copy the monolithic web app or its service-worker assumptions into the hybrid runtime.

### Native Android layer

Native Android modules own capabilities that must work when the web view is backgrounded or not running, especially:

- Reminder scheduling and cancellation
- Notification channels and runtime permission flow
- Exact-alarm capability checks and graceful inexact fallback
- Rescheduling after reboot, app replacement, time changes and timezone changes
- Persistent background audio service and media notification

Native scheduling must not depend on a JavaScript bridge remaining alive after the app is backgrounded.

### Data and offline resources

Define a migration-safe storage boundary before moving user settings or downloaded resources. Preserve translation attribution and licence files with every redistributed resource. API-licensed translations must continue to follow their publisher/API terms.

## Audio protection

Run #91 is the existing TWA's accepted background-audio behavioural baseline. The hybrid edition will have its own native audio implementation and tests. Do not edit the existing TWA audio code to implement or validate the hybrid edition.

## Release isolation

Maintain separate:

- Android application ID
- Gradle configuration and dependencies
- Signing key and protected CI secrets
- Version code/name sequence
- CI workflow and release artifacts
- App listing and user-facing identity

## Validation gates

Before a hybrid release, verify:

1. Both apps install and launch side by side.
2. Hybrid reminders survive process death, reboot and timezone changes.
3. Permission-denied and exact-alarm-unavailable paths are handled clearly.
4. Background audio continues with a persistent notification and reliable queue progression.
5. Offline reading and resource attribution are intact.
6. No credentials or signing material are committed.
