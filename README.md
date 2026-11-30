# Zeo Phone — Xz11 Ultra Emulator

A browser-based emulator of the Zeo Phone Xz11 Ultra running Zeo OS 5.5.
Liquid Glass UI, Zeo Island live activities, a notification shade, Spotlight
search, Contacts, Calendar, the Zeo Store, a share sheet, sound and haptics,
flashlight, custom photo wallpapers and a guided tour — plus 19 built-in apps,
themes and working device interactions (calls, timers, playback, camera, notes…),
all in plain HTML/CSS/JS with no build step.

## Run in a browser

```bash
cd web && python3 -m http.server 3001
```

Then open <http://localhost:3001>.

## Build the Android app

`web/` is the entire app; the Android wrapper in `android/` just hosts it in a
full-screen WebView and forwards the hardware back button.

```bash
./build-apk.sh        # needs ANDROID_SDK_ROOT with build-tools 34.0.0 + a JDK
```

The script bundles `web/` as assets and writes `ZeoPhone.apk` in the repo root.

## Layout

- `web/index.html` — phone frame, lock screen, home, overlays
- `web/styles.css` — Liquid Glass design system and app styles
- `web/zeo.js` — shared namespace: icons, helpers, state, storage, toast
- `web/apps1.js` — Photos, Music, ZecaLink, Phone, Messages, Zeila, Zeo AI
- `web/apps2.js` — Health, Files, Notes, Wallet, Maps, Clock, Weather, Calculator, Settings
- `web/apps3.js` — Contacts, Calendar, Zeo Store and its installable apps
- `web/system.js` — notifications + shade, Spotlight, share sheet, guided tour, flashlight, photo wallpapers
- `web/app.js` — system shell: theming, home, Zeo Island, navigation, switcher, control center, gestures
