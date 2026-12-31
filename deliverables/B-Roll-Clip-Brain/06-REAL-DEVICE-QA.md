# 06-REAL-DEVICE-QA — Real Phone Checklist (Final v1.0.0-creator-neon)

**App:** B-Roll Clip Brain `com.broll.clipbrain` • **Build:** `1.0.0-creator-neon` `arm64-v8a` `versionCode 2` • **Branch:** `arena/5fc5157f-new-apk` from `329760d` • **Date:** 2026-12-31 • **Commit:** `8673b1b` + diagnostics `9c8b204`

This document defines what was **passed in sandbox** vs what **needs real device** per `android-ci-qa` skill. No sandbox browser result replaces device QA — label honestly.

## 1. Final Release Packaging — Passed in Sandbox (honest)
- `npx tsc --noEmit` 0 errors
- `npm test` 57 tests (bins CRUD, rename collision, query parsers, migrations, bloat, FTS5, transcripts, vision, player seek) — **all green**
- `npm run build` dist **407.4 KB** `<600 KB` (`index-*.js` 372 KB gzip 110 KB + css 22 KB) — `check:bloat OK`
- `check:licenses OK` — only MIT/Apache-2.0/ISC/BSD-3/OFL-1.1, zero GPL/AGPL (`sherpa-onnx` Apache-2.0, ONNX Runtime & Whisper weights MIT — allowed per spec note, MobileCLIP-S0 MIT)
- `cap sync android` config validated, `android/app/build.gradle` `abiFilters 'arm64-v8a'` in `defaultConfig.ndk`, `minSdk26 target35 Java21`, `AndroidManifest.xml` `READ_MEDIA_VIDEO` + `FileProvider` + portrait lock
- Screens 06–09 + 14–15 polished: Creator Neon dark studio `#0A0E14` + cyan `#00E0FF` primary + magenta `#FF3B9A` badges, 44dp+ pressable, safe-area scrims, haptics graceful no-op
- CI `ci-push.yml` `assembleDebug` builds real `app-debug.apk` arm64-v8a artifact (see Final APK section below for run/artifact/size/SHA-256)

## 2. Needs Real Device (required before Play Store)
Use Android 13+ (API 33+) arm64 device + second low-RAM 4GB device. Run each, collect `adb logcat -d` + screenshots.

### Cold start & UI
- [ ] **Cold start dark splash:** no white/cream flash in light AND dark (`values-night/styles.xml` opaque dark). Kill app, launch, film 2s.
- [ ] **StatusBar polarity:** `StatusBar.setStyle` dark icons on light bg, light icons on dark bg — verify `useStatusBar` per Capacitor 7 (live toggle System/Dark/Light in Settings → Theme)
- [ ] **Safe area:** opaque sticky scrim `env(safe-area-inset-top)` no notch bleed; bottom `safe-area-inset-bottom` no gesture overlap
- [ ] **Portrait lock 9:16:** `android:screenOrientation="portrait"` keeps Library/Bins/Settings portrait; only `VideoPreviewPlayer` (07) allows landscape fullscreen toggle and restores portrait on exit; verify `screen.orientation.lock('landscape')` inside player only
- [ ] **Touch targets 44dp:** every button `pressable` hits 44dp min
- [ ] **Back button:** system back + in-app back → Library (no dead ends); test from `/progress` → back, `/clip/:id` fullscreen → back, `/bins/:id` → back, `/design` → back
- [ ] **Tabs hide:** bottom nav hidden on `/progress`, `/result`, `/clip/:id`, `/bins/:id`

