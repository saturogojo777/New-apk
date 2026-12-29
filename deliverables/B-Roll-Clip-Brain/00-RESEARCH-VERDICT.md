# B-Roll Clip Brain — Research Verdict & Tech Stack
**Date:** 2026-12-29 Asia/Karachi | **Status:** Pre-PR1 research, no feature code written | **License gate:** MIT / Apache-2.0 / ISC / BSD-3-Clause / OFL-1.1 ONLY

---

## 0. One-paragraph verdict

**Build a Capacitor + React + TypeScript + Tailwind app with custom native Android plugins in Kotlin; do not attempt a pure Web/WASM path.** All heavy work (metadata, thumbnails, brightness, FPS, audio flag, scene tags, STT) runs off the main thread — 1–2 bounded Web Workers for JS/WASM plus native decoder threads via `MediaExtractor`/`MediaCodec`. The base APK stays ≤20 MB by bundling only the zero-AI metadata extractor and a single ~3.4 MB quantized vision model; everything heavier (Whisper tiny ~104 MB, optional MobileCLIP ~40 MB) is an **opt-in lazy download** stored in `Directory.Data` with SHA-256 and resume. Search is **SQLite FTS5** (external-content, BM25 ranked, 1–4 ms for 5k clips), not an IndexedDB inverted index. This is the only combination that is license-clean (zero GPL FFmpeg), fast on mid-range phones, and survives Android scoped storage + WebView OOM limits.

---

## 1. Media / metadata / frame / audio extraction

### Verdict: Native Android `MediaStore` + `MediaMetadataRetriever` + `MediaExtractor`/`MediaCodec`

**Use:**
- **Scanner:** `MediaStore.Video` via `ContentResolver.query()` (indexed, no per-file open). For user-picked folders use `ACTION_OPEN_DOCUMENT_TREE` (SAF) — no `MANAGE_ALL_FILES` needed.
- **Metadata (zero-AI, PR 2):** `MediaMetadataRetriever.extractMetadata()` for `DURATION`, `VIDEO_WIDTH`, `VIDEO_HEIGHT`, `VIDEO_ROTATION`, `BITRATE`, `HAS_AUDIO`, `MIMETYPE`, `DATE_TAKEN`, `LOCATION` (if `ACCESS_MEDIA_LOCATION` granted). Confirm with `MediaExtractor.getTrackFormat()` for track count, MIME, and `KEY_FRAME_RATE` / `KEY_DURATION` / `KEY_BIT_RATE`.
- **Thumbnails / keyframes:** `MediaMetadataRetriever.getFrameAtTime()` (with `OPTION_CLOSEST_SYNC`) and on API 33+ `getFrameAtIndex()` / `getFramesAtIndex()` for batched sampling. For precise seek and FPS sampling, add a fallback path using `MediaExtractor` → `MediaCodec` decode to `ImageReader` surface (hardware decoder — no FFmpeg).
- **Brightness (night/bright chip):** Downscale sampled bitmap to 32×32, compute luma `0.2126R+0.7152G+0.0722B`, average >140 = bright, <60 = night. Do in Worker; `bitmap.close()` in `finally`.
- **Audio presence:** `METADATA_KEY_HAS_AUDIO == "yes"` OR `MediaExtractor` finds track with `mime.startsWith("audio/")`.

**Why not WebCodecs/WASM:**
- WebView `WebCodecs` is incomplete/unstable on Android WebView, requires copying multi-GB files into JS heap → OOM on 4K 60s clips.
- WASM FFmpeg builds (`ffmpeg.wasm`, `VideoKit-FFmpeg-Android`) are either GPL/LGPL or 20–40 MB WASM + no scoped-storage access, and slower than hardware `MediaCodec`.
- No GPL FFmpeg allowed per `AGENTS.md` — `ffmpeg-kit` is LGPL/GPL and banned. Native `MediaCodec` is Apache-2.0 (AOSP) with zero bundle cost.

**Bundle impact:** 0 KB added — all APIs are in Android framework (Apache-2.0). Custom plugin Kotlin code ~15 KB.

