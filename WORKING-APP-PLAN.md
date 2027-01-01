# WORKING-APP-PLAN.md — Demo → 100% Real Working Android App

> Source: real Oppo audit `1001254296.mp4` (Library clean, but demo behavior) + `Record_2026-12-31-11-03-43` (11 UI bugs). Every phase is **one PR, zero fake mocks on native Android**, gated behind `!Capacitor.isNativePlatform()` for web fallback only. Follow `DESIGN.md` + `AGENTS.md` verbatim.

## Overview — 5 Verifiable Phases (one PR each)

| Phase | Screen | Goal | Verifiable on phone |
|---|---|---|---|
| **A** | Library scan | Real native bridge & video scanner — Grant Access / Pick Folder open real Android dialogs, MediaStore videos appear in 3-col grid | Install APK → Grant Access → real videos show → thumbnails load |
| **B** | Clip detail / preview | Real `content://` playback with play/pause/seek, fullscreen, real metadata | Tap thumbnail → plays real video |
| **C** | Bins / Rename / Share | Real SQLite Bins CRUD, single-line `New Bin`, real FileProvider share to CapCut/VN | Create bin → add clip → share |
| **D** | Settings / theme | Real Dark/Light/System toggle on `documentElement`, Gear icon, clean cache counts | Toggle light → screen turns white |
| **E** | On-device AI | Real EfficientNet-Lite0 vision tagging + opt-in whisper STT via sherpa-onnx | Tag appears, no fake timer |

---

## Phase A — Real Native Bridge & Video Scanner (DO THIS RIGHT AFTER THE .md)

**Audit native registration (root cause):**
- Audit `android/app/src/main/java/com/broll/clipbrain/MainActivity.java` to confirm `registerPlugin(VideoMetadataPlugin.class)`, `FrameSamplerPlugin`, `PcmAudioExtractorPlugin` are actually registered **BEFORE** `super.onCreate()` / `bridge` start. Capacitor annotation alone is not enough to guarantee bridge discovery on Oppo — add explicit `this.registerPlugin(...)` or `onCreate` `add()` call.
- Audit `android/app/src/main/AndroidManifest.xml` permissions: `READ_MEDIA_VIDEO` (API 33+ unbounded), `READ_EXTERNAL_STORAGE` `android:maxSdkVersion="32"` only, `ACCESS_MEDIA_LOCATION`, `WAKE_LOCK`, `FOREGROUND_SERVICE`. Verify no `MANAGE_EXTERNAL_STORAGE` ever requested.
- Audit `android/app/capacitor.build.gradle` and `capacitor.config.json` plugin list sync — run `npx cap sync android` and confirm `capacitor.plugins.json` contains `VideoMetadataPlugin`.

**Remove silent failure:**
- Remove silent `catch (e) { console.error(e); setPerm('denied') }` blocks around `Grant Access` and `Pick Folder` — replace with visible toast/status message (`uiToast` or inline error card) that shows `e.message` / `plugin not implemented` so user sees why `0 clips` forever.
- Surface permission denial: if user denies READ_MEDIA_VIDEO, show inline card `Permission denied — tap to retry / open Settings` with link to app settings, not silent `0 clips`.

**Ensure Grant Access opens real Android permission popup:**
- Wire `Grant Access` to real permission request via `VideoMetadataPlugin.checkPermission()` / `requestPermission()` (or Capacitor `Permissions` API) — must trigger system dialog on Oppo, not just console log.
- On grant, call `VideoMetadataPlugin.listVideos()` → `MediaStore.Video.Media.EXTERNAL_CONTENT_URI` query → map to `Clip` (id, uri, displayName, durationMs, width/height, fileSize) → save to SQLite (`clips` table) → extract real thumbnails via `FrameSamplerPlugin.getThumbnail(uri, 1s, 128×72)` and render in 3-col grid. On `0 videos`, show `No videos on device` not `No videos yet` mock.
- Verify bridge: if `Capacitor.isNativePlatform()` but `VideoMetadataPlugin.listVideos` throws `not implemented`, show toast `Bridge not registered — reregister MainActivity` and fix.

