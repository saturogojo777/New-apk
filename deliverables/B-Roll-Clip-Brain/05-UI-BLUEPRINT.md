# B-Roll Clip Brain — Full UI Blueprint (Pre-PR1)
**Date:** 2026-12-29 Asia/Karachi | **Branch:** `arena/5fc5157f-new-apk` | **Status:** Blueprint, no feature code | **Orientation:** Portrait `9:16` locked (390×844), landscape allowed only inside fullscreen video preview | **Palette:** `#14161A` canvas, `#1C2230` cards/surfaces, `#9AA4B2+` muted, high-contrast white CTA

---

## 0. App at a glance

**Idea:** Ctrl+F for a creator's phone video gallery. Index raw `VID_*.mp4` once, then search by spoken words (Urdu/English), visual scene tags (outdoor, food, person, vehicle), and creator filters (`9:16`, `16:9`, `<5s`, `no-audio`, `night/bright`). Jump to exact second, rename descriptively, share to CapCut/VN — 100% offline.

**Bottom nav (visible on top-level only, hidden in tool views per `mobile-ui-ux` skill):**
- **Library** (house) — default, where every `VID_` lives
- **Bins** (folder) — project bins, your short-form collections
- **Settings** (gear) — theme, models, device, about

**Global chrome (every screen):**
- Dark studio tokens only (`#14161A` canvas, `#1C2230` card, `#9AA4B2` secondary, white 90% primary). Tailwind `darkMode: 'class'` — light theme mirrors tokens, every component tested both.
- Opaque sticky top scrim `env(safe-area-inset-top)` + explicit `StatusBar.setStyle` per theme (Capacitor major checked in `package.json`) — content never slides under notch, no white flash.
- Native splash via `@capacitor/splash-screen` + `values-night/styles.xml` = no white/cream flash on dark cold start.
- All touch targets `44dp+`, filenames `truncate`/`line-clamp-1` zero mid-word break, preview overlays `overflow-hidden`, segmented controls not ghosting native `<select>`, bottom tab hidden inside `ProcessingProgressPage`/`ResultSummaryPage`.
- Motion: `120ms scale 0.97` press, `260ms cubic-bezier(0.22,1,0.36,1)`, shimmer skeletons, respects `prefers-reduced-motion`.

**Total screens:** **16** (3 bottom tabs + 13 pages/modals) — every screen below has a mockup in `mockups/` + Drive. Every mockup is 9:16 portrait 390×844 safe margins, no bezel, no stretch, no crop.

| # | File | Screen | Type | Hides tabs? |
|---|------|--------|------|-------------|
| 00 | `00-splash.png` | Cold Start Splash (dark) | native splash | yes (system) |
| 01 | `01-library-empty-permission.png` | Library Empty + Permission Gate | page (top-level) | no |
| 02 | `02-library-scanning.png` | Library Scanning 100-batch | page | no |
| 03 | `03-library-grid.png` | Library Grid Default (3-col, chips, search) | page (top-level) | no |
| 04 | `04-library-filtered.png` | Library Filtered Active | page | no |
| 05 | `05-library-search.png` | Library Search + Transcript Highlight | page | no |
| 06 | `06-clip-detail.png` | Clip Detail (metadata • tags • transcript) | sheet → full page | **yes** |
| 07 | `07-video-preview-jump.png` | Video Preview + Transcript Jump (exact sec) | full page (landscape toggle) | **yes** |
| 08 | `08-processing.png` | ProcessingProgressPage (stepper, %, ETA≥2, Cancel) | shared full page | **yes** |
| 09 | `09-result-summary.png` | ResultSummaryPage (Open/Share/Save Again/Run Another) | shared full page | **yes** |
| 10 | `10-bins-list.png` | Bins List | page (top-level) | no |
| 11 | `11-bin-detail.png` | Bin Detail (grid, rename, export) | page | **yes** (detail) |
| 12 | `12-rename-modal.png` | Smart Rename / Copy Modal | modal sheet | **yes** |
| 13 | `13-share-sheet.png` | Share to Editor Sheet (CapCut/VN) | sheet | **yes** |
| 14 | `14-settings.png` | Settings Main | page (top-level) | no |
| 15 | `15-models-manager.png` | Models Manager (opt-in downloads) | page | **yes** |

---

## 1. 00 — Cold Start Splash (dark)

**What lives here:** Single native splash image centered on `#14161A`, app mark “▭ B-Roll Brain”, subtitle “Ctrl+F for your gallery — offline”. No web splash. Shown via `values-night/styles.xml` on dark devices so first frame is already dark — no white flash even on cold start.

