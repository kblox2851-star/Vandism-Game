# VANDISM: AFTER HOURS

**Build 002 · v1.1.0**

The complete playable web source is mirrored in `www-source.tar.gz`; the GitHub build workflows unpack it before building. The working project folder contains the same files in `www/`.

A mobile-first, slightly eerie shop-management game about running a strange little shop after midnight. Serve the regulars, keep your shelves stocked, reinvest your earnings, and see how long the shop stays open.

## Links

- GitHub repository: https://github.com/kblox2851-star/Vandism-Game
- Playable web version: https://kblox2851-star.github.io/Vandism-Game/
- v1.1.0 test release: https://github.com/kblox2851-star/Vandism-Game/releases/tag/v1.1.0
- Android APK ZIP: https://github.com/kblox2851-star/Vandism-Game/releases/download/v1.1.0/Vandism-After-Hours-APK.zip

The APK ZIP contains the Android debug APK. Extract the ZIP, then install the APK on an Android device. This is a test/debug build, not a signed production release.

## Play locally

Open `www/index.html` in a modern browser, or run a static server from the project root:

```bash
npm install
npm start
```

## What's in Build 002

- Three order types with randomized customer dialogue
- Eight-customer shifts and timed patience
- Nightly events that change the shift's rules
- Customer personalities: some rush, some are happy to wait
- Service streaks, tips, ratings, shift bonuses, and lifetime records
- Four permanent upgrades: patience, storage, recipes, and neon sign
- Achievement badges and persistent local save data
- Responsive touch-first UI, keyboard shortcuts, synthesized sound effects
- PWA manifest, app icon, and offline caching

## Android APK

The project uses Capacitor. The GitHub Actions workflow at `.github/workflows/android-apk.yml` builds a **debug APK** for testing.

1. Open **Actions → Build Android APK → Run workflow** (or push a commit).
2. Download the `Vandism-After-Hours-APK` artifact from the completed workflow run.

The workflow creates the Android platform, syncs the web game, builds the debug APK, and uploads it as an artifact. A debug APK is suitable for testing and sideloading. A signed release build and Play Console setup are separate steps.

## Browser hosting

The workflow at `.github/workflows/pages.yml` publishes `www/` to a `gh-pages` branch. GitHub Pages should use the `gh-pages` branch root as its source. The workflow handles the publishing step automatically.

## Project structure

```text
www-source.tar.gz      # Canonical playable web source bundle
.github/workflows/     # Android APK and GitHub Pages workflows
capacitor.config.json  # Capacitor app configuration
package.json           # Build dependencies and scripts
```

## Save data

Progress is stored locally in the browser/device using `localStorage`. It does not sync between devices or accounts in this build. Clearing browser/app data can erase the local save.
