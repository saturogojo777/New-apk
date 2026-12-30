# B-Roll Clip Brain — Real App Master Plan (Working, Not Demo)
> **Goal:** Demo se Real App. Har screen kaam kare, har button real ho, UI/UX premium ho, colors professional hon, metadata se app intelligent lage.

**Branch:** `arena/5fc5157f-new-apk` | **Version:** `0.5.0-pr5` → `1.0.0-real` | **Date:** 2026-12-29
**Principle:** 1 waqt par 1 hi kaam. Har task ka clear deliverable + test. Next tab hi jab previous 100% pass ho.

---

## 1. Vision — Real App Kya Hai?

**Abhi (Demo Feel):**
- Mock data zyada, kuch flows me fake delays
- Colors basic Tailwind default
- Metadata show hota hai par use nahi hota (filter/sort/smart suggestions nahi)
- Real device par SAF, MediaStore, ShareSheet, background work partially tested

**Real App (Target):**
- 100% on-device: SAF + MediaStore se real videos, koi mock nahi
- Har action ka result dikhe: Bin me add → count badge update, Rename → file system me rename, Share → CapCut/VN me open
- Metadata se magic: Auto-tags, transcript search, date/location/duration se smart bins
- Feel: Jaise CapCut + Google Photos + Lightroom ka mix — fast, dark, smooth, haptics

**User Persona:** Creator (18-35) jo roz 20-50 clips shoot karta hai, usko chahiye `find → select → rename → share` 30 sec me.

---

## 2. Research — Best UI/UX Kis Ka Dekh Kar Banega?

Task 0 (Research Spike, 1 din) — Hum top 5 apps ka teardown karenge:
- **CapCut / VN:** Bottom sheet, large thumbnails, haptic on select
- **Google Photos:** Search by `person, place, thing`, timeline scrubber
- **Lightroom Mobile:** Professional dark UI, color science, precise typography
- **InShot:** One-hand usability, big tap targets (48dp+)
- **iOS Photos:** Metadata chips, smart albums

**Output:** 1-page teardown + 3 moodboards (Minimal Dark Pro, Creator Neon, Cinematic Warm) — aap choose karenge.

---

## 3. Design System — Colors, Typography, Motion (Professional)

**Current Problem:** Basic `#14161A` + blue, no semantic tokens, light/dark inconsistent.

**Proposed Tokens (Dark-First, Professional):**

| Token | Value | Use |
|-------|-------|-----|
| `canvas` | `#0A0E14` | App background |
| `surface` | `#141A22` | Cards, sheets |
| `surface-raised` | `#1C242E` | Modals |
| `border` | `#243042` | Dividers |
| `text-primary` | `#E8EDF3` | Headings |
| `text-secondary` | `#8A96A8` | Meta, counts |
| `accent` | `#2E7CF6` | Primary action (not neon) |
| `accent-pressed` | `#1F5FCC` | Tap |
| `success` | `#1DBA8A` | Done, saved |
| `warning` | `#F5A623` | Low storage |
| Light mode: `canvas #F7F8FA`, `surface #FFFFFF`, `accent same` — same tokens, auto-switch.

**Typography:** `Inter` (UI) + `JetBrains Mono` (metadata like `00:12` duration) — 12/14/16/20/24 scale, line-height 1.5
**Spacing:** 4pt grid (4,8,12,16,24,32)
**Motion:** 200ms ease-out for sheet, 150ms for tap, haptic `light` on add, `medium` on delete
**Iconography:** `lucide-react` 1.5px stroke, 20px default — consistent, no mixed styles

**Metadata-Driven UI:**
- Thumbnail overlay: `duration` bottom-right, `tag` top-left, `transcript` indicator dot
- List row: `title` + `date • duration • 3 tags` + `bin count badge`
- Empty states: Real illustration + `Import Videos` CTA (not dummy text)

---

## 4. Metadata Map — Kya Use Hoga?

Har clip ke liye jo already DB me hai (ya naya add hoga):

| Field | Source | UI Me Kahan Dikhega |
|-------|--------|---------------------|
| `fileName, size, duration, createdAt` | MediaStore | Library grid, detail header |
| `width, height, fps, brightness` | Frame sampler | Detail stats, filter `4K`, `dark clips` |
| `visionTags (int8 EfficientNet)` | on-device AI | TagChips, search, auto-bin suggestions |
| `transcript (sherpa-onnx Urdu/English)` | STT worker | Transcript bar, `transcript:` search |
| `binIds, binCounts` | binsStore | Bins list badge, detail add/remove |
| `exportName, exportPath` | smartRename | Rename modal preview, share sheet path |

**Smart:** Agar user `beach` tag wali clips ko bar-bar ek bin me dalta hai → next time `Add to "Beach"` suggestion.

---

## 5. Real App Gap — Kya Theek Karna Hai?