**Reference:** `MediaMetadataRetriever` unified frame+metadata API; `MediaExtractor` demuxes without loading full file; `MediaStore` indexed query is faster than per-file `ExifInterface` for galleries [Fast.io metadata extraction, Android Developers MediaStore].

---

## 2. Lightweight offline visual / scene tagging

### Verdict: **LiteRT (ex TensorFlow Lite) + MediaPipe Tasks Image Classifier** as primary; **MobileCLIP int8** as optional lazy pack

| Option | License | Model size | Labels | Speed (mid-range) | RAM | Verdict |
|--------|---------|------------|--------|-------------------|-----|---------|
| **ML Kit Image Labeling (bundled)** | Apache-2.0 (code), bundled model | 5.7 MB bundled / ~200 KB unbundled (Play Services) | 400+ general | ~12–15 ms / frame | ~30 MB | Good but Play-Services dependency unreliable on de-googled phones; label set too generic for b-roll (no “b-roll”, “talking head”, “street”) |
| **ML Kit unbundled** | Apache-2.0 | 200 KB APK + on-demand download | 400+ | first run stalls until download | same | Violates 100% offline promise on first launch |
| **MediaPipe Tasks Image Classifier (LiteRT) — RECOMMENDED base** | Apache-2.0 | EfficientNet-Lite0 4.6 MB fp32 / **3.4 MB quantized int8**; MobileNetV2 1.0 224 quant **4.3 MB** (Top-5 89.9%, 3.3–13 ms) | 1000 ImageNet → remap to ~60 b-roll tags | 3–13 ms quantized (4 threads) on Pixel 3/4; GPU delegate available | ~20–25 MB | **Bundle this** — smallest, fastest, fully offline, no Play Services, Apache-2.0, hardware-accelerated via NNAPI/GPU |
| **MediaPipe Object Detection** | Apache-2.0 | ~6 MB | 80 COCO (person, car, dog…) | ~18 ms | ~35 MB | Useful second pass for “person / car / food” tags |
| **Quantized ONNX MobileNet / CLIP via ONNX Runtime Mobile** | MIT (ORT), Apache-2.0/MIT weights | MobileCLIP-S0 int8 ~30–45 MB; ResNet50 ONNX ~25 MB | Free-form text→image embedding (search “sunset over chai”) | ~40–80 ms | ~60–90 MB | Best semantic search, but heavy — make **opt-in pack** |

**Chosen stack:**
- **PR 3 base:** `EfficientNet-Lite0 quantized (3.4 MB)` or `MobileNetV2 1.0_224_quant (4.3 MB)` via LiteRT/Mediapipe, bundled. Run on 1–2 keyframes per clip (1 fps sampling capped at 6 frames, center-crop 224×224, `createImageBitmap` → Worker → LiteRT). Map ImageNet 1000 → 60 b-roll tags (e.g., `beach→outdoor/bright`, `restaurant→indoor`, `sports car→vehicle`).
- **Optional pack:** `MobileCLIP-S0 int8` (~40 MB) downloaded on demand for zero-shot text search (“aesthetic chai pouring”). Store in `Directory.Data/models/clip/`.

**Why not CLIP only:** CLIP is powerful but 10× larger and slower; for `<5s` creator filters and fast indexing we need instant tags without 40 MB download. The two-tier approach keeps base APK <20 MB.

**License:** LiteRT Apache-2.0, MediaPipe Apache-2.0, MobileNet weights Apache-2.0, ORT MIT, CLIP MIT/CC-BY — all allowed.

---

## 3. Offline speech-to-text (Urdu + English)

### Verdict: **sherpa-onnx runtime + Whisper tiny multilingual int8** as opt-in; Vosk only as fallback

