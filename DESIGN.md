# DESIGN.md — Exact Visual Blueprint (Record_2026-12-31-11-03-43 — 11 verified bugs, zero guesswork)

> Source: real Oppo phone screen-recording audit `Record_2026-12-31-11-03-43`. Every rule below is verbatim from that audit.
> All UI code must match these numbers exactly — never guess, never invent.

## 1. Colors (Dark Default)

- `--canvas: #0A0E14`
- `--surface: #151D28`
- `--surface-elevated: #1C2635`
- `--border: #243041`
- `--text-primary: #F1F5F9`
- `--text-secondary: #9AA4B2`
- `--text-muted: #64748B`
- `--accent-cyan: #00E0FF` (ONLY primary CTAs, active chips, active nav pill, seek/progress bars)
- `--accent-cyan-pressed: #00B8D4`
- `--accent-cyan-text: #0A0E14`
- `--accent-magenta: #FF3B9A` (ONLY tiny `NEW`/`CC` micro-badges `10px`)
- `--danger: #EF4444`

## 2. Colors (Light)

- `--canvas: #F7F8FA`
- `--surface: #FFFFFF`
- `--border: #E2E8F0`
- `--text-primary: #0F172A`
- `--text-secondary: #475569`
- `--accent-cyan: #0095B6`
- `--accent-cyan-text: #FFFFFF`

## 3. Safe Areas & Header

- Portrait `9:16` locked (landscape fullscreen ONLY inside `VideoPreviewPlayer`).
- Sticky top headers must be **100% opaque `var(--canvas)`** (NO translucent `backdrop-blur` cyan smear).
- Bottom tab bar `64px + env(safe-area-inset-bottom)`, opaque `#151D28`.
- Always add `pb-24` (`pb-28` with FAB) clearance.

## 4. Exact Component Sizes

- **Filter / Tag Chips:** `inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 h-9 px-4 rounded-full text-[13px]` inside `flex gap-2 overflow-x-auto no-scrollbar px-4` — NO fixed width, NO circular clipping, count badge **inside** the pill.
- **Primary/Secondary Buttons & Badges (`New Bin`, `Grant Access`, `Pick Folder`, `Recommended`):** `min-h-[44px] px-4 rounded-xl whitespace-nowrap shrink-0` (never wrap across 2 lines).
- **Floating `+` FAB:** `56×56px` `#00E0FF`, `right-4 bottom-20`, **HIDDEN when `clips.length === 0`**.
- **Empty State:** **ONE** centered card (`p-6 rounded-2xl bg-[#151D28] border border-[#243041]`) — never stack two empty cards.

## 5. Icons

- Bottom `Settings` tab = **Gear SVG** (never sun).
- `Add to Bin` / `Delete Bin` = **FolderIcon** (never trash).

## 6. Splash & App Icon

- `#0A0E14` dark background with transparent vector mark (no harsh white square box).
- Hide splash via `requestAnimationFrame` after first React paint to remove the 2-second black gap.

## 7. Banned Dev Text (NEVER render in visible JSX)

NEVER render these strings in visible UI:

- `3-col • virtualized • FTS5`
- `toggle permission gate demo`
- `clean truncated filenames, no mid-word breaks`
- `Pull to refresh to rescan • shimmer skeleton respects prefers-reduced-motion • 9:16 portrait lock`
- `2-col studio • FolderIcon never trash • neutral borders`
- `Bins 10 & 11 • FolderIcon never trash • subtle borders • 44dp+ • Haptic medium on delete`
- `NO MANAGE_ALL_FILES`
- `uses hapticMedium()`
- `Directory.Data/...`
- `Sandbox note:`
- `mock PCM`
- `mock sherpa-onnx`
- `"Not granted on web"` (only allow when `!Capacitor.isNativePlatform()`)