| Area | Abhi | Real Me Kya Hoga |
|------|------|------------------|
| **Permissions** | Manual | Onboarding: `Allow Photos & Videos` → `All photos` vs `Select` handling, denied → settings deep-link |
| **Import** | Mock delay | SAF `ACTION_OPEN_DOCUMENT` + `MediaStore` observer, background sync, progress with cancel |
| **Storage** | Memory fallback | SQLite only, migrations v1→v5 tested, `vacuum` on delete |
| **Share** | Intent sometimes fails | `FileProvider` + `FLAG_GRANT_READ_URI_PERMISSION` + app check (CapCut installed? else Play Store) |
| **Performance** | No budget | `≤600KB gzip` web, `16ms frame` thumbnails, `LruCache 50` |
| **QA** | Manual | Maestro flow + KVM emulator CI + real-device checklist (06-REAL-DEVICE-QA.md) |

---

## 6. Phased Plan — 1 Waqt Par 1 Kaam

### PHASE 1: Design Tokens & Foundations (Task 1)
**Goal:** Poore app me ek hi color/typography/spacing.
**Deliverable:** `src/lib/tokens.ts` + `tailwind.config.ts` update + `AppShell` with new tokens + Storybook-like preview page `/design`
**Acceptance:** Light/dark toggle, every screen uses tokens (no hardcoded `#...`), 390×844 renders match Figma.
**Aapka kaam:** Moodboard choose karna (3 options me se 1).

### PHASE 2: Navigation & AppShell Real (Task 2)
**Goal:** Bottom tabs + gestures real jaise iOS/Android native.
**Deliverable:** `AppShell.tsx` with safe-area, hideTabs logic, back-gesture, haptics, deep-links `/library`, `/bins`, `/clip/:id`, `/search`
**Acceptance:** Maestro: `Library → Bins → Clip → Back` 100% pass, no flicker.

### PHASE 3: Library & Bins Redesign (Task 3)
**Goal:** Library grid premium lage, Bins me count badge real.
**Deliverable:** `ClipGrid` with 2/3 column toggle, pull-to-refresh, skeleton, empty states + `BinsPage` with `FolderIcon` + counts (real DB)
**Acceptance:** 100 clips scroll at 60fps, bin count instantly updates on add/remove.

### PHASE 4: Player & Processing Real (Task 4)
**Goal:** Video preview + PCM + STT real device par.
**Deliverable:** `VideoPreviewPlayer` (seek ms/1000, landscape lock) + `ProcessingProgressPage` with KeepAwake + real `PcmAudioExtractorPlugin.kt`
**Acceptance:** 4K video se PCM 16k mono extract, sherpa-onnx Urdu transcript, progress bar real.

### PHASE 5: Search & Discovery (Task 5)
**Goal:** Metadata se search — `beach`, `transcript:salam`, `duration:>10s`
**Deliverable:** FTS5 search + `FilterChips` + `TagChips` + suggestions
**Acceptance:** `trash` word nahi, 3 queries <200ms.

### PHASE 6: Smart Rename & ShareSheet (Task 6)
**Goal:** Rename se file system me rename, Share se CapCut/VN khule.
**Deliverable:** `SmartRenameModal` live preview `{date}_{tag}_{duration}` + collision `_2` + `ShareSheet` with `FileProvider` check
**Acceptance:** Rename → `exports/` me file dikhe, Share CapCut → video open.

### PHASE 7: Performance, Bloat & Offline (Task 7)
**Goal:** Best feel — fast, small, offline.
**Deliverable:** Bundle `≤600KB gzip`, `generate-metadata-json`, `check:bloat`, SQLite vacuum, thumbnail cache 50
**Acceptance:** `build 100 modules <350KB`, cold start <2s (dumpsys).

### PHASE 8: QA, Renders & Release (Task 8)
**Goal:** Real device QA + store-ready.
**Deliverable:** `06-REAL-DEVICE-QA.md` checklist + `PR-renders` 390×844 light/dark + `app-debug.apk` (arm64-v8a ≤9MB split)
**Acceptance:** Playwright + Maestro green, Drive upload split verified.

---

## 7. Next Step — Aap Se Kya Chahiye?

1. Moodboard pasand karein: **(A) Minimal Dark Pro** vs **(B) Creator Neon** vs **(C) Cinematic Warm** — main 3 renders bana kar bhejunga.
2. App name final? `B-Roll Clip Brain` hi rakhe ya short `Clip Brain`?
3. Ek hi task se shuru karein? Recommendation: **PHASE 1 — Design Tokens** (2-3 ghante me foundation ready, phir har screen auto-premium lagega)

Jab aap `PHASE 1 start` bolenge, main turant `tokens.ts` + `tailwind.config` + `/design` preview bana dunga, aur aapko 16 renders (light/dark) dikhaunga.

**No demo — har commit real, test ke saath, APK ke saath.**

