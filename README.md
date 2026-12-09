# Vertix — Glassy Admin Dashboard & Checkout v2 Studio

A cross-platform frosted-glass Commerce Admin Dashboard & interactive Live Checkout v2 suite built for **Web, macOS, Windows, Linux, Android, and iPhone (iOS)** — with full animations inspired by [CodeXr UI Glassy Checkout v2](https://codexrui.com/components/glassy-checkout-v2).

## Platforms Supported

| Platform | Delivery Method |
|---|---|
| **Public Webpage** | Static zero-build ES-module site ready for GitHub Pages, Netlify, Vercel, or Cloudflare Pages |
| **iPhone / iPad (iOS)** | Instant Safari **Add to Home Screen** standalone PWA (with safe-area notch support & `apple-touch-icon`) + native **Capacitor** Xcode project |
| **Android Phone** | Instant Chrome **Install App** standalone PWA (maskable icons & offline Service Worker) + native **Capacitor APK** build |
| **macOS** | Native **Electron `.dmg` / `.zip`** (Apple Silicon & Intel, frameless hidden-inset titlebar) + Safari/Chrome Dock PWA |
| **Windows** | Native **Electron NSIS `.exe` & portable `.exe`** (with multi-res `.ico`) + Edge/Chrome PWA |
| **Linux** | Native **Electron `.AppImage` & `.deb`**, plus 1-command local Ubuntu desktop launcher (`./install-linux-app.sh`) |

## Features

- **Frosted-Glass Design System & Original Motion Physics**: Warm living-room interior backdrops, cursor-tracking radial spotlight, 3-layer spinning iridescent topbar orb with live character-by-character typewriter, sliding left rail & bottom dock indicators, 3D mouse-tracking card tilt + specular glare + radial `clip-path` color wipe + twinkling sparkles + sheen, Face ID hold-to-pay ring & laser scan, conic processing ring & emerald sonar confirmation.
- **Admin Dashboard**: Commerce Overview KPIs + interactive multi-period chart, Orders & Settlements table with receipt modal & CSV export, Catalog & Promo Codes manager live-synced to Checkout, and Configuration Studio + Quick Drawer (`C`).
- **Offline PWA & Share Modal**: Click **App** in the topbar for 1-click install, iPhone setup instructions, or copying the review link for your manager.

## Run Locally (Zero Build Step)

```bash
chmod +x start.sh
./start.sh
```
Open `http://localhost:4390`.

### Install Local Linux Desktop App Shortcut (Ubuntu / GNOME)
```bash
chmod +x install-linux-app.sh
./install-linux-app.sh
```

## Build Native Desktop & Mobile Packages

Push to GitHub with the included [`.github/workflows/deploy-and-build.yml`](.github/workflows/deploy-and-build.yml) workflow to automatically:
1. Deploy the live public webpage + PWA to **GitHub Pages** on every push to `main`.
2. Build **macOS `.dmg`**, **Windows `.exe`**, **Linux `.AppImage`/`.deb`**, **Android `.apk`**, and **iOS Xcode archive** on GitHub's native cloud runners when you tag a release (`git tag v1.0.0 && git push --tags`) or click **Run workflow** in GitHub Actions.

Or build locally on any machine with Node.js 20+:
```bash
npm install
npm run build:mac      # macOS .dmg & .zip
npm run build:win      # Windows .exe (NSIS + portable)
npm run build:linux    # Linux .AppImage & .deb
npm run mobile:android # Capacitor Android project
npm run mobile:ios     # Capacitor iOS Xcode project
```
