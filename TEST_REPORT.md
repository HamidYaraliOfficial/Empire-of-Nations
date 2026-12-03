# Test report (what was actually run — and what was not)

## Run
| Test | Result |
|---|---|
| Headless simulation, Modern World, 240 turns (20 game years), 180 countries | no NaN/crash; ~75-110 ms per turn on the build machine; wars start and end; countries fall, rebellions occur |
| Fractured World (100 turns) and Equal Powers (60 turns) | no crash/NaN |
| Save -> serialize (~0.5-0.65 MB) -> load -> next turn | OK |
| Browser flow in Chromium (phone UA, touch, 851x393, 800x450@2x, 393x851): menu, new game, country search/filter, start, end turn, province select, diplomacy, war declaration + peace, recruit, move orders, events, skip 12 months, 12 layers, all main modals, language fa<->en, save/load slots, hotseat 2 players, scenario editor + custom scenario, portrait layout | no JavaScript errors, no external network request |
| Old-engine test: WeakRef, FinalizationRegistry, replaceChildren, flat, flatMap, at, Object.fromEntries, replaceAll, allSettled removed before load | app boots and plays (boot.js polyfills) |
| Error-page test: game.js deliberately broken | boot.js prints stage, error, WebView version, WebGL2, screen size after ~12 s |
| es-check | bundle ES2018 OK (esbuild target chrome61); boot.js ES5 OK |
| CSS | logical properties removed (physical + RTL mirror rules); min() has fallbacks; no flex-gap/aspect-ratio |
| APK | v1+v2+v3 verified; certificate DN CN=Hamid Yarali (not Android Debug); no permissions; debuggable=false; minSdk 24 / targetSdk 34; versionCode 10000 |
| Clean rebuild from delivered Source (`npm ci`) | regenerated world data byte-identical; assets payload, classes.dex and manifest identical to the delivered APK |

## NOT run
- Installation/launch on a **real phone or Android emulator** (none available): the Java WebView shell (asset interception, Back bridge, immersive mode, cut-out) is unexecuted code.
- Real old System WebView (Chrome 64-86): only simulated by removing APIs in a modern Chromium.
- Frame rate / memory on real devices; sound output (audio is synthesised; never heard); touch feel.
- Gradle build and GitHub Actions workflow (written, not executed). Cafe Bazaar upload.
- Long-play balance beyond the simulation runs above.
