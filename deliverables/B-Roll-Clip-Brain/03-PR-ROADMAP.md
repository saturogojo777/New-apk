# 5-Phase PR Roadmap — B-Roll Clip Brain

> Each PR = one reviewable slice. After every PR run `npm test`, `npx tsc --noEmit`, `npm run build` and fix before next. Label screenshots as `browser render` vs `real device`. No feature code before PR1 approval.

---

## PR 1 — App shell + dark theme / splash / safe-area + Error Boundaries + persistent store + local video picker/scanner

**Goal:** Bootable offline shell that can list `VID_*.mp4` from the phone with correct dark cold start and persistent storage.

**Reads:** `skills/mobile-ui-ux`, `skills/perf-memory` (§3,§5), `skills/android-ci-qa` (§1,§4)

**Creates:**
- `package.json` with pinned majors (check before any Capacitor plugin API), Tailwind tokens (`#14161A` canvas, `#1C2230` surface, `#9AA4B2+` secondary — WCAG AA), `capacitor.config.ts`.
- `android/` via `npx cap add android`, `values/styles.xml` + `values-night/styles.xml` single native splash via `@capacitor/splash-screen`, `StatusBar.setStyle`/`SystemBars` per installed Capacitor major, opaque sticky `env(safe-area-inset-top)` scrim.
- `AppShell.tsx` with bottom tabs; tabs hidden inside tool views (future). Shimmer skeletons respect `prefers-reduced-motion`.
- `ErrorBoundary` per route — one tool crash never kills app.
- Storage: `@capawesome/capacitor-sqlite` open + v1 migration (`clips` table), `Filesystem` `Directory.Data` init, `idb` for scroll pos.
- **Video scanner:** Custom `VideoMetadataPlugin.kt` exposing `listVideos()` (MediaStore.Video query: `_ID, DISPLAY_NAME, SIZE, DURATION, WIDTH, HEIGHT, DATE_TAKEN`) + SAF folder picker `pickFolder()`. No `MANAGE_EXTERNAL_STORAGE`; request `READ_MEDIA_VIDEO` (API33+) with fallback `READ_EXTERNAL_STORAGE` (API32-). Handle `ACCESS_MEDIA_LOCATION` optional.
- Pages: `LibraryPage` with empty/grant-permission/loading states; debounced search input (150–200 ms) stubbed.

**Acceptance:**
- [ ] Cold start in light **and** dark shows no white/cream flash (recorded, labeled).
- [ ] Status bar icon polarity correct in both themes.
- [ ] Scanner lists 100+ `VID_*.mp4` without OOM; scroll position preserved on back nav.
- [ ] `npm test` passes (db migration test), `tsc --noEmit` clean, `npm run build` succeeds.

**Artifacts:** Playwright `390×844` light/dark renders (browser), `metadata.json`.

**Risks:** Scoped storage permission UX must be confirmed before PR1 (see Risks doc).

---

## PR 2 — Shared ProcessingProgressPage & ResultSummaryPage + zero-AI metadata/thumbnail extractor + creator filter chips + virtualized Clip Grid

**Goal:** Index without AI — every clip gets orientation, duration, FPS, audio, brightness + instant filter.

**Reads:** All three skills (UI motion, perf lists, CI).

**Creates:**
- Shared `ProcessingProgressPage.tsx` (stepper, live `%`, ETA after ≥2 steps, Cancel) and `ResultSummaryPage.tsx` (Open, Share, Save Again, Run Another Tool) — reused by all later tools, no bespoke screens.
- **Zero-AI extractor** (Worker-bounded 1–2 workers):
  - `zeroAiExtractor.ts` → calls `VideoMetadataPlugin.getMetadata(uri)` (MediaMetadataRetriever + MediaExtractor: width, height, rotation → aspect bucket `9:16`/`16:9`/`1:1`/`4:3`; duration → `<5s`/`5-15s`/`>15s`; fps via `KEY_FRAME_RATE` or `frameCount/duration`; `hasAudio`; `bitrate`; `dateTaken`).
  - `FrameSamplerPlugin.getThumbnail(uri, timeUs)` → 128×72 webp via `getFrameAtTime` (cache in `Directory.Data/thumbnails/`).
  - `brightness.worker.ts` computes luma on downscaled bitmap, `bitmap.close()` in `finally`, tags `night`/`bright`/`normal`.
- **Filter chips:** `FilterChips.tsx` segmented controls (not native `<select>`) for `9:16`, `16:9`, `<5s`, `no-audio`, `night/bright`. All touch targets 44dp+, `truncate`/`line-clamp-1` filenames zero mid-word break, `overflow-hidden` overlays.
- **Clip Grid:** `@tanstack/react-virtual` grid (not list) with 50+ virtualization, skeletons, preserved scroll. Debounced search 150–200 ms against SQLite `clips_fts` (external-content) with `ORDER BY rank`.
- `keep-awake` wiring stubbed (enabled when indexing >30s).

