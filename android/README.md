# Shadow IT Risk Engine — Android Studio Project

This `android/` folder is a complete, ready-to-open native Android Studio project with the entire **Shadow IT Risk Engine** app bundled inside `app/src/main/assets/www/` so it runs **100% offline** on any Android device (Android 7.0+).

## How to Open & Build APK in Android Studio
1. Open **Android Studio** -> click **Open** -> select this **`android/`** folder.
2. Wait for **Gradle Sync** to finish (Android Studio automatically downloads Gradle dependencies).
3. To run on your phone or emulator:
   - Connect your Android phone via USB (with **USB Debugging** enabled) or pick an Emulator.
   - Click the green **Run (▶)** button.
4. To generate an installable **`.apk`** file:
   - Click **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
   - Your APK is saved at:
     `android/app/build/outputs/apk/debug/app-debug.apk`
   - Copy it to your phone and tap it to install.

## Update Bundled App After Web Edits
Whenever you change files in `src/`, run:
```bash
npm run build
rm -rf android/app/src/main/assets/www/*
cp -r dist/index.html dist/assets dist/icon.svg dist/icon-maskable.svg dist/pwa-*.png dist/apple-touch-icon.png dist/favicon.ico dist/manifest.webmanifest android/app/src/main/assets/www/
```
Then re-run in Android Studio.
