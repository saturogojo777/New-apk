# 06-REAL-DEVICE-QA — Real Phone Checklist (PR5)

**App:** B-Roll Clip Brain `com.broll.clipbrain` • **Build:** `0.5.0-pr5` `arm64-v8a` `versionCode 1` • **Branch:** `arena/5fc5157f-new-apk` from `329760d` • **Date:** 2026-12-29

This document defines what was **passed in sandbox** vs what **needs real device** per `android-ci-qa` skill. No sandbox browser result replaces device QA — label honestly.

## 1. Passed in Sandbox (honest)
- `npm test` 39→~50 tests (bins CRUD, rename collision, query parsers, migrations, bloat, FTS5, transcripts, vision) — **all green**
- `npx tsc --noEmit` 0 errors
- `npm run build` dist **~316KB** `<600KB` (`index-*.js` gzip ~97KB + css 13KB) — `check:bloat OK`
- `check:licenses OK` — only MIT/Apache-2.0/ISC/BSD-3/OFL-1.1, zero GPL/AGPL (`sherpa-onnx` Apache-2.0, ONNX Runtime & Whisper weights MIT — allowed per spec note)
- `cap sync android` config validated, `android/app/build.gradle` `abiFilters 'arm64-v8a'` inside `defaultConfig.ndk`, `minSdk26 target34 Java17`, `AndroidManifest.xml` `READ_MEDIA_VIDEO` + `FileProvider` + portrait lock
- Playwright `390×844` light/dark browser renders (PIL fallback before real Chromium CI) — layout/theme regression only
- Metadata `dist/metadata.json` `sherpa-onnx Apache-2.0` corrected

## 2. Needs Real Device (required before Play Store)
Use Android 13+ (API 33+) arm64 device + second low-RAM 4GB device. Run each, collect `adb logcat -d` + screenshots.

### Cold start & UI
- [ ] **Cold start dark splash:** no white/cream flash in light AND dark (`values-night/styles.xml` opaque dark). Kill app, launch, film 2s.
- [ ] **StatusBar polarity:** `StatusBar.setStyle` dark icons on light bg, light icons on dark bg — verify `useStatusBar` per Capacitor major 7
- [ ] **Safe area:** opaque sticky scrim `env(safe-area-inset-top)` no notch bleed; bottom `safe-area-inset-bottom` no gesture overlap
- [ ] **Portrait lock 9:16:** `android:screenOrientation="portrait"` keeps Library/Bins/Settings portrait; only `VideoPreviewPlayer` allows landscape fullscreen toggle (06/07) and restores portrait on exit; verify `screen.orientation.lock('landscape')` inside player only
- [ ] **Touch targets 44dp:** every button `pressable 120ms 0.97` hits 44dp min
- [ ] **Back button:** system back + in-app back → Library (no dead ends); test from `/progress` → back, `/clip/:id` fullscreen → back, `/bins/:id` → back
- [ ] **Tabs hide:** bottom nav hidden on `/progress`, `/result`, `/clip/:id`, `/bins/:id` per skill

### Permissions & storage
- [ ] **READ_MEDIA_VIDEO (API33+) + fallback READ_EXTERNAL_STORAGE (≤32) + SAF:** picker opens MediaStore video list; deny → education sheet with retry; grant → `VideoMetadataPlugin.listVideos` returns real `VID_*.mp4` with duration/width/height/size
- [ ] **No MANAGE_EXTERNAL_STORAGE:** `check:licenses` ensures not requested; verify manifest lacks it
- [ ] **Filesystem locations:** `Directory.Data/thumbnails/` 128×72 WebP LRU 200MB cap, `Directory.Data/models/tiny-q5_1|tiny-int8|small/` with SHA-256, `Directory.Cache/pcm/` temp PCM deleted on finish & cancel, `Directory.Data/exports/` for Smart Rename

