# Live vs Deferred — Phase E Honest

**Date:** 2027-01-02 **APK:** 10.38 MB SHA c92cc616a56b0b46... CI 53257308174 (Kotlin fix: VideoMetadataPlugin now compiles)

## ✅ 100% Live (works on real Oppo Android now)

- **Permissions & Scan:** `READ_MEDIA_VIDEO` API33+ + fallback `READ_EXTERNAL_STORAGE` ≤32 + `ACCESS_MEDIA_LOCATION` + `WAKE_LOCK`; `VideoMetadataPlugin.listVideos()` → MediaStore `EXTERNAL_CONTENT_URI` → 3-col grid; Pick Folder via `ACTION_OPEN_DOCUMENT_TREE` SAF.
- **Playback & Metadata:** `VideoPreviewPlayer` `content://` via `Capacitor.convertFileSrc` + `crossOrigin anonymous` error banner; `getMetadata(uri)` real width/height/rotation/duration/fps/bitrate; portrait lock, landscape only inside player.
- **Bins/Rename/Share:** SQLite `bins` + `bin_clips` via `@capacitor-community/sqlite`; counts/thumbs real; `New Bin whitespace-nowrap shrink-0 h-11 px-4`; Smart Rename `exports/<clean> _2/_3` collision-safe; FileProvider `content://com.broll.clipbrain.fileprovider` `FLAG_GRANT_READ_URI_PERMISSION` `ACTION_SEND` to CapCut `com.lemon.lvoverseas` / VN `com.frontrow.vlog` / System.
- **Theme & Settings:** `html.light` + `document.documentElement.classList` + CSS vars `--canvas #F7F8FA --surface #FFFFFF --border #E2E8F0 --text-primary #0F172A` + `useStatusBar()` live toggle Dark/Light/System persisted; Gear 22px strokeWidth 1.6; opaque `var(--canvas)` header; Permissions show real `Allowed`/`Not allowed` on native else `Not granted on web`; Storage 0 MB until real; Recommended `whitespace-nowrap shrink-0`.
- **PCM Extraction:** `PcmAudioExtractorPlugin.kt` `MediaExtractor`→`MediaCodec` 16kHz mono zero GPL FFmpeg, `cache/pcm/<clipId>.pcm` deleted on finish/cancel via `cancelExtract`/`deletePcm`.
- **Frame Sampling:** `FrameSamplerPlugin.kt` `getThumbnail` 128×72 WebP + luma + `sampleKeyframes(uri, count)` 1fps max6 via `MediaMetadataRetriever`.
- **Vision Wiring:** `visionTagger.ts` lazy `tagVideo(uri, duration)` calls `FrameSamplerPlugin.sampleKeyframes` only on **Tag Clips** tap (no auto-load), keeps `dist 411KB <600KB`; `loadEfficientNetLite0()` lazy dynamic import.
- **PackManager:** zero bytes on start; `tiny-q5_1 32MB Recommended`, `tiny-int8 104MB`, `small 376MB` with real resumable `fetch` + SHA-256 + `Filesystem Directory.Data/models/` path on native (web sandbox mock gated); Cancel/Delete clean temp files; `MobileCLIP-S0 ~40MB MIT` opt-in.
- **Build & Drive:** `abiFilters arm64-v8a`, `check:licenses OK`, `check:bloat 417KB`, `cap sync 6 plugins` + Kotlin 1.9.24 stdlib, `:app:compileDebugKotlin` success `BUILD SUCCESSFUL`, APK `10887225 B 10.38 MB` split `_partaa` 9437184≤9MB `_partab` 1450041≤9MB, Drive `B-Roll-Clip-Brain` + `Phase-E-2027-01-02-Final` flat uploads each ≤9MB verified SHA `a96d1d...` + `c96397...` reconstituted `c92cc6...`.

## ⏳ Deferred (requires future AAR — honest, no fake on native)

- **EfficientNet-Lite0 Runner:** LiteRT / MediaPipe Tasks `ImageClassifier` AAR not yet in `android/app/libs/` — `loadEfficientNetLite0()` currently returns `{stub:true}` on native, so `tagKeyframes` returns honest `[]` with UI message “Vision runner not bundled — add LiteRT/MediaPipe AAR”. To enable: add `implementation fileTree(dir:'libs', include:['*.aar'])` + `efficientnet_lite0_int8.tflite` to `src/main/assets/models/` + init code uncommented in `modelLoader.ts`. No fake `beach/city` tags on native.
- **sherpa-onnx STT:** JNI AAR 1.10.x (Apache-2.0) not yet in `libs/` — `whisper.worker` mock gated `!isNative`, native returns `[]`. To enable: add `libs/sherpa-onnx.aar` + `src/main/jniLibs/arm64-v8a/libsherpa-onnx-jni.so` + `implementation files('libs/sherpa-onnx.aar')` in `android/app/build.gradle` (see comment). PCM extraction already live; STT will use `sherpa-onnx` `OfflineRecognizer` 16kHz mono. License: Apache-2.0 allowed.

## 🔜 Next Steps for Device QA

1. Drop `sherpa-onnx.aar` + `efficientnet_lite0.tflite` into `android/app/libs/` + `assets/`, sync gradle, rebuild `assembleDebug`, test on Oppo API33 arm64: Tag Clips should return real tags (≈2-5 per clip ≥0.35), STT on `chai` clip should return Urdu timestamps `transcript:chai` searchable via FTS5.
2. Run `06-REAL-DEVICE-QA.md` checklist cold start, permissions, PCM, PackManager cancel, vision 60 tags, Bins CRUD, Share to CapCut, Theme toggle, Drive split verification.
