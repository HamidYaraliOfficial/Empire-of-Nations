# Empire of Nations — English guide

## Install
Copy `APK/empire-of-nations-1.0.0-release.apk` to an Android 7.0+ phone and open it (allow "install unknown apps"), or `adb install empire-of-nations-1.0.0-release.apk`. If the game hangs on the loading screen it prints a diagnostic (stage, error, WebView version, screen size) after ~12 s - send a screenshot.

## Play
New Game -> scenario / difficulty / mode / victory -> choose a country -> End turn (1 turn = 1 month). Drag = pan, pinch = zoom, double-tap = zoom. Tap a province for its panel. "Layers" switches the 12 map views. The menu (3 lines) opens Overview/Policies/Government, Diplomacy, Military, Economy/Trade, Technology, Construction, Statistics, Log, Achievements, Save/Load and Settings. Back button: closes a window / goes one level back / opens the pause menu in game / exits only from the main menu.

## Publish on Cafe Bazaar
Upload `APK/empire-of-nations-1.0.0-release.apk` (signed with the app-specific release key, not the debug key - see `APK/CERTIFICATE.txt`). Texts are in `CafeBazaar_Store_Texts.txt`, icon `Logo/app-icon-512.png`, screenshots `Screenshots/*` (1600x900). For updates raise `version` in `Source/package.json` and sign with the same key (`Keystore/`, confidential).

## Rebuild
```
cd Source && npm ci && npm run apk      # offline build: javac + dx + aapt + zipalign + apksigner (JDK 11+, Android build tools)
npm run data | npm run logo | npm run screenshots | npm run keystore
```
GitHub Actions workflow and the Gradle project (`Source/android`) were written but **not executed** here.

## Known limits
Android 7.0+ only (no Android 4); 3 scenarios (no historical ones); procedural provinces (838) and approximate statistics; simplified air/naval/supply; simple scenario editor only; Persian + English only; hotseat but no online multiplayer; saves in localStorage; not tested on a real phone or emulator (see `TEST_REPORT.md`).
