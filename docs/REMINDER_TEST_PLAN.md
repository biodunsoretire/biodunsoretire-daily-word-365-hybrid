# Native reminder verification checklist

This checklist applies only to the independent Capacitor hybrid app.

## Automated build gate
- [x] npm dependencies install.
- [x] Web assets build.
- [x] Capacitor Android project generation.
- [x] Capacitor plugin and asset synchronisation.
- [x] Android debug APK compilation.
- [x] Debug APK artifact upload.

## Device tests still required
- [ ] Install alongside the existing TWA; verify Android treats them as separate apps.
- [ ] Open the hybrid app and grant notification permission.
- [ ] Schedule a reminder 2–3 minutes ahead; confirm it arrives while the app is foregrounded.
- [ ] Repeat with the app in the background and the screen locked.
- [ ] Schedule a daily reminder and confirm it remains scheduled after force-stop/reopen.
- [ ] Restart the device and confirm the repeating reminder is restored by the Capacitor plugin.
- [ ] Change the device timezone and confirm the reminder follows local wall-clock time.
- [ ] Deny notification permission; verify the app explains why no notification can appear.
- [ ] Deny exact-alarm access; verify the app reports any inexact fallback warning.
- [ ] Turn the reminder off; verify it no longer fires.
- [ ] Re-enable with a different time/reference; verify there is only one active reminder.

## Known limitations at this stage
- The current hybrid UI is a technical shell with a reminder test surface, not the full Bible application.
- Reminder scheduling is implemented through Capacitor Local Notifications. Android OEM battery management can still affect delivery; device testing is required.
- A successful CI build proves compilation and packaging, not real-device delivery or reboot/timezone behaviour.
- The notification destination and Bible Memory Verse screen will be connected when the Bible UI is integrated.