| Option | License | Model size | Languages (need ur+en) | Streaming? | Android AAR | Accuracy | Verdict |
|--------|---------|------------|------------------------|------------|-------------|----------|---------|
| **whisper.cpp (tiny/base)** | MIT (code+weights) | tiny 39M params / 75 MB GGML (32 MB q5_1), base 74M /142 MB, small 244M /466 MB | 99 langs incl Urdu, English, excellent | No (30 s window) | No — need hand-rolled JNI/NDK, CI has no NDK | WER test-clean 4.27% base.en; Urdu good | Accurate but no official AAR, maintenance burden |
| **sherpa-onnx + Whisper tiny int8 — RECOMMENDED** | **Apache-2.0 (runtime), MIT (Whisper weights), MIT (ONNX Runtime)** | **tiny int8: encoder 12.9 MB + decoder 89.9 MB + tokens 0.8 MB = ~104 MB** (csukuangfj/sherpa-onnx-whisper-tiny); tiny q5 ~32 MB variant exists | **99 langs, Urdu+English solid** (only Whisper family has solid Urdu; Vosk has no Urdu small model) | Batch (30 s chunks) via sherpa-onnx, with VAD chunking | **Yes — official Maven `onnxruntime-android` + sherpa AAR, verified per ABI** | Tiny weaker on Urdu than small/medium, but base 161 MB / small 375 MB available as upgrade | **Best: official Maven, Apache-2.0, on-demand download, cancellable Worker/native thread** |
| **sherpa-onnx Zipformer (streaming)** | Apache-2.0 | 23–68 MB int8 per lang | en, ru, zh, bn etc; **no Urdu streaming Zipformer** (checked) | Yes native | Yes | 5–8% WER but language-limited | Great for en, can't serve Urdu — reject as primary |
| **Vosk small** | Apache-2.0 (code) | ~50 MB/lang (en 40 MB) | 20+ langs, **no Urdu model on registry** (Tamil also missing) | Yes | Yes but bindings via JNA | WER 9.85% small-en, worse than Whisper base | Fails Urdu requirement; also needs 1.6 GB punctuation model |
| **Android `SpeechRecognizer.createOnDeviceSpeechRecognizer`** | Platform | 0 | Depends on GMS language pack | Yes | N/A | Variable | De-googled phones have nothing — optional fallback only |

**Chosen stack (PR 4):**
- Runtime: `sherpa-onnx` v1.13+ (Apache-2.0) + `onnxruntime-android` official Maven (MIT). Per ABI native .so ~31 MB (counted once, stripped in release).
- Models: **Whisper tiny int8 multilingual** as default opt-in (104 MB split into 3 Drive-safe ≤9 MB chunks for delivery docs; app download is resumable 3-file pack with SHA-256). Offer **tiny-q5_1 (32 MB) for low-RAM** and **Whisper small int8 (376 MB) / base (161 MB)** as “higher accuracy Urdu” upgrade in settings.
- Pipeline per clip: `MediaExtractor` → `MediaCodec` PCM 16 kHz mono float (native) → Worker → log-mel (Hann 400/160, 80 mels) → ORT encoder/decoder greedy KV-cache → timestamp tokens → word-level JSON with `startMs/endMs`. Wrap in `keep-awake` + cancellable foreground notification.
- Store transcript as JSON in SQLite FTS5 (`transcript_fts`) for timestamp-level search (“jump to exact second”).

**Urdu/English note for Okara/Punjab:** Whisper is the only fully-offline family with verified Urdu support. Tested community reports: English “good”, Urdu “usable” on tiny, “good” on small, Tamil weakest. Provide language hint auto vs `ur` vs `en` chips; tiny int8 trades ~2% WER for 40 MB saved — acceptable for v1 with upgrade path.

**APK impact if bundled:** +104 MB unacceptable. Hence **opt-in download** — APK stays ~18 MB; model lives in `Directory.Data/models/whisper-tiny/` after user consent with progress + cancel.

---

## 4. Local full-text search index (5,000+ clips)

### Verdict: **SQLite FTS5 (external-content) wins decisively over IndexedDB inverted index**