**Acceptance:**
- [ ] 500 clips indexed <30 s on mid-range (chunked, UI never blocked, Cancel works).
- [ ] Chips filter instantly (<50 ms) via FTS5 `MATCH`.
- [ ] Long grid (5k) scrolls 60 fps, memory <180 MB.
- [ ] Vitest: range parsers (duration/aspect), brightness bins, bloat regression.

**Artifacts:** Playwright renders, logcat on large-file stress (biggest realistic `VID_*.mp4`), updated `metadata.json`.

---

## PR 3 — Lazy-loaded offline Visual/Scene Tagger (keyframe sampler + lightweight model) + fast local FTS search + tag chips

**Goal:** “Search by what’s in the frame” — outdoor, indoor, person, food, vehicle, night market — 100% offline.

**Reads:** perf-memory §2 (lazy WASM), mobile-ui-ux §5 (motion), android-ci-qa.

**Creates:**
- **Keyframe sampler:** `FrameSamplerPlugin.sampleKeyframes(uri, count=1fps≤6)` → `MediaMetadataRetriever.getFramesAtIndex` batched (API33) or looped `getFrameAtTime` with `OPTION_CLOSEST_SYNC`. Downscale to 224×224 center-crop in Worker.
- **Model loader:** `visionTagger.ts` lazy-loads EfficientNet-Lite0 int8 (3.4 MB) only when Tagger tool opens (skeleton while loading). Runs in 1 Worker via MediaPipe Tasks (`ImageClassifier.createFromOptions({baseOptions:{modelAssetPath}})`). 1–2 workers max, terminate/reuse deliberately.
- **Tag mapping:** ImageNet 1000 → 60 b-roll tags (e.g., beach→outdoor/bright, restaurant→indoor, sports_car→vehicle, pizza→food). Confidence ≥0.35 kept; top 5 per keyframe, deduped per clip.
- **FTS update:** `clip_tags` table + `clips_fts` trigger sync; query `tags:beach OR tags:food` with BM25 rank, `highlight()` for chip autoselect.
- **Tag chips UI:** Wrappable chips with count badges, single-tap add to search, clear all. Motion: 120 ms press scale 0.97, 260 ms `cubic-bezier(0.22,1,0.36,1)`.
- **Optional pack UI:** Settings → Models → “Semantic search (MobileCLIP 40 MB)” download prompt; if installed, augment tags with zero-shot embedding search.

**Acceptance:**
- [ ] Base vision model loads only on tool open (verified via network panel: no bytes on app start).
- [ ] 100 clips tagged <2 min on Pixel 7, no main-thread jank (Perfetto).
- [ ] Search “beach night” returns correct clips ranked by BM25 + tag score.
- [ ] Vitest: tag mapping, FTS tokenization (Urdu diacritics stripped), migration v2.

**Artifacts:** Screenshots light/dark, model size in `metadata.json`.

---

## PR 4 — Lazy-loaded, opt-in offline Speech-to-Text (bounded Worker/native thread) with sub-stage progress & cancel/keep-awake + timestamp-level transcript search + exact-second jump player

**Goal:** “Search by spoken words” + jump to exact second — fully offline, Urdu+English.

**Reads:** All skills, esp perf-memory §1,§5 and mobile-ui-ux shared pages.

**Creates:**
- **Model manager (opt-in):** `whisperManager.ts` with download-with-progress UI (3-file pack: encoder 12.9 MB + decoder 89.9 MB + tokens 0.8 MB = 104 MB). SHA-256 verify, resumable, cancellable, stored in `Directory.Data/models/whisper-tiny/`. Options: tiny-q5 32 MB / base 161 MB / small 376 MB upgrade. No model bundled — APK stays ~18 MB. First tap → consent dialog: “104 MB one-time, then offline forever”.
- **Transcribe pipeline:**
  1. `PcmAudioExtractorPlugin.extractPcm(uri)` → 16 kHz mono float via `MediaExtractor` + `MediaCodec` (native thread, not JS).
  2. `whisper.worker.ts` (or native sherpa thread) does log-mel (Hann 400/160, 80 mels) → ORT encoder/decoder greedy KV-cache → timestamp tokens → segments `{startMs, endMs, text}`.
  3. Progress: shared `ProcessingProgressPage` with sub-stages `Extracting audio → Encoding → Decoding 12/45 → Merging`, live %, ETA after ≥2 clips, Cancel that kills worker + deletes temp PCM, `keep-awake` held + optional Android foreground notification (cancellable).
  4. Store in `transcripts` + `transcript_fts` (FTS5), joinable with clips for ranked search.
