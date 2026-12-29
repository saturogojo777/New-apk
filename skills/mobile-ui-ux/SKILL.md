# SKILL: Mobile UI/UX — Design, Dark Mode & Motion

> Use for any UI, theme, layout, or animation work. Mobile-first, thumb-friendly,
> dark-mode correct. No desktop-only patterns.

## 1. Theme Tokens (Single Source of Truth)

- Define tokens once (CSS variables / Tailwind config). Never hard-code colors ad hoc.
- Dark canvas: `#14161A` · Dark surface: `#1C2230`.
- Secondary text: `#9AA4B2` or lighter — must pass **WCAG AA** contrast on both themes.
- Light theme mirrors the same tokens; every component must work in both.
- Test every screen in **light and dark** before calling it done.

## 2. Splash — No White/Cream Flash

- Single native splash via `@capacitor/splash-screen`.
- Ship `values-night/styles.xml` so the cold start is dark on dark devices.
- No web-only splash that flashes white before native splash appears.
- Verify cold start in light **and** dark (see `android-ci-qa` checklist).

## 3. Status Bar & Safe Area

- Set status-bar icon polarity explicitly per theme:
  `StatusBar.setStyle` / `SystemBars` — match the **installed Capacitor major**
  (check `package.json` first). Dark icons on light bg, light icons on dark bg.
- Opaque, sticky top scrim using `env(safe-area-inset-top)` so content never
  slides under the status bar or notch.
- Keep the scrim opaque — no translucent overlap that hurts contrast.

## 4. Layout & Touch Rules

- Filenames: full-width `truncate` / `line-clamp-1`. **Zero mid-word breaks.**
- Touch targets: **44dp minimum** on every interactive element.
- Hide the bottom tab bar inside active tool views; show it only on top-level tabs.
- Use **segmented controls** instead of native `<select>` dropdowns (ghosting, poor theming).
- Clip preview overlays with `overflow-hidden` so images/badges never bleed.

## 5. Motion Rules

- Press feedback: `120ms` scale to `0.97`, then release.
- Transitions: `260ms` with `cubic-bezier(0.22, 1, 0.36, 1)` (ease-out-expo).
- Loading: shimmer skeletons (not spinners-only) for lists and previews.
- Respect `prefers-reduced-motion`: disable scale/shimmer when set.

## 6. Shared Tool Flow Pages (Reuse, Don't Reinvent)

- `ProcessingProgressPage`: stepper, live `%`, ETA **after ≥2 steps**, Cancel button.
- `ResultSummaryPage`: `Open`, `Share`, `Save Again`, `Run Another Tool`.
- Every tool ends in one of these two pages. No bespoke progress/result screens.
