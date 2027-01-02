# Shadow IT Risk Engine — Desktop & Android App Build Guide

This repository is pre-configured for both **Desktop (Electron)** and **Android (Capacitor)** packaging, in addition to instant **PWA** installation.

## 1. Fastest Option (Online Package Builder — ~2 Minutes)
Use [PWABuilder](https://www.pwabuilder.com/) with the deployed app URL:
`https://ais-pre-jrj3n4rvre7w7mm5nkdpil-839667609392.asia-southeast1.run.app`

- **Android (`.apk` / `.aab`)**: Start -> Package for stores -> **Android**
- **Windows (`.msix`)**: Start -> Package for stores -> **Windows**

## 2. Build Native Desktop Installer Locally (Windows `.exe`, macOS `.dmg`, Linux `.AppImage`)
```bash
npm run build
npm install -D electron electron-builder
npx electron-builder --win   # or --mac / --linux
```
Output installers are generated in `./release/`.

The Electron wrapper (`electron/main.cjs`) automatically serves `dist/` locally on `127.0.0.1` so all assets, icons, and offline features work identically to production.

## 3. Build Native Android `.apk` Locally (Capacitor + Android Studio)
```bash
npm run build
npm install @capacitor/core @capacitor/android && npm install -D @capacitor/cli
npx cap add android
npx cap sync android
npx cap open android
```
In Android Studio, select **Build -> Build Bundle(s) / APK(s) -> Build APK(s)**.
The installable APK is written to:
`android/app/build/outputs/apk/debug/app-debug.apk`