**Features:** None — just brand + loading. `SplashScreen.hide()` only after React hydrates and SQLite v1 open succeeds.

**Step-by-step:**
1. User taps icon.
2. OS shows native splash instantly (dark).
3. App inits: SQLite open, `Filesystem` `Directory.Data` check, theme load from `idb`.
4. Splash fades 220ms, Library Empty/Permission Gate appears.

---

## 2. 01 — Library Empty + Permission Gate (first launch)

**What lives here:** Top opaque scrim + search bar disabled (44dp). Center illustration (film strip). Title `Your B-Roll is waiting`. Bullet: “We never upload — 100% on-device.” Two CTAs: primary `Grant Access` (white on #14161A, 44dp) + secondary `Pick a Folder` (SAF). Footnote: “Needs READ_MEDIA_VIDEO on Android 13+; we explain in sheet.” Bottom tabs visible but Library is active. Chips hidden until indexed.

**Features:**
- `READ_MEDIA_VIDEO` (API33+) / `READ_EXTERNAL_STORAGE` (API32-) request with educational pre-sheet (system dialog never looped).
- SAF `ACTION_OPEN_DOCUMENT_TREE` picker for WhatsApp `Media/` or `Download/` outside MediaStore.
- Empty fallback: “No VID_*.mp4 found — pick folder” if MediaStore returns 0.
- `ACCESS_MEDIA_LOCATION` optional toggle (off by default).

**Step-by-step:**
1. User sees empty + Grant Access.
2. Tap → bottom sheet explains “Photos and videos permission — we index only VID_*.mp4 on device”.
3. System permission dialog → Allow → `VideoMetadataPlugin.listVideos()` query returns URIs.
4. If 0 videos, show Pick a Folder → SAF tree → persist `persistedUriPermission` → scan that tree.
5. On success → transition to 02 Scanning.

---

## 3. 02 — Library Scanning 100-batch

**What lives here:** Status header `Scanning 87 / 342` + shimmer skeletons (not spinner-only) in 3-col grid. Segmented control `All | New only (since last)`. Small auto-pause banner if `PowerManager.isPowerSaveMode()` or battery<20% → “Paused — plug in to resume”. Cancel (text) in top right. Bottom tabs dimmed (still visible, not interactive during batch).

**Features:**
- 100/batch max (confirm choice), 1–2 Workers, `MediaMetadataRetriever` 5 ms/clip, thumbnail via `getFrameAtTime` 128×72 webp → `Directory.Data/thumbnails/`.
- `keep-awake` held while scanning >30s, released after.
- `bitmap.close()` in `finally`, Worker terminate/reuse deliberately.
- Scroll position preserved via `idb`.

**Step-by-step:**
1. After permission, scanner enqueues 342 URIs.
2. First 100 start; grid fills with skeletons.
3. Each clip finishes → thumbnail fades in 260ms ease-out-expo.
4. After 100 → “100 scanned — Continue?” CTA or auto-next if not power-save.
5. Cancel → stops Workers, keeps 42 already indexed in SQLite, shows partial grid.
6. Done → Library Grid Default (03).

---

## 4. 03 — Library Grid Default (home)

**What lives here:** Top: opaque scrim + `Search spoken, tags, or VID_` input (150–200ms debounce, preserves scroll). Filter chips row (horizontal scroll): `All`, `9:16`, `16:9`, `1:1`, `<5s`, `5–15s`, `no-audio`, `night`, `bright` — segmented controls, not native select, 44dp. Count badge `342 clips`. 3-column virtualized grid (`@tanstack/react-virtual`) — only ~12 DOM nodes rendered for 5k, `overflow-hidden` badges (duration 00:06, 9:16 pill, no-audio slash). Filename `VID_20261229_084732.mp4` truncated single line, no mid-word break. FAB `Scan new` (high-contrast, 56dp). Bottom nav: Library active.

**Features:**
- Zero-AI metadata already: orientation from `W/H + rotation`, duration bucket, FPS, audio flag, brightness luma >140 bright <60 night.
- Virtualize 50+ items — 210 MB→85 MB on Go devices.
- Pull-to-refresh re-scans only `DATE_TAKEN > lastScan`.

**Step-by-step:**
1. User lands → grid shows 342 thumbnails.
2. Tap chip `9:16` → FTS5 `MATCH` + filter <50 ms, count updates `118`, grid anim 260ms.
3. Tap thumbnail → Clip Detail (06) (tabs hide).
4. Type in search `beach` → debounced 200 ms → FTS5 ranked → chip `beach` auto-selects.

---

## 5. 04 — Library Filtered Active

**What lives here:** Same grid but chips active with white fill + count. Active bar `Filters: 9:16 • <5s • no-audio • night — 24 results — Clear all`. Chip `no-audio` shows slash-mic icon. Thumbnail badges reflect active filters. Empty filtered state: “No <5s night clips — try bright” with suggestion chips.

**Features:**
- Segmented multi-select (chips toggle, not radio).
- `9:16` defined as `abs(width-height)` after rotation → portrait; `no-audio` from `HAS_AUDIO=no` or no audio track.
- Bright/night from luma worker.

**Step-by-step:**
1. From 03, user taps `9:16` → toggles.
2. Adds `<5s` → AND logic: `where aspect=9:16 AND duration<5000`.
3. Adds `night` → further filter; count drops 118→24.
4. Clear all → restores 342.

---

## 6. 05 — Library Search + Transcript Highlight

**What lives here:** Focused search: input `chai` with clear X, suggestion row `spoken • tags • names`. Results list (virtualized) shows thumbnail + line `VID_... • 00:12 spoken: “chai ki… ”` with BM25 highlight yellow on match, plus tag chips below. Snippet from `transcript_fts` via `snippet()` dense window. If no transcript yet: “3 clips have tags matching chai — transcribe to search spoken words” + CTA `Transcribe`.

**Features:**
- SQLite FTS5 external-content `clips_fts` + `transcript_fts`; `tokenize='porter unicode61 remove_diacritics 2'`, `prefix='2 3'` for 2-char autocomplete.
- `BM25` rank, `highlight()` marks, title weight 10× body.
- Debounce 150 ms, preserve scroll on back.

**Step-by-step:**
1. User types `ch` → prefix index returns `chai, chair` suggestions 6 ms.
2. Types `chai` → FTS5 MATCH → 8 results ranked (spoken match above tag-only).
3. Tap result row → jumps to Clip Detail (06) then auto-opens Preview at 00:12.
4. Or type `tags:food chai` → column filter + text.

---

## 7. 06 — Clip Detail (metadata • tags • transcript) — tabs hidden

**What lives here:** Full page with sticky top scrim + back arrow, title truncated, share icon. Hero thumbnail 16:9 `overflow-hidden` with play overlay + badges `9:16 • 00:07 • 30 fps • no-audio off`. Metadata rows: `Dimensions 1080×1920 • Rotation 90° • Bitrate 12 Mbps • Taken 2026-12-28 • Size 14 MB`. Brightness pill `night`. Audio row `No audio — skip STT`. Tag chips (from EfficientNet) `outdoor • night market • person • food` confidence >0.35, editable X. Transcript preview (if transcribed): word list `00:03 chai 00:05 banao 00:08 yaar` tappable. Actions row: `▶ Preview` `🏷 Tag` `🎙 Transcribe` `➕ Add to Bin` (all 44dp, high-contrast primary = Preview). ErrorBoundary fallback if decode fails.

**Step-by-step:**
1. From grid, tap clip → slides up 260ms.
2. See metadata extracted 0-AI (no network).
3. Tap tag chip `food` → applies filter in Library.
4. Tap word `chai 00:05` → opens Preview (07) at 00:05.
5. Tap `Transcribe` → if model missing → Models Manager (15); else → Processing (08).
6. Add to Bin → sheet pick bin → toast.

---

## 8. 07 — Video Preview + Transcript Jump (exact second) — portrait, landscape toggle

**What lives here:** Video element (portrait 9:16 locked, but user can tap `⛶` to allow landscape — only screen where rotation unlocked per confirmation). Custom scrubber with segment markers (each transcript sentence is a tick). Time `00:05 / 00:07`. Controls: play/pause, 10s back, 1× speed, mute (if no-audio disabled). Below: scrollable transcript `00:00–00:07` lines, active line highlighted, tap any word → `video.currentTime = startMs/1000` ±300 ms accurate, plays. Handles rotation metadata via CSS `transform: rotate(90deg)` if needed. Safe-area bottom padding for home indicator.

**Features:**
- PCM path already native; player is HTML5 video with `content://` via `Filesystem.getUri`.
- Word-level `{startMs,endMs,text}` from Whisper timestamp tokens, sub-second fragments merged.

**Step-by-step:**
1. From Detail tap Preview → video loads `Filesystem` URI.
2. Play → scrubber moves; transcript auto-scrolls.
3. Tap `banao 00:05` → seeks 5.12 s, plays.
4. Tap expand → landscape allowed; status bar hides; rotate device → video fills screen; tap back → portrait lock restored.

---

## 9. 08 — ProcessingProgressPage (shared for indexing/tagging/STT) — tabs hidden

**What lives here:** Reused page for every tool (no bespoke progress). Header `Transcribing 3/12 — 100-batch 1–2 Workers` + stepper `① Extracting audio ▸ ② Encoding ▸ ③ Decoding 12/45 ▸ ④ Merging` active step highlighted. Live `% 34%`, `ETA 1:42 after ≥2 steps` (ETA only after 2 completed, never fake early). Progress bar + keep-awake pill `○ Keep awake active`. Sub-stage detail `Decoding 12/45 — chai`. Actions: `Cancel` (kills Worker, deletes temp PCM) + `Background + notify` (optional foreground notification Android). Power-save pause banner if triggered.

**Features:**
- Bounded 1–2 Workers, `bitmap.close()` in finally, shimmer not spinner, respects reduced-motion.
- Cancellable: kills Worker + deletes `pcm_chunks/`.
- Foreground notification cancellable on Android.

**Step-by-step:**
1. User tapped Transcribe 12 clips → navigates here.
2. Stepper moves; % ticks; ETA appears after clip 2.
3. User taps Cancel at 34% → confirm sheet → Workers terminated → ResultSummary shows partial 2/12 done + retry CTA.

---

## 10. 09 — ResultSummaryPage (shared) — tabs hidden

**What lives here:** Center check ✓ `Done — 8 clips tagged` + stats `8 tags • 2 bright • 1 night • avg 0.8s/clip`. Thumbnail strip of 4 results `overflow-hidden`. Four high-contrast actions (44dp): primary `▶ Open` (first clip), `↗ Share` (to CapCut/VN), `⧉ Save Again` (duplicate without re-run), `↺ Run Another Tool` (e.g., Transcribe after Tag). Secondary `View in Library` with filter pre-applied.

**Features:** Every tool ends here — no bespoke result screens.

**Step-by-step:**
1. After Processing, lands here.
2. Tap Open → Preview (07).
3. Tap Share → Share Sheet (13).
4. Tap Save Again → `Filesystem.copy` to `exports/` with smart rename.
5. Tap Run Another → back to Library Grid filtered to those 8.

---

## 11. 10 — Bins List (top-level tab)

**What lives here:** Header `Project Bins` + count `3 bins`. Empty state illustration + `Create Bin` CTA. Populated: 2-col grid cards `#1C2230`, cover thumbnail (first clip 16:9), title `Food B-Roll • 12 clips • 00:42 total`, duration sum, overflow menu `⋯`. FAB `+ New Bin` (56dp). Bottom nav: Bins active.

**Features:**
- SQLite `bins` + `bin_clips` join, cover from first clip.
- Stored in `Directory.Data`, survives kill.

**Step-by-step:**
1. Library → Bins tab.
2. Empty → tap Create → modal `Name` input → creates `#1C2230` card.
3. Tap bin card → Bin Detail (11).

---

## 12. 11 — Bin Detail — tabs hidden (drill-down)

**What lives here:** Sticky header `Food B-Roll — 12 clips • 3 night • 2 no-audio` + cover hero. 3-col virtualized grid of bin clips (same ClipCell). Bottom bar actions `Rename All` `Share Bin` `Export All`. Drag handle for reorder (long-press). Swipe-to-remove (confirm). Back → Bins List.

**Step-by-step:**
1. From Bins List tap bin → slides 260ms.
2. See 12 clips; drag to reorder for edit sequence.
3. Tap Rename All → Rename Modal (12).
4. Tap Share Bin → Share Sheet (13) with multi-file `content://` URIs.

---

## 13. 12 — Smart Rename / Copy Modal (sheet)

**What lives here:** Half-sheet `#1C2230`, handle bar, title `Smart Rename`. Pattern preview `2026-12-29_outdoor_bright_06s_VID_1234.mp4` with builder tokens `{date}_{tag}_{duration}_{orig}` tappable to toggle. Section `Copy vs Move` segmented `Copy (keep original)` / `Move` (Copy via `Filesystem.copy` to `exports/` safe). Destination row `Exports/ Food-B-Roll/` + `Pick folder` SAF if needed. Collision warning `! VID_1234 exists — will add _02`. Actions `Cancel` + primary `Rename 12 clips` (44dp). Progress inline if >1.

**Features:** `renameEngine.ts` collision-safe, never re-transcribe.

**Step-by-step:**
1. From Bin Detail tap Rename All.
2. Sheet rises; preview updates live as tokens toggled.
3. Toggle `Copy` → keeps originals; `Move` not used in v1 (copy only safe).
4. Tap Rename → Processing mini (08 simplified) → ResultSummary (09) `12 renamed`.

---

## 14. 13 — Share Sheet / Quick Share to Editor (sheet)

**What lives here:** Half-sheet `#1C2230` with title `Share to editor` + note `content:// — CapCut/VN get read permission`. Large tiles `CapCut` (black-red), `VN` (dark), `System Share`, `Open in Player`. If CapCut not installed, tile dimmed + `Install?`. Footnote `FLAG_GRANT_READ_URI_PERMISSION`. Cancel handle. Shown from ResultSummary or Bin Detail.

**Features:** `Filesystem.getUri` + `Share.share({files:[contentUri]})` `ACTION_SEND` `EXTRA_STREAM` chooser.

**Step-by-step:**
1. Tap Share on ResultSummary/Bin Detail.
2. Sheet → tap CapCut → system chooser with CapCut highlighted if installed.
3. CapCut opens, clip available (verify `content://` URI via `adb logcat -d`).
4. If fail → fallback `Open in Player` works.

---

## 15. 14 — Settings Main (top-level tab)

**What lives here:** List sections `#1C2230` grouped: `Appearance` (Theme segmented `System/Dark/Light` + token preview swatches `#14161A #1C2230 #9AA4B2`). `Device` (RAM badge `4.1 GB — STT recommended` or `2.3 GB — vision only`, storage `thumbnails 42 MB / exports 120 MB` with Clear cache). `Behavior` (Keep Awake toggle, Auto-pause battery<20% toggle, Respect reduced motion). `Data` (Models Manager row with badge `2 packs`, Export/Import DB). `About` (licenses, version, licenses sheet). Bottom nav: Settings active.

**Step-by-step:**
1. Bins → Settings tab.
2. Toggle Theme → `StatusBar.setStyle` flips polarity instantly, scrim re-tints.
3. Tap Models Manager → page 15.
4. Clear cache → confirm → `thumbnails/` LRU drop.

---

## 16. 15 — Models Manager (opt-in downloads) — tabs hidden

**What lives here:** Header `Offline Models — download once, then forever offline`. Cards for each pack: `Vision EfficientNet-Lite0 3.4 MB — Bundled ✓` (if lazy, show Download). STT section: `Whisper tiny-q5_1 32 MB — Recommended for low-RAM` (primary button `Download` → progress bar `18% • 5.8 MB/s • ETA 12s` + Pause/Cancel, SHA verified check), `tiny int8 104 MB` (12.9+89.9+0.8) row, `small 376 MB` row. Each card shows `License MIT`, `Languages auto/ur/en`, size, delete icon. Language hint segmented `Auto • اردو • English` (passed as Whisper language). Footnote “Never bundled — respects metered data”. Delete → frees `Directory.Data/models/whisper-tiny/`.

**Features:** Resumable 3-file pack, SHA-256 verify, resumable after rotation, stored `Directory.Data/models/whisper-…/`, deletable.

**Step-by-step:**
1. From Clip Detail Transcribe without model → redirected here with banner “Need 32 MB to transcribe”.
2. Tap Download tiny-q5_1 → consent dialog “32 MB one-time, then offline” → progress.
3. Pause → resumes later.
4. Done → check ✓ → Back → Transcribe now works (08).

---

## How portrait lock + landscape exception works

- App `AndroidManifest android:screenOrientation="portrait"` global via Capacitor.
- Only `07 Preview` sets `screenOrientation="sensor"` temporarily via custom plugin `AllowLandscapePlugin.setAllowed(true)` on enter, `false` on back — per confirmation. No other screen rotates.

## ErrorBoundary behavior (every screen)

Each page wrapped — one tool crash shows `Something broke in Tagger — Retry / Go to Library` not blank screen. Logged to `metadata.json` + `adb logcat -d`.

## Motion specs carried to every mockup

- Cards `#1C2230` rounded 16dp, canvas `#14161A`, muted `#9AA4B2` secondary WCAG AA, white 90% primary.
- Press 120ms 0.97, nav 260ms `cubic-bezier(0.22,1,0.36,1)`, skeletons shimmer, no scale if `prefers-reduced-motion`.

---

*Next: Wait for visual approval of these 16 mockups. After “approved”, PR1 scaffolds only — runs `npm test`, `tsc --noEmit`, `build`, Playwright 390×844 light/dark renders.*
