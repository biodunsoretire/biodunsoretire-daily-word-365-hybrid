# Existing-app integration inventory

This document records the first read-only inspection of the source repositories. It is an integration guide, not permission to change either source repository or copy all source assets.

## Web application repository

Source: `biodunsoretire/bible-study-app`, default branch `main`.

The current web application is centred on a large `index.html` entry point. Supporting top-level areas include:

- `offline-library/bible/`: bundled Bible data arranged by translation code and book JSON assets.
- `offline-library/`: additional offline study resources (inventory and licence review required before reuse).
- `dictionaries/`: Strong's, Smith's and Webster-related dictionary data and notices.
- `isbe.json.gz` and `isbe-headings.json`: encyclopedia data and headings.
- `manifest.json`, `sw.js`, `.well-known/assetlinks.json`: PWA/TWA web-install, service-worker and domain-association files.
- `scripts/` and `.github/workflows/`: existing data preparation and validation automation.

### Hybrid integration approach

1. Keep the current PWA's deployed entry point and service worker untouched.
2. Extract feature/data boundaries deliberately from the monolithic page rather than copying the full file wholesale.
3. Audit every bundled translation, commentary and dictionary licence/attribution before copying it into the hybrid app.
4. Rework offline caching for a bundled Capacitor asset model; do not assume the PWA service worker and web-origin storage semantics transfer unchanged.
5. Preserve user settings and reading progress only through an explicitly designed, tested data boundary. No user data migration is being performed at this stage.

## Existing Android TWA repository

Source: `biodunsoretire/daily-word-365-android-build`, default branch `main`.

The tracked Android support layer includes `LauncherActivity.java`, `BackgroundTtsService.java`, `DailyWordReminder.java`, `DailyWordReminderReceiver.java` and the native preparation script. Its current application namespace is `io.github.biodunsoretire.twa`.

The TWA repository is not the hybrid project's build base. Its native audio service, queue/refill logic, notification implementation and lifecycle must remain unchanged. Run #91 is a behavioural reference only.

## Hybrid project boundary

The hybrid app uses `io.github.biodunsoretire.dailyword365hybrid` and its own Capacitor-generated Android project, dependencies, workflow, signing configuration and release sequence. Do not copy TWA signing material, Digital Asset Links configuration or credentials.
