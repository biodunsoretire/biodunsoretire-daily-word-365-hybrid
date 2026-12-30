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
