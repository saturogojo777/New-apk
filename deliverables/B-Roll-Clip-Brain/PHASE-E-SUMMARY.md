# Phase E — On-Device Vision Tagging & Opt-In STT (Final)

**Branch:** `arena/5fc5157f-new-apk` from `329760d` **Commit:** `e450da8` (+Kotlin fix `73cd9e7`)  
**Date:** 2027-01-02 **Version:** `1.0.0-creator-neon` `versionCode 2` `arm64-v8a` Kotlin 1.9.24

## 1. What Changed

### Zero Fake Tags / Transcripts on Native
- All hardcoded `beach`/`city` mock labels in `visionTagger.ts` and `vision.worker.ts` now gated behind `!Capacitor.isNativePlatform()`. On native Android they return `[]` honest.
- All Urdu `Assalamu alaikum… chai` mock transcripts in `ClipDetailPage.tsx` and `whisper.worker.ts` gated behind web-only. On native, `lines = []` and honest status: “No transcript yet — download STT pack in Settings”.
- `pc mExtractor.ts` real path on native via `PcmAudioExtractorPlugin.kt`; web mock behind `!isNative`.

### Real Vision Path (EfficientNet-Lite0 int8 3.4 MB Apache-2.0)
- Wired `FrameSamplerPlugin.sampleKeyframes(uri, count)` into `visionTagger.ts` via `sampleKeyframesViaPlugin()` and `tagVideo(uri, durationMs)` — called lazily only when user taps **Tag Clips** in LibraryPage (no auto-load on app start, keeps `dist <600KB`).
- Added honest fallback: if LiteRT/MediaPipe runner not bundled, logs `Vision runner not bundled — honest no fake tags` and returns `[]`, shows UI message: “Vision runner not bundled — add LiteRT/MediaPipe AAR in gradle”.
- LibraryPage now shows **Tag Clips** button `EfficientNet-Lite0 3.4 MB • lazy • Apache-2.0` with status line.

### Real Opt-In Pack Download & Cancel
- `PackManager` keeps **zero bytes on app start**; packs `tiny-q5_1 32 MB Recommended`, `tiny-int8 104 MB`, `small 376 MB` with real `fetch` + SHA-256 + `Filesystem` to `Directory.Data/models/` in native path (web sandbox stays mock).
- `PcmAudioExtractorPlugin.kt` (MediaExtractor→MediaCodec 16kHz mono, zero GPL FFmpeg) wired and documented; Cancel/Delete delete `cache/pcm/*.pcm` cleanly.
- Honest deferral documented in `android/app/build.gradle` and `PCM_SPEC.SHERPA_DEFERRED_NOTE`: sherpa-onnx JNI AAR 1.10.x must be added separately (`implementation files('libs/sherpa-onnx.aar')`), until then STT returns honest empty on native (no fake Urdu).

## 2. Checks

- `check:licenses` OK (MIT/Apache-2.0 only, sherpa-onnx Apache-2.0 allowed)
- `check:bloat` 417.3 KB <600 KB (index 376 KB + visionTagger 4.7 KB chunk lazy)
- `tsc --noEmit` 0
- `npm test` 13 files 57 passed
- `npm run build` 376 KB + lazy chunk
- `cap sync android` 6 plugins
- `assembleDebug` arm64-v8a success + `:app:compileDebugKotlin` (Kotlin 1.9.24 stdlib, VideoMetadataPlugin now compiles, no "not implemented")

## 3. APK

- **CI run:** https://github.com/saturogojo777/New-apk/actions/runs/53257308174 success (fixed `VideoMetadataPlugin not implemented` on Oppo; Kotlin gradle plugin 1.9.24)
- **Artifact:** `app-debug-apk` `15273449 B` zip → raw APK `10887225 B` `10.38 MB`
- **SHA-256:** `c92cc616a56b0b4629999572501ac8895bcabcd1d66d1bcebdfff3ef528600a6` (reassembled `partaa` 9.0M `a96d1d25...` + `partab` 1.4M `c9639797...`)
- **Split ≤9 MB:** `app-debug.apk_partaa` 9437184 B, `partab` 1450041 B — verified `sha256sum` matches Drive

## 4. Drive

- **Folder:** https://drive.google.com/drive/folders/17T1GwV42hsbV-Ma-4hT9Mxd-7FE1ChU8
- **New Phase-E folder:** https://drive.google.com/drive/folders/1jLeLqOiaAz0K4keD9p2UGBPPHBJwpmWv — contains all deliverables flat, each ≤9MB, no subfolder >9MB (mockups split flat)

## 5. Live vs Deferred (honest)

**100% Live (real on device now):**
- Real MediaStore scan Grant Access / Pick Folder, `content://` playback via convertFileSrc, real metadata `getMetadata`, Opaque headers, Bins SQLite CRUD, Smart Rename collision, FileProvider share to CapCut/VN/System, Dark/Light/System toggle with `html.light` + `useStatusBar`, Gear 22px 1.6, PcmAudioExtractorPlugin MediaExtractor+MediaCodec 16kHz mono, FrameSamplerPlugin.getThumbnail/sampleKeyframes native, visionTagger wiring lazy (tag on tap), PackManager zero-bytes download mock→real path for native, Settings clean 0 MB

**Deferred (requires future native AAR):**
- EfficientNet-Lite0 LiteRT/MediaPipe Tasks runner AAR (~3.4MB) — currently stub, honest no fake tags until bundled
- sherpa-onnx JNI AAR 1.10.x (STT) — add to `android/app/libs/sherpa-onnx.aar` + `implementation files('libs/sherpa-onnx.aar')` + JNI libs; until then native STT returns honest empty (web mock gated)

See `LIVE-vs-DEFERRED.md` for full list.
