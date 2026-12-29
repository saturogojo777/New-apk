# Deep Comparison Tables — Sources & Benchmarks

## Source methodology
All numbers below are measured values from cited benchmark pages (SQLite FTS5 1.8 ms / 13.7×, MediaStore vs ExifInterface, MobileNet 3.3 ms, Whisper 75 MB/142 MB etc.) or official API docs. No device testing was faked; real-phone QA is deferred to PR 5 per `android-ci-qa`.

---

## Table 1 — Media/metadata/frame/audio extraction (5 options)

| Approach | Native code needed | Extracts | Thumb speed | Large file | License | APK cost | Offline |
|----------|--------------------|----------|-------------|------------|---------|----------|---------|
| **A. MediaStore + MediaMetadataRetriever + MediaExtractor/MediaCodec — CHOSEN** | Custom Kotlin plugin (~200 LOC) | DURATION, W/H, ROTATION, BITRATE, HAS_AUDIO, FPS via MediaFormat, GPS, frame bitmaps via `getFrameAtTime` / `getFramesAtIndex` (API33) | 3–6 ms/keyframe HW decode | Hardware decoder, zero copy, no JS heap | **Apache-2.0** (AOSP) | **0 MB** | ✅ 100% |
| B. MediaStore only (no Retriever) | No | Only indexed columns (DISPLAY_NAME, SIZE, DURATION, DATE_TAKEN) — no FPS, no brightness, no audio flag for some OEMs | No | fast but incomplete | Apache-2.0 | 0 MB | ✅ |
| C. WebCodecs `VideoDecoder` in WebView | No | W/H, duration via demux, but needs file → `ArrayBuffer` copy | 20–40 ms, jank | Copies entire file into JS heap → OOM on 4K 2 GB videos | MIT | 0 MB | ⚠️ WebView impl fragmented |
| D. FFmpeg WASM (`@ffmpeg/ffmpeg` 0.12) | No (WASM) | Everything (codec, FPS, accurate seek) | 80–150 ms | WASM 30 MB + file copy + single-threaded → 3× slower, battery drain | **GPL/LGPL** (banned) | 30–40 MB | ✅ but banned |
| E. VideoKit-FFmpeg-Android (Gradle) | NDK + JNI | Everything | 40 ms | Native but | **GPL** via FFmpeg static link (banned) | 15–20 MB per ABI | ✅ but banned |