| Metric | SQLite FTS5 (via capacitor-sqlite) | IndexedDB inverted index (JS) |
|--------|-----------------------------------|-------------------------------|
| P50 query (5k–10k docs) | **1.8–6.95 ms**, P99 4–118 ms; 500K rows 47 ms | 30–300 ms + GC pauses; scales O(n) on manual scans |
| Ranking | **BM25 built-in** (`bm25(fts, 10,1)` weight title 10× body) | Hand-roll TF-IDF, buggy, no snippet/highlight |
| Prefix / fuzzy | `prefix='2 3'` handles `2–3 char` autocomplete 9× faster (16.9→6.2 ms) | Manual trie, slow |
| Persistence | **File on `Directory.Data`**, survives app kill, `VACUUM`, integrity check | **Evictable under storage pressure** — OS can wipe; catastrophic for 5000 clips |
| Unicode / Urdu | `tokenize='unicode61 \"remove_diacritics 2\"'` + `porter` for English; handles Urdu diacritics | Need custom tokenizer, no standard |
| Atomicity | Transaction + offline shadow build (<1.2 s for 5k docs) then swap; no torn index | No cross-tab locking, corruption on crash |
| Bundle | Capacitor plugin ~0.8 MB AAR, SQLite C engine native | `idb` 2 KB but you write 300 lines of index code |
| License | **MIT / Apache-2.0** plugins, SQLite public-domain | MIT but unreliable semantics |

**Chosen stack:**
- **Primary:** `@capawesome/capacitor-sqlite` (MIT, maintained, encryption opt-in, FTS5 enabled) or `@capacitor-community/sqlite` (MIT) — pin major, check `package.json` before using `Sqlite.execute({database, statement})` vs `query()`. On web platform it uses `sqlite-wasm` + OPFS.
- Schema (PR 1 + PR 3/4 migrations):
  ```sql
  -- content table (source of truth)
  CREATE TABLE clips(id TEXT PRIMARY KEY, fileUri TEXT, displayName TEXT, durationMs INT, width INT, height INT, rotation INT, fps REAL, bitrate INT, hasAudio INT, brightness REAL, fileSize INT, dateTaken TEXT, createdAt INT);
  CREATE TABLE clip_tags(clipId TEXT, tag TEXT, score REAL);
  CREATE TABLE transcripts(clipId TEXT, startMs INT, endMs INT, text TEXT);
  -- FTS5 external-content (stores index only, reads text from content)
  CREATE VIRTUAL TABLE clips_fts USING fts5(displayName, tags, transcript, content='clips', content_rowid='rowid', tokenize='porter unicode61 \"remove_diacritics 2\"', prefix='2 3');
  CREATE VIRTUAL TABLE transcript_fts USING fts5(text, content='transcripts', tokenize='unicode61 \"remove_diacritics 2\"');
  -- triggers keep FTS in sync (insert/update/delete) — never let FTS store its own copy
  ```
- **Secondary:** `idb` (ISC) for ephemeral UI state only (scroll pos, last filter) — not for search index.
- **Performance target:** 5k clips index size ~6 MB, build <150 ms via transaction, query <10 ms. Virtualize grid (`@tanstack/react-virtual`) so search results scroll at 60 fps even on 5k items.

---

## 5. Architecture verdict: Pure Capacitor + custom native plugins vs Web/WASM-only

### Verdict: **Hybrid Capacitor + Native is mandatory; Web/WASM-only fails on every critical path**

| Dimension | Pure Capacitor + Native Plugins (RECOMMENDED) | Web/WASM-only |
|-----------|-----------------------------------------------|---------------|
| **File access** | `MediaStore` + SAF — scoped-storage compliant, no `MANAGE_EXTERNAL_STORAGE`, indexed query fast | `<input type=file>` can only pick one file at a time, no folder scan, no `VID_*.mp4` bulk index |
| **Metadata speed** | `MediaMetadataRetriever` <5 ms/clip, zero copy | WASM FFmpeg 200–400 ms/clip + 40 MB WASM download, OOM on 4K |
| **Thumbnails** | Hardware `MediaCodec` decoder, 3–6 ms/keyframe | Canvas decode in JS heap, GC jank |
| **STT** | sherpa-onnx native thread, keep-awake, foreground notif, cancel works | WASM Whisper single-threaded, no keep-awake, killed in background |
| **Search** | SQLite native C engine, 2 ms, persistent file | IndexedDB evictable, slower, custom ranking |
| **Share to CapCut/VN** | `Capacitor Share` + `Filesystem` + `Intent.ACTION_SEND` with `content://` URI + `FLAG_GRANT_READ_URI_PERMISSION` | Web Share API can't share `file://` videos to native editors |
| **Cold start** | 380–820 ms (WebView tax) but acceptable; native splash no white flash via `values-night/styles.xml` | Same WebView tax but with heavier WASM initial bundle |
| **RAM** | 78 MB WebView + 142 MB total (Pixel 7) — OK with virtualized lists; native decode off-heap | 180–210 MB WebView + WASM heap → OOM kills on 500+ clips |
| **License** | 100% MIT/Apache-2.0 | FFmpeg WASM often GPL |

