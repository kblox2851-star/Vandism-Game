# VANDISM: AFTER HOURS

**Build 002 · v1.1.0**

The complete playable web source is also mirrored in `www-source.tar.gz`; both GitHub build workflows unpack it before building. The working project folder contains the same files in `www/`.

A mobile-first, slightly eerie shop-management game about running a strange little shop after midnight. Serve the regulars, keep your shelves stocked, reinvest your earnings, and see how long the shop stays open.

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

1. Push the project to a GitHub repository on the `main` branch.
2. Open **Actions → Build Android APK → Run workflow** (or push a commit).
3. Download the `Vandism-After-Hours-APK` artifact from the completed workflow run.

The workflow creates the Android platform, syncs the web game, builds the debug APK, and uploads it as an artifact. A debug APK is suitable for testing and sideloading. A signed release build and Play Console setup are separate steps.

## Browser hosting

The workflow at `.github/workflows/pages.yml` publishes `www/` to GitHub Pages. Enable GitHub Pages with **GitHub Actions** as the source in the repository settings, then run **Deploy playable web game** from the Actions tab.

## Project structure

```text
www/                  # Browser/PWA game (source of truth)
.github/workflows/    # Android APK and GitHub Pages workflows
capacitor.config.json # Capacitor app configuration
package.json          # Build dependencies and scripts
```

## Save data

Progress is stored locally in the browser/device using `localStorage`. It does not sync between devices or accounts in this build. Clearing browser/app data can erase the local save.