### Processing pipeline stress
- [ ] **4K 2GB stress test:** ingest 100-batch large 4K 60s clips → no OOM/crash, `bitmap.recycle()`/`close()` in `finally` verified via `adb shell dumpsys meminfo com.broll.clipbrain` before/after (stay <300MB heap)
- [ ] **sampleKeyframes 1fps max6:** `PcmAudioExtractorPlugin.sampleKeyframes` timing <500ms per 10s clip (MediaMetadataRetriever OPTION_CLOSEST_SYNC), 6 frames for 20s clip
- [ ] **PcmAudioExtractor:** `MediaExtractor→MediaCodec` 16kHz mono PCM ~2s per 10s clip, temp `cache/pcm/*.pcm` created then deleted on `cancelExtract` / `deletePcm` (test Cancel during Extract stage)
- [ ] **PackManager:** tiny-q5_1 32MB download shows progress, resume after airplane toggle, cancel deletes partial file, delete removes `models/` entry; tiny-int8 104MB 3-files SHA verified; small 376MB optional; verify **zero bytes on app start** (cold start network log shows no model fetch until tap)
- [ ] **sherpa-onnx STT (Apache-2.0):** Urdu `auto/ur` test on chai clip 00:00-02:1 `Assalamu alaikum, aj chai banate hain` and English `Hello world` — timestamps match `transcript_fts highlight()` search `transcript:chai` returns `00:00` jump
- [ ] **Vision tagger:** EfficientNet-Lite0 int8 3.4MB lazy (never eager, dist<600KB) CPU 4-thread 1–2 workers, `bitmap.close()` — verify 60 tags ≥0.35, `_fts` sync BM25 `porter unicode61 remove_diacritics 2`
- [ ] **Thumbnails:** `getThumbnail` 128×72 WebP ≤3KB each, luma 32×32, LRU evicts oldest when >200MB

### Bins & Rename & Share
- [ ] **Bins CRUD (10/11):** create → appears with `FolderIcon`; rename → persists after app kill (SQLite bins); add 3 clips → count badge updates; remove 1 → count decrements; delete bin → removed + bin_clips cascade; open `bins/:id` shows grid, back restores scroll
- [ ] **Smart Rename (12):** pattern `{date}_{tag}_{duration}_{orig}` live preview `20241229_beach_15s_VID_101.mp4`, collision `VID_101.mp4` existing → `_2`, save copies to `exports/` via FileSystem — verify no overwrite without suffix
- [ ] **Share to CapCut/VN/System (13):** exported file in `exports/` → ShareSheet CapCut (`com.lemon.lvoverseas`) / VN (`com.frontrow.vlog`) / System → intent `content://com.broll.clipbrain.fileprovider/exports/...` with `FLAG_GRANT_READ_URI_PERMISSION` opens directly in CapCut/VN without `file not found`; test with real CapCut installed, logcat shows `grantUriPermission`
- [ ] **FileProvider:** `android:authorities="${applicationId}.fileprovider"` + `res/xml/file_paths.xml` `files-path exports/` `cache-path pcm/` verified

### CI artifacts honesty
- [ ] `ci-push.yml` built `app-debug.apk` arm64-v8a artifact size 18–25MB (split `_part001/_part002` if >9MB before Drive); `adb logcat -d` + `metadata.json` included
- [ ] `ci-pr.yml` real Playwright `390×844` Chromium light/dark screenshots replace PIL fallbacks (checked in `playwright-renders/`); KVM emulator Pixel7 API34 boots, installs APK, Maestro flow `.maestro/flow.yml` smoke passes (Library → Bins → Settings → Clip detail → back), `logcat.txt` uploaded

## 3. How to Run Device QA Manually
```bash
npm run build && node scripts/generate-metadata-json.mjs
npx cap sync android
cd android && ./gradlew assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb shell am start -n com.broll.clipbrain/.MainActivity
adb logcat -d | grep -i clipbrain
adb shell dumpsys meminfo com.broll.clipbrain
```

Report outcomes honestly: paste `logcat.txt` snippet, `metadata.json`, APK size, Playwright screenshots URLs, and mark each checklist item pass/fail. Do not fake device screenshots — if QA not run, state `NOT RUN ON DEVICE`.

## 4. License Note (PR5 correction)
- `sherpa-onnx` is **Apache-2.0**
- ONNX Runtime & Whisper weights (`tiny-q5_1`, `tiny-int8`, `small`) are **MIT**
- `EfficientNet-Lite0 int8` Apache-2.0 via MediaPipe Tasks/LiteRT, `MobileCLIP-S0` MIT — all allowed (zero GPL/AGPL confirmed by `check:licenses`)