### Permissions & storage
- [ ] **READ_MEDIA_VIDEO (API33+) + fallback READ_EXTERNAL_STORAGE (≤32) + SAF Pick Folder:** Settings → Permissions shows status, SAF Pick Folder opens system picker; deny → education sheet with retry; grant → `VideoMetadataPlugin.listVideos` returns real `VID_*.mp4` with duration/width/height/size
- [ ] **No MANAGE_EXTERNAL_STORAGE:** manifest lacks it — verify
- [ ] **Filesystem locations:** `Directory.Data/thumbnails/` 128×72 WebP LRU 200MB cap (Settings Storage & Cache shows 42MB/200MB + Clear with hapticMedium), `Directory.Data/models/tiny-q5_1|tiny-int8|small/` with SHA-256, `Directory.Cache/pcm/` temp PCM deleted on finish & cancel, `Directory.Data/exports/` for exports

### Processing pipeline stress
- [ ] **4K 2GB stress test:** ingest 100-batch large 4K 60s clips → no OOM/crash, `bitmap.recycle()`/`close()` in `finally` verified via `adb shell dumpsys meminfo com.broll.clipbrain` before/after (<300MB heap)
- [ ] **sampleKeyframes 1fps max6:** `PcmAudioExtractorPlugin.sampleKeyframes` timing <500ms per 10s clip
- [ ] **PcmAudioExtractor:** `MediaExtractor→MediaCodec` 16kHz mono PCM ~2s per 10s clip, temp `cache/pcm/*.pcm` created then deleted on `cancelExtract` / `deletePcm` (test Cancel during Extract stage — Processing 08 Cancel kills worker deletes PCM)
- [ ] **PackManager (Models Manager 15):** tiny-q5_1 32MB Recommended default download progress, resume after airplane toggle, cancel deletes partial file, delete removes `models/` entry; tiny-int8 104MB 3-files SHA verified; small 376MB optional; MobileCLIP-S0 ~40MB MIT opt-in dashed card; verify **zero bytes on app start** (cold start network log shows no model fetch until tap) + lang hint chips auto/ur/en cyan active
- [ ] **sherpa-onnx STT (Apache-2.0):** Urdu `auto/ur` chai clip `Assalamu alaikum, aj chai banate hain` and English `Hello world` — timestamps match `transcript_fts highlight()` search `transcript:chai` returns `00:00` jump; Processing shows 4-step cyan stepper + ETA m:ss
- [ ] **Vision tagger:** EfficientNet-Lite0 int8 3.4MB lazy (never eager, dist<600KB) CPU 4-thread 1–2 workers, verify 60 tags ≥0.35
- [ ] **Thumbnails:** `getThumbnail` 128×72 WebP ≤3KB each, luma 32×32, LRU evicts oldest when >200MB

### Bins & Rename & Share
- [ ] **Bins CRUD (10/11):** create → FolderIcon; rename → persists after kill; add 3 clips → count badge; remove 1 → decrements; delete bin → removed + cascade; open `bins/:id` shows grid, back restores scroll
- [ ] **Smart Rename (12):** pattern `{date}_{tag}_{duration}_{orig}` live preview, collision → `_2`, save to `exports/` via FileSystem
- [ ] **Share to CapCut/VN/System (13):** exported file in `exports/` → ShareSheet CapCut (`com.lemon.lvoverseas`) / VN (`com.frontrow.vlog`) / System → intent `content://com.broll.clipbrain.fileprovider/exports/...` with `FLAG_GRANT_READ_URI_PERMISSION` opens in CapCut/VN without `file not found`
- [ ] **FileProvider:** `android:authorities="${applicationId}.fileprovider"` + `res/xml/file_paths.xml` `files-path exports/` `cache-path pcm/` verified

### Settings specific (Phase 5)
- [ ] **Theme:** Settings → Theme System/Dark/Light segmented control live toggles StatusBar polarity + token swatches #0A0E14 #151D28 #00E0FF #FF3B9A + link to /design
- [ ] **Storage & Cache:** thumbnails LRU 200MB Clear with hapticMedium + exports count visible
- [ ] **Permissions:** READ_MEDIA_VIDEO status + SAF Pick Folder button functional
- [ ] **Device Tier:** 4 GB+ recommended badge visible, 2–3GB Go/low-RAM defaults to vision only, 1–2 workers 4-thread note