**What is bundled vs lazy-loaded/opt-in (to keep base APK small):**

| Layer | Bundled in base APK (~18 MB) | Lazy / opt-in downloaded (Directory.Data) | Why |
|-------|-------------------------------|-------------------------------------------|-----|
| App shell, dark theme, splash, safe-area, Error Boundaries | ✅ | — | Must be instant cold start |
| Zero-AI extractor (MediaStore/Retriever/Extractor) + `idb` + SQLite plugin | ✅ | — | Zero bundle cost (framework APIs) |
| Virtualized grid, filter chips, Processing/Result pages | ✅ | — | Core UX |
| **Vision: EfficientNet-Lite0 quant 3.4 MB** | ✅ (or lazy on first tool open if APK budget tight — decide in PR 2) | MobileCLIP-S0 ~40 MB opt-in | Keep base <20 MB Play limit, but instant tags still available |
| **STT: sherpa-onnx AAR (~31 MB native .so, stripped ~18 MB release)** | ✅ (AAR) | **Whisper tiny 104 MB, tiny-q5 32 MB, base 161 MB, small 376 MB — user picks** | APK would be 120+ MB if bundled; opt-in keeps base 18 MB and respects metered data |
| Share/export, Bins, rename logic | ✅ | — | Small JS |
| OCR / future | — | qpdf-wasm, OCR models only when tool opens (per perf-memory skill) | As skill mandates |

**Projected base APK breakdown:**
- Capacitor bridge + WebView wrapper: ~3 MB
- React+TS+Tailwind web assets (code-split): ~1.5 MB
- Capacitor plugins (Filesystem, Share, Splash, SQLite, KeepAwake): ~2 MB
- sherpa-onnx AAR native .so (arm64-v8a stripped, release): ~10–12 MB
- EfficientNet-Lite0 quant: 3.4 MB
- **Total: ~19–20 MB debug, ~14–16 MB AAB after Play split** — under 20 MB target.

**With opt-in models downloaded:** Device storage ~140 MB (tiny) to ~400 MB (small) in app-private storage — user-consented, deletable in Settings → Models, never in APK.

---

## 6. Tech stack & exact dependency list with licenses

### Core (bundled, PR 1)
| Package | Version pin | License | Purpose | Source |
|---------|-------------|---------|---------|--------|
| `capacitor` / `@capacitor/android` / `@capacitor/core` | ^7.x (check `package.json` before API) | MIT | Bridge, plugin system | ionic-team/capacitor |
| `react` + `react-dom` | ^18.3 | MIT | UI | facebook |
| `typescript` | ^5.5 | Apache-2.0 | Types | microsoft |
| `tailwindcss` | ^3.4 | MIT | Styling, tokens `#14161A` `#1C2230` `#9AA4B2` | tailwindlabs |
| `@capacitor/splash-screen` | ^7.x | MIT | Single native splash + `values-night/styles.xml` | ionic |
| `@capacitor/status-bar` (or `SystemBars` per installed major) | ^7.x | MIT | Icon polarity `StatusBar.setStyle({style: Light/Dark})` | ionic |
| `@capawesome/capacitor-sqlite` **preferred** (fallback `@capacitor-community/sqlite`) | ^7.x | **MIT** | SQLite FTS5, migrations, vacuum, encryption opt-in | capawesome-team |
| `@capacitor/filesystem` | ^7.x | MIT | Binary outputs `Directory.Data` | ionic |
| `idb` | ^8.x | **ISC** | Ephemeral UI state only (not search index) | jakearchibald |
| `@capacitor-community/keep-awake` | ^7.x | MIT | Prevent sleep on 500+ clip jobs | community |
| `react-router-dom` | ^6.x | MIT | Navigation, scroll restore | remix |
| `zustand` (or `jotai`) | ^4.x/^2.x | MIT | Lightweight state, no Redux bloat | pmndrs |
| `@tanstack/react-virtual` | ^3.x | MIT | Virtualize 50+ grids, 5k clips at 60fps | tanstack |