- **Jump player:** `TranscriptJumpPlayer.tsx` — `video` element + transcript list; tap word → `video.currentTime = startMs/1000` + `play()`. Handles `rotation` via CSS `transform: rotate(90deg)` if needed. Scrubber shows segment markers.
- **Search:** `transcript:hello` syntax + plain query searches `clips_fts` + `transcript_fts` via `UNION` ordered by `rank`; highlight matched snippet; tapping result jumps to exact second.

**Acceptance:**
- [ ] No model bytes on app start; download shows progress, survives rotation, cancel + resume works.
- [ ] Transcribe 30 s clip on mid-range <12 s (tiny) with keep-awake held; thermal throttling tested on 50+ clips sequential (queued 2 at a time, not parallel).
- [ ] Timestamp tap jumps within ±300 ms verified on device.
- [ ] Search “chai” finds spoken word at correct second, not just clip.
- [ ] Vitest: timestamp merge (sub-second fragments), transcript schema, cancel semantics.

**Artifacts:** Logcat with `adb logcat -d` (verify no network after download), screenshots, `metadata.json` with model SHAs.

---

## PR 5 — Project Bins + smart rename/copy/export + quick share-to-editor flow (CapCut/VN) + Vitest + Playwright + GitHub Actions APK/Maestro CI + real-phone QA checklist

**Goal:** Creator workflow end-to-end: bin → rename → share to CapCut/VN → tested + shippable APK.

**Reads:** `android-ci-qa` fully.

**Creates:**
- **Bins:** `BinsPage.tsx` — create/rename/delete bins, drag or “Add to bin” from clip grid, bin cover thumbnail (first clip). Stored in SQLite `bins` + `bin_clips` join.
- **Smart rename/copy:** `renameEngine.ts` descriptive pattern `{date}_{tag}_{duration}_{original}` e.g., `2026-12-29_outdoor_bright_6s_VID_1234.mp4`; collision-safe, preserves original via `Filesystem.copy` to `Directory.Data/exports/`; “Save Again” duplicates without re-transcribe.
- **Share to editor:** `shareToEditor.ts` → `Filesystem.getUri` → `Share.share({files:[contentUri]})` with `Intent.ACTION_SEND` + `FLAG_GRANT_READ_URI_PERMISSION` + chooser showing CapCut/VN if installed; verify `content://` URI opens in target (share/open integrity test). Fallback to system file manager.
- **Quick actions:** On `ResultSummaryPage`: `Open` (system player), `Share`, `Save Again`, `Run Another Tool`.
- **Tests & CI:**
  - Vitest unit: range parsers, rename collisions, FTS queries, storage schemas, bloat (assert `dist < 600 KB` web assets).
  - Playwright: `390×844` light+dark renders for Library, Progress, Result, Bins (labeled browser render).
  - GitHub Actions:
    - `ci-push.yml` on `push`: `npm test` + `tsc --noEmit` + `npm run build` + APK build (debug).
    - `ci-pr.yml` on `pull_request`/`workflow_dispatch`: KVM Android Emulator + Maestro CLI smoke (`scan→filter→search→share` flows) + `adb logcat -d` + screenshots + `metadata.json` artifacts.
- **Real-phone QA checklist (manual, required):** cold start light/dark no flash, status bar contrast, large-file stress (4K 2 min), share/open integrity, back-button (system + in-app) no dead ends.

**Acceptance:**
- [ ] Bin rename/copy/share end-to-end on device without cloud.
- [ ] `npm test` 90%+ core logic, `tsc --noEmit` clean, Playwright renders pass.
- [ ] CI green on push + PR; artifacts include logcat, screenshots, metadata.json.
- [ ] QA checklist signed off in PR description (sandbox vs real device separated honestly).

**Artifacts:** Release APK (debug), Maestro trace, Playwright renders, QA checklist photo.

---

## Cross-PR gates (every PR)

1. `npm test` offline (no network).
2. `npx tsc --noEmit` — zero `any` without comment.
3. `npm run build` — assert web `dist` + Android `assembleDebug` succeeds.
4. Honest report: “Passed in sandbox: … / Still needs real device: …” + never fake screenshots.

## Dependency installation order

- PR1: core only (no vision/STT).
- PR3: add `@mediapipe/tasks-vision` + model file.
- PR4: add `sherpa-onnx` AAR (Maven) — do not add earlier.
- PR5: add Playwright/Maestro dev deps.

## Approval

Await explicit “Approve” before scaffolding PR1. No feature code until then.