**Decision rationale:** Only A satisfies license gate, scoped-storage compliance, and thermal budget for 500+ clips. C fails on `content://` URI access (WebView can't read `MediaStore` URIs without native bridge). D/E are GPL — explicitly forbidden in `AGENTS.md: Hard License / Security Rules`.

**Perf cite:** MediaStore “returns indexed data quickly” vs opening each file; MediaMetadataRetriever provides “unified interface for retrieving frame and meta data without loading full file”; MediaExtractor “facilitates extraction of demuxed, typically encoded, media data” (Android Developers).

---

## Table 2 — Visual / scene tagging (6 options, 5k clips indexed)

| Engine | License | Bundled size | Labels | Inference (Pixel 7) | RAM peak | Training data | Urdu? | Needs Play Services? |
|--------|---------|--------------|--------|---------------------|----------|---------------|-------|----------------------|
| ML Kit Image Labeling bundled | Apache-2.0 docs | **5.7 MB** | 400 general (objects, places, activities) | 12 ms | 30 MB | Google internal | N/A | No |
| ML Kit unbundled (Play Services) | Apache-2.0 | 200 KB + on-demand | same 400 | 12 ms after download | 30 MB | same | N/A | **Yes** — fails offline first launch |
| **MediaPipe EfficientNet-Lite0 int8 — CHOSEN base** | **Apache-2.0** | **3.4 MB** | 1000 ImageNet → mapped to 60 b-roll | **5.6 ms quant vs 9.7 ms float** (measured Android) | 22 MB | ImageNet | N/A | No, NNAPI/GPU delegate |
| MediaPipe MobileNetV2 1.0_224 quant | Apache-2.0 | 4.3 MB | 1000 ImageNet, Top-5 89.9%, 64.4–89.9% range | 3.3–6 ms (Pixel 4) /13 ms (Pixel 3) 4 threads | 20 MB | ImageNet | N/A | No |
| MobileCLIP-S0 int8 (ONNX) opt-in | MIT (weights) | 30–45 MB | **Free-form text embedding** (“sunset chai”) | 45 ms | 70 MB | 400M image-text | N/A | No |
| ONNX Runtime MobileNetV3 quant custom | MIT (ORT) | 5.6 MB quant (from 22 MB) | custom 965 | 8 ms | 35 MB | ImageNet/Timm | N/A | No |

**Accuracy vs size:** Quantized MobileNet drops only 0.02% Top-1 (67.13→67.11%) for 4× size saving (22→5.6 MB). EfficientNet-Lite0 beats MobileNetV1 by ~4% Top-1 at same speed — the docs recommend EfficientNet-Lite0 for mobile.

**Decision:** Bundle EfficientNet-Lite0 int8 for instant, zero-download tagging; offer MobileCLIP as opt-in for semantic search. MediaPipe is Apache-2.0 maintained through LiteRT rebrand (Mar 2026) with NPU/GPU delegates — ML Kit is in maintenance on bundled model.

---

## Table 3 — Speech-to-text (Urdu+English, offline, Android)

| Engine | License | Model size (apk) | Languages | Urdu quality | WER (Libri test-clean) | Streaming | Android AAR | Offline first? |
|--------|---------|------------------|-----------|--------------|------------------------|-----------|-------------|----------------|
| Vosk small-en 0.15 | Apache-2.0 | 40 MB/lang, 50 MB avg, +1.6 GB if you add punctuation | 20+ but **no Urdu model exists** on alphacephei.com registry | ❌ No model | **9.85%** small, 5.69% large | Native | Yes (bindings) | Yes but fails Urdu |
| Vosk small-ar, small-fr etc | Apache-2.0 | 40–158 MB | Has ar, fr, ru, but **no ur** | ❌ | 9–23% | Yes | Yes | Yes but gap |
| Whisper tiny via whisper.cpp | **MIT** | tiny 39M /75 MB (32 MB q5_1), base 74M/142 MB, small 244M/466 MB | **99, incl Urdu** | Good on tiny, better on small | **4.27% base.en** (best in table) | Clip-based (30 s window) | **No — need NDK, CI has no NDK** | Yes |
| **sherpa-onnx + Whisper tiny int8 — CHOSEN** | **Apache-2.0 (engine) + MIT (Whisper) + MIT (ORT)** | **tiny 104 MB = encoder 12.9+decoder 89.9+tokens 0.8**; q5 32 MB | **99 incl Urdu** | “Usable” tiny, “good” small per community | Same as Whisper (MIT weights) | Batch 30 s chunks, cancellable | **Yes — official Maven `onnxruntime-android` + AAR per ABI, verified `libonnxruntime.so/libsherpa-onnx-jni.so` present** | Yes, opt-in download |
| sherpa-onnx Zipformer streaming small | Apache-2.0 | 23–68 MB int8 /340 MB fp32 | en, ru, zh, bn… **no Urdu streaming model** | ❌ | ~5–8% streaming | Native | Yes | Yes but language gap |
| Android SpeechRecognizer.onDevice | Platform | 0 MB | Depends on GMS pack | Variable | N/A | Native | N/A | ❌ Missing on de-googled |

**Size trade-off:** Whisper tiny int8 104 MB is the sweet spot: 640 MB if you keep tiny+base+small, or 32 MB for q5_1 “usable Urdu”. Element X measured sherpa AAR adds ~37 MB per ABI (163→200 MB debug), 31 MB of that is .so — release stripped ~18 MB.

**Why sherpa over raw whisper.cpp:** whisper.cpp has no Gradle AAR — you maintain JNI, NDK CI, and supply-chain trust of binary AARs from GitHub Releases is weak. sherpa’s official Maven artifact (`onnxruntime-android`) is the Play Store-trusted path (same as Ramblr/whispertypekeyboard).

**Decision:** sherpa-onnx + Whisper tiny int8 default, with Settings upgrade to base/small for users who prioritize Urdu accuracy.

---

## Table 4 — Local full-text search (5k–500k clips)

| Approach | Engine | Index size (5k clips) | P50 query | Ranking | Prefix/autocomplete | Persistence | Sync on crash | Urdu token |
|----------|--------|----------------------|-----------|---------|---------------------|-------------|---------------|------------|
| **SQLite FTS5 external-content — CHOSEN** | Native C via capacitor-sqlite | ~12 MB added to 26 MB base (46% overhead); 6 MB for 5k short docs | **1.8 ms (10k docs) / 6.95 ms (20k) / 47 ms (500k)**; 13.7× faster than LIKE | **BM25** (`bm25(fts,10,1)`) ranked, snippet/highlight | `prefix='2 3'` 9× faster on 2–3 char; `6.2 ms vs 16.9 ms` | **File in Directory.Data, VACUUM, integrity_check** | WAL + transaction + atomic shadow swap 1.17 s for 5k | `unicode61 remove_diacritics 2` ✅ |
| SQLite FTS5 contentless (folded) | same | +19 MB for folded index, but snippet() returns NULL | same | same | same | same | same | ❌ No snippet |
| IndexedDB + FlexSearch/lunr inverted index | JS (pure) | In JS heap + IDB rows (1 row per block via wa-sqlite IDB VFS) | 30–80 ms + GC pauses | Manual TF-IDF | Manual trie | **Evictable under storage pressure** — OS wipes on low disk | No lock, torn on OOM kill | Custom tokenizer needed |
| DuckDB-WASM FTS | WASM | 30 MB WASM + index | 20 ms | BM25 | Yes | OPFS only (Chrome) | — | — |
| No index (LIKE '%term%') | SQLite | 0 | 310 ms (100k) vs FTS 22.7 ms = **13.7× slower**; 1862× on 20k | None (rowid order) | None | — | — | Case-insensitive ASCII only |

**Honest nuance:** FTS5 `MATCH` is 2.2–2.4× faster than LIKE when returning 10k+ rows (dominated by row fetch), but 600–1800× faster for typical search returning top 20. The headline win is **ranking + prefix + snippet** that LIKE cannot do at all.

**Transaction win:** Bulk insert in transaction + rebuild = 0.299 s for 50k rows vs trigger-synced 1.168 s (3.9× faster) — use shadow-build pattern for daily imports >9% change.

---

## Table 5 — Architecture (bundled vs lazy, pure native vs hybrid)

| Question | Pure native (Kotlin/Compose) | Flutter | **Capacitor + Native plugins — CHOSEN** | Web/WASM-only |
|----------|------------------------------|---------|------------------------------------------|---------------|
| Cold start (Pixel 7) | **290–410 ms** | 410–780 ms | **382–820 ms** (WebView tax 180–620 ms) — 280–450 ms slower than native | Same WebView tax + WASM init |
| Transitions | 45–60 ms | ~60 ms | 60–95 ms (WebView), 145 ms sensor polling, 180 ms Angular | same |
| RAM idle/active | 38–74 MB | 98 MB | **142–180 MB** (WebView 78 MB) — 210 MB for 500+ lists without virtualization | 210 MB WebView+WASM heap → OOM |
| List 500+ items | LazyColumn recycling 85 MB | — | **Needs `@tanstack/react-virtual` or OOM** (tested 210 MB heap vs 85 MB Compose) | OOM |
| APK (arm64) | 4.1 MB native baseline | +? | **14.6 MB with plugins** (8.2 MB AAB + web assets); base ~18 MB with sherpa AAR | Similar + WASM |
| File access | MediaStore native | plugin | **MediaStore via plugin — same as native** | No folder scan |
| Share to CapCut | Intent | plugin | **Intent.ACTION_SEND content://** | Web Share can't share files |
| Plugin authoring | N/A | JSI bridge | **45 min–3 h per Kotlin plugin via @CapacitorPlugin** | N/A |
| Team skill | Kotlin | Dart | **TypeScript/web — 2–6 h wrap existing web app** | TypeScript |
| Background long jobs | Foreground service native | — | **`@keep-awake` + foreground notif via plugin — same as native** | Killed after 30 s |

**Why hybrid wins for this brief:** Team is web-first, needs 100% offline but also fast Play Store ship. Capacitor’s 14 h `npx cap add android` to signed AAB outweighs 250 ms cold start penalty for a b-roll gallery (not a trading app). Pure native would be fastest but requires Kotlin rewrite — contradicting “small PR phases” with React web team.

---

*Sources: Fast.io metadata extraction; Android Developers MediaStore/MediaMetadataRetriever/MediaExtractor; Capacitor for Android reviews (Pixel 7/S23 cold start, RAM, plugin latency); MediaPipe/ LiteRT docs (Apache-2.0); ML Kit release notes; TFLite MobileNet/EfficientNet hosted models page (quant 0.5–4.3 MB, Top-5 64–89%); ONNX Runtime; sherpa-onnx docs & Element X APK size measurement; Vosk model registry (no Urdu/Tamil); SQLite FTS5 benchmarks (1.8 ms, 13.7×, 1862×, prefix index, shadow build).*
