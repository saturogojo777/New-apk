# Research Spike — Best UI/UX Teardown for Clip Brain (Real App)
> **App Name:** Clip Brain (short) — `com.broll.clipbrain` | **Moodboard Chosen:** B — Creator Neon (Dark + Electric Cyan/Magenta) | **Date:** 2026-12-29

---

## Why These 5 Apps?

| App | Why Teardown? | Key Learning for Clip Brain |
|-----|---------------|------------------------------|
| **CapCut** | #1 creator editor, 1B+ installs | Big tap targets (48dp), bottom sheet for actions, haptic on select, neon accent for CTA |
| **VN Video Editor** | Pro timeline, gesture-heavy | Scrub bar + snap, long-press preview, dark surface hierarchy |
| **Google Photos** | Best search & organization | `Search by thing`, auto-group, timeline, chip filters |
| **Lightroom Mobile** | Professional color & typo | Dark canvas, precise typography, subtle borders, premium feel |
| **InShot / iOS Photos** | One-hand use, metadata | Large thumbnails, swipe actions, duration overlay, empty states |

---

## Teardown — Screen by Screen

### 1. CapCut — Library & Export
- **Grid:** 3 cols, 4:3 thumb, duration bottom-right `08:12`, check circle top-right (haptic light)
- **Bottom Bar:** `Cancel (text)` + `Export (filled cyan #00E0FF, 44px height, 16px radius)` — always reachable
- **ShareSheet:** 2-row grid: App icons (CapCut/VN/TikTok) + label, `FileProvider` + `FLAG_GRANT_READ_URI_PERMISSION` check
- **Takeaway:** Clip Brain me `ClipGrid` 3 cols default, duration overlay mono font, export button same style.

### 2. VN — Timeline & Player
- **Player:** Full-bleed 16:9, controls hide after 2s, double-tap seek ±5s, pinch zoom
- **Timeline:** Thin scrub bar with thumbnails, snap to cuts, haptic on snap
- **Takeaway:** `VideoPreviewPlayer` me `currentTime ms/1000`, landscape lock, scrub with thumbnail strip.

### 3. Google Photos — Search & Bins
- **Search:** Top search bar + chips `People, Places, Things, Videos` — FTS5 + vision tags
- **Bins:** Horizontal scroll `Favorites, Beach, Work` with cover + count badge `12`
- **Takeaway:** BinsPage me horizontal `Quick Bins` + vertical list, count badge real DB, search `tag:beach duration:>10s transcript:salam`

### 4. Lightroom Mobile — Professional Dark UI
- **Colors:** `canvas #0A0E14`, `surface #141A22`, `border #243042` — no pure black, no neon abuse
- **Typography:** `Inter` 14/16 for UI, `Mono` for `f/2.8 1/125 ISO100` — metadata feels precise
- **Empty State:** Illustration + `Import Photos` CTA, not blank
- **Takeaway:** Clip Brain dark-first, border subtle, mono for `00:12`, `1080p`.

### 5. InShot / iOS Photos — One-Hand & Metadata
- **Tap Target:** 48dp min, thumb 88px, bottom sheet half-screen for actions
- **Metadata:** `Date • Duration • Tags (3)` inline, `Location` if EXIF
- **Gestures:** Swipe left `Add to Bin`, swipe right `More`
- **Takeaway:** `BinDetailPage` swipe actions, `TagChips` max 3 + `+2` overflow.

---

## What NOT to Copy

- **CapCut clutter:** Too many stickers/effects — Clip Brain stays focused: `find → select → rename → share`
- **Neon overload:** Only CTA + badge use neon, rest muted (otherwise cheap feel)
- **Lightroom complexity:** No curves/sliders — keep 1-tap actions

---

## Moodboard Decision — You Chose B: Creator Neon

**Why B fits Clip Brain:**
- Creator energy (cyan/magenta) = fast, fun, but still professional if rest is muted
- Dark background keeps video thumbs pop
- Good for age 18-35, video creators

**Tokens for B (Final):**

| Token | Value | Usage |
|-------|-------|-------|
| `canvas` | `#0A0E14` | App bg (never pure black) |
| `surface` | `#151D28` | Cards |
| `surface-raised` | `#1E2A3A` | Sheets, modals |
| `border` | `#26344A` | Dividers |
| `text-primary` | `#E6EDF5` | Titles |
| `text-secondary` | `#8B98AF` | Meta, counts |
| `accent-cyan` | `#00E0FF` | Primary CTA (Export, Add) |
| `accent-magenta` | `#FF3B9A` | Secondary (Live, New Bin) |
| `success` | `#1DBA8A` | Saved |
| `warning` | `#F59E0B` | Storage |

**Typography:** `Inter 400/600` + `JetBrains Mono 500` for `00:12`, `11M`, `1080p`
**Motion:** 200ms ease-out, haptic light on select, medium on delete
**Icon:** `lucide-react` 20px, 1.5px stroke, rounded

---

## Next — PHASE 1: Design Tokens (2-3h)

After your approval of this teardown, I will:
1. Create `src/lib/tokens.ts` with B palette
2. Update `tailwind.config.ts` + `index.css` variables
3. Add `/design` preview page (shows all tokens, type scales, buttons)
4. Generate 16 new renders (Library, Bins, Clip, Search × light/dark × B tokens)
5. Push + Drive upload, `npm run check:bloat` still <600KB

> You chose: App Name `Clip Brain`, Moodboard `B`, Start `Research`. This doc is deliverable for that task. Next task will be PHASE 1.

**Reference Screenshots:** See `research-spike/moodboard-*.png` (390×844) — A/B/C side-by-side, B marked as CHOSEN.