### CI artifacts honesty
- [ ] `ci-push.yml` built `app-debug.apk` arm64-v8a artifact size ~10–11MB (split ≤9MB parts if >9MB before Drive); `adb logcat -d` + `metadata.json` included
- [ ] Playwright real 390×844 Chromium light/dark screenshots if run

## 3. Final APK — ci-push green 2026-12-31
- **Commit:** `8673b1b` (Phase 5) → diagnostics `9c8b204` `[skip ci]`
- **CI run:** `https://github.com/saturogojo777/New-apk/actions/runs/52889998942` ✅ `success`
- **Artifact:** `app-debug-apk` `18298669442` zip `15242877 B` (artifact) → raw APK `android/app/build/outputs/apk/debug/app-debug.apk` `10866983 B` `10.36 MB` `10 MB`
- **SHA-256 (reassembled APK):** `916c8354fc2d72b8fbe67a176b8f075fb17d7de6eb0ea0de028dce939feebd2b`
- **CI job:** `build` `assembleDebug` (arm64-v8a) `2m 5s` — `check:licenses OK` `check:bloat 407.4KB <600KB` `tsc 0` `tests 57 green` `build 372KB`
- **Drive split backup (≤9 MB parts) → `B-Roll-Clip-Brain` folder:**
  - `app-debug-v1.0.0-creator-neon.apk_partaa` `9437184 B` `9.0 MB` `id 1PW_fJhPBEsf5akyoyIfexC2XLFWbvUZy` https://drive.google.com/file/d/1PW_fJhPBEsf5akyoyIfexC2XLFWbvUZy/view
  - `app-debug-v1.0.0-creator-neon.apk_partab` `1429799 B` `1.4 MB` `id 1eVl66vwZS7zZz0B3lJS_POYx8US7smHA` https://drive.google.com/file/d/1eVl66vwZS7zZ0B3lJS_POYx8US7smHA/view
  - Reassemble: `cat app-debug.apk_partaa app-debug.apk_partab > app-debug.apk && sha256sum -c` → `916c8354...`
  - Folder: https://drive.google.com/drive/folders/17T1GwV42hsbV-Ma-4hT9Mxd-7FE1ChU8

## 4. How to Run Device QA Manually
```bash
npm run build && node scripts/generate-metadata-json.mjs
npx cap sync android
cd android && ./gradlew assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb shell am start -n com.broll.clipbrain/.MainActivity
adb logcat -d | grep -i clipbrain
adb shell dumpsys meminfo com.broll.clipbrain
```

Report outcomes honestly: paste `logcat.txt` snippet, `metadata.json`, APK size, screenshots URLs, and mark each checklist item pass/fail. Do not fake device screenshots — if QA not run, state `NOT RUN ON DEVICE`.

## 5. License Note (Final)
- `sherpa-onnx` is **Apache-2.0**
- ONNX Runtime & Whisper weights (`tiny-q5_1` 32MB, `tiny-int8` 104MB 3 files, `small` 376MB) are **MIT**
- `EfficientNet-Lite0 int8` Apache-2.0 via MediaPipe Tasks/LiteRT, `MobileCLIP-S0` ~40MB MIT — all allowed (zero GPL/AGPL confirmed by `check:licenses`)

## 6. Still Needs Real-Phone Verification (honest)
- Cold start dark splash + StatusBar polarity on Android 13 vs 14
- READ_MEDIA_VIDEO grant/deny + SAF Pick Folder on real MediaStore with 50+ videos
- 4K 60s 100-batch stress OOM watch
- sherpa-onnx 32MB pack download resume/cancel/delete on real network + STT Urdu/English timestamps
- Share `content://` into real CapCut/VN installed
- Portrait lock except VideoPreviewPlayer landscape toggle
- Device Tier Go/low-RAM fallback on 2GB device
- Maestro flow `.maestro/flow.yml` on emulator Pixel7 API34 if CI enables KVM