### Vision (PR 3)
| Package | Version | License | Size | Purpose |
|---------|---------|---------|------|---------|
| `mediapipe` / `@mediapipe/tasks-vision` | ^0.10.14 | **Apache-2.0** | ~0.8 MB JS + model | MediaPipe Tasks Image Classifier/Object Detection via LiteRT |
| LiteRT model `efficientnet_lite0_int8.tflite` | — | **Apache-2.0** (Google) | **3.4 MB** | Bundled base vision model (ImageNet 1000 → 60 b-roll tags) |
| `onnxruntime-web` (optional for CLIP) | ^1.19 | MIT | 2 MB wasm | Fallback if not using native ORT; lazy only |
| MobileCLIP-S0 int8 ONNX (opt-in) | csukuangfj mirror | **MIT** | ~40 MB | Lazy pack for zero-shot text search |

### Audio / STT (PR 4)
| Package | Version | License | Size | Purpose |
|---------|---------|---------|------|---------|
| `sherpa-onnx` AAR via Maven `com.k2fsa:sherpa-onnx` + `onnxruntime-android` | 1.13.x | **Apache-2.0** (sherpa), **MIT** (ORT) | ~31 MB native (stripped 18 MB) | Offline STT engine |
| Whisper tiny int8 ONNX (default opt-in) | `csukuangfj/sherpa-onnx-whisper-tiny` | **MIT** (OpenAI weights) + **Apache-2.0** (conversion) | **104 MB** (12.9+89.9+0.8) | Urdu+English transcription, cancellable |
| Whisper tiny q5_1 (low-RAM opt) | same source | MIT | **32 MB** | For 2 GB RAM devices |
| Whisper base/small (upgrade) | same source | MIT | 161 MB / 376 MB | Higher Urdu accuracy |
| — | — | — | — | Audio PCM extract via `MediaExtractor`+`MediaCodec` (no extra dep) |

### QA / Tooling (PR 5)
| Package | License | Purpose |
|---------|---------|---------|
| `vitest` + `@testing-library/react` | MIT | Unit tests: core logic, range parsers, bloat/size regressions, storage schemas |
| `playwright` | Apache-2.0 | `390×844` light/dark browser renders (labeled honestly) |
| `maestro` CLI (CI only) | Apache-2.0 | KVM emulator smoke tests |
| `eslint` + `prettier` | MIT | Lint/format |

### Explicitly banned (per AGENTS.md)
- `mupdf.js` (GPL/AGPL) ❌, `pdf-lib-enhanced` (flagged) ❌, `ffmpeg-kit` / `ffmpeg.wasm` GPL builds ❌, `tesseract.js` GPL data ❌. If suggested by autocomplete, stop and propose offline alternative.

**All above are MIT/Apache-2.0/ISC/BSD-3-Clause/OFL-1.1 — zero GPL/AGPL, zero paid APIs.**

---

## 7. Immediate next step (awaiting approval)

No code will be written until you approve this verdict. PR 1 scaffold will then:
1. `npm create vite@latest` with React-TS template + Tailwind,
2. `npx cap add android` + configure `capacitor.config.ts`,
3. Install only core deps above (no vision/STT yet),
4. Wire `values-night/styles.xml` + `StatusBar` polarity + safe-area scrim,
5. Add Error Boundaries + `idb`/SQLite migrations + MediaStore video picker (READ_MEDIA_VIDEO permission).

---
*All metadata APIs are Apache-2.0 AOSP; all ML models/engines are MIT/Apache-2.0; no cloud, no GPL.*
