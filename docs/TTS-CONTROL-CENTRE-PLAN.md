# Daily Word 365 TTS Control Centre

## Goal

Provide one consistent, expandable playback control surface across Bible Reader, Reading Plan and Deep Study, while retaining the existing native Android background TTS service, media notification, queue/refill behaviour and verse-follow highlighting.

## User experience

### Compact floating playback bar
- Show only while playback is active or paused.
- Display current passage/verse and playback state.
- Controls: previous verse, play/pause, next verse, stop, and expand settings.
- Remain reachable without obscuring scripture; respect safe-area insets and app themes.

### Expanded settings panel
- Speech rate with a continuous slider and readable preset labels.
- Pitch control.
- Voice/language selection populated from voices actually installed and supported by Android TTS.
- Voice preview.
- Reading scope: selected verse, current chapter, or continuous reading where the translation's audio policy permits it.
- Repeat: off, current verse, current chapter/passage.
- Auto-continue to next chapter (only where the existing reader queue can safely supply the next chapter).

## Architecture

1. Keep `BackgroundTtsService` as the single native playback engine. Do not replace it or weaken foreground-service, notification, wake-lock, queue-refill, or task-removal behaviour.
2. Extend `DailyWordTtsPlugin` with explicit, validated operations for reading available voices and updating active playback settings/navigation.
3. Add a shared web-layer TTS controller that owns persisted preferences and a single app-wide playback state, and exposes a small API to the three scripture-reading sections.
4. Refactor each section to request playback through that controller rather than maintaining independent playback settings.
5. Keep translation-specific audio policy checks in place. Voice availability is device/engine dependent; do not promise a language/accent that the device does not provide.
6. Store preferences locally with safe defaults and schema/version validation. Never persist a transient queue or scripture text.

## Behaviour and safety requirements

- Settings changes must apply to active playback without restarting the chapter or losing the current verse position.
- Previous/next navigation must be bounded to the active queue; continuous queue refill must remain compatible.
- Repeat-current-verse and repeat-current-chapter must be deterministic and distinct.
- Pause/resume must preserve the current utterance offset.
- Stop must clear active state and the floating bar.
- A section change must not accidentally stop playback unless the existing navigation behaviour explicitly requires it.
- App restart/process recreation must not produce a stale "playing" UI state.
- Unsupported voice/language choices must fall back gracefully and explain availability.
- Maintain dark/light theme support, accessibility labels, minimum touch targets and screen-reader announcements.

## Validation gates

- Unit tests for preference validation, persistence, rate/pitch clamping, repeat modes and queue navigation.
- Native tests/build checks for plugin method contracts and voice enumeration.
- Integration tests for all three reading sections using the same controller.
- Regression checks for translation audio restrictions, continuous queue refill, verse highlighting, notification controls, background playback and screen-awake behaviour.
- Device test on the user's Android device before any public release.

## Protected scope

Do not modify the separate TWA background audio implementation or its protected PR #35 / PR #65 work. This feature targets the hybrid Android repository only.


## Non-negotiable preservation requirements

- Preserve every existing audio control and its current behaviour in Bible Reader, Reading Plan, Deep Study, and any other section that currently exposes audio controls. The floating bar is an additional shared surface, not a replacement for section-level controls.
- Preserve the current native Android background TTS service, foreground media notification, pause/resume, stop, queue and continuous-refill behaviour, wake-lock handling, task-dismissal continuity, and verse-follow highlighting. Do not rewrite or replace the established background-audio implementation.
- Keep all existing entry points and translation-specific audio permissions working. A regression in any existing control or background playback path blocks merge and release.
- The new shared controller must adapt to and coordinate existing controls; migrate incrementally with compatibility adapters rather than removing section-specific controls.

## Third-party TTS engine support

Provide a dedicated **TTS engine** choice in settings, separate from voice selection:

- Enumerate Android TTS engines/services installed on the device and let the user choose the preferred engine where Android exposes it.
- Show the current/default engine and its available voices/languages; refresh the voice list when the engine changes.
- Provide an **Install / manage engines** action that opens Android's supported Text-to-Speech settings or engine installation route. Do not silently download or sideload engine APKs.
- Explain that third-party engines must be installed and enabled in Android first, and that voice/language availability, quality, network needs, licensing and offline capability are determined by that engine.
- Detect missing, disabled, incompatible or unavailable engines and fall back safely to the system default without losing the user's other TTS preferences.
- Keep engine selection user-controlled; do not bundle or redistribute third-party engine software or imply that arbitrary voice files can be imported.
- If a future downloadable voice-pack/import mechanism is considered, it requires a separately designed, trusted, vendor-supported format and security/licensing review. It is not part of this initial implementation.
- Validate engine switching during active playback, after app restart, and during background playback. Never interrupt or corrupt an existing session unexpectedly; apply changes at a safe utterance boundary or ask the user to restart playback.

## Implementation progress

### Native engine-selection foundation
- Added a Capacitor bridge method to enumerate Android TTS engine services currently installed and visible to the app, including display name, package name, system-default status and saved DW365 preference.
- Added validation and local persistence for a preferred engine package. The selected engine applies to the next playback session; changing it does not interrupt an active background session.
- Added an action to open Android's Text-to-Speech settings for installing, enabling and managing engines.
- Updated the native background service to initialize the saved preferred engine and fall back to Android's default engine if the selected engine is missing or fails initialization.
- Added Android package-visibility declaration for TTS engine services.
- This is the native foundation only. The settings UI, voice enumeration, rate/pitch controls, live settings application, navigation/repeat modes and shared floating controller remain outstanding.
- No release-branch changes, PR, APK, device test or public release have been made for this feature.