**Ensure Pick Folder opens real SAF picker:**
- Wire `Pick Folder` to real `Intent.ACTION_OPEN_DOCUMENT_TREE` via `VideoMetadataPlugin.pickFolder()` — must show Android folder chooser on Oppo, take persistable URI permission, query `DocumentsContract` children, save to DB, render.

**Sync & verify:**
- `npx cap sync android` → confirm `android/app/src/main/assets/capacitor.plugins.json` lists 3 plugins.
- `npm run check:licenses` `check:bloat <600KB` `tsc` `tests` `build` green → push → `ci-push.yml assembleDebug` green → install on Oppo → Grant Access → real videos appear.

---

## Phase B — Real Video Preview, Playback & Metadata

- Play real `content://` URIs in `VideoPreviewPlayer` with working `<video>` + `Capacitor.convertFileSrc` or native player, play/pause/seek, fullscreen toggle (`screen.orientation.lock('landscape')` only inside player).
- Show real clip metadata from `getMetadata(uri)` (width×height, duration, rotation, fps, bitrate, fileSize) — no fake `NEW`/`CC` unless real transcript exists.
- Verify portrait lock except player, no translucent header smear.

---

## Phase C — Real Bins CRUD, Smart Rename & CapCut/VN Share

- Remove `Open demo bin →` dead button (`Bin not found`) and all dev-note strings (`2-col studio • FolderIcon never trash…`, `Bins 10 & 11…`) from `BinsPage`.
- Fix `New Bin` to `min-h-[44px] px-4 rounded-xl whitespace-nowrap shrink-0` single line, use `FolderIcon` never trash for add/delete.
- Wire real SQLite `bins` + `bin_clips` CRUD (create/rename/delete/add/remove) via `@capacitor-community/sqlite`.
- Real share via `FileProvider content://com.broll.clipbrain.fileprovider/exports/...` + `FLAG_GRANT_READ_URI_PERMISSION` to CapCut (`lemon.lvoverseas`) / VN.

---

## Phase D — Real Theme Toggle, Clean Settings & Gear Icon

- Fix `Dark / Light / System` to switch `document.documentElement.classList` (`dark`/`light` + `matchMedia`) and `StatusBar` style live — not just pill highlight. Persist to `localStorage`.
- Replace Settings Sun icon with crisp **Gear SVG** in `AppShell.tsx` (check `DESIGN.md` Icons).
- Remove `"Not granted on web"` on native (`!isNative` gate), fake `42 MB / 200 MB`, `Sandbox note:`, `mock PCM`, `mock sherpa-onnx`, every `Directory.Data/...` visible string, and `Token preview` dev button.

---

## Phase E — Real On-Device Vision Tagging & Real Opt-In STT Wiring

- Lazy-load EfficientNet-Lite0 3.4 MB via `liteRT` / `tflite` only when user taps `Tag` — no eager import, keep `dist <600KB`.
- Real opt-in `sherpa-onnx` whisper packs (`tiny-q5_1` 32 MB) via `PackManager` with real `fetch` + SHA-256 + `Filesystem` to `Directory.Data/models/`, zero bytes on start.
- Show real progress bar + cancel that deletes `cache/pcm/*.pcm` — no fake `Indexing 42/100` timer.

---

## Working Rules (every phase)

- One screen, one PR — never redesign whole app at once.
- No fake mocks on native Android: gate all web fallbacks behind `!Capacitor.isNativePlatform()`; on native, always call real plugin and show real error toast if it fails.
- Real permissions: `READ_MEDIA_VIDEO` (33+) / `READ_EXTERNAL_STORAGE` (≤32) + SAF `ACTION_OPEN_DOCUMENT_TREE`; never `MANAGE_EXTERNAL_STORAGE`.
- Keep zero GPL/AGPL, `check:bloat <600KB`, `abiFilters arm64-v8a`, Drive ≤9 MB, honest CI vs real-phone reporting in `06-REAL-DEVICE-QA.md`.

