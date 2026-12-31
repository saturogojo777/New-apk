# AGENTS.md — Always-On Project Rules

> Read this file first, every session. Then read the matching `skills/*/SKILL.md`
> before starting any task. These rules override ad-hoc choices.

## 1. Project Goal

- **100% offline, on-device Android APK.** No cloud, no accounts, no telemetry.
- Stack: **Capacitor + React + TypeScript + Tailwind CSS**.
- **Zero cloud uploads. Zero paid APIs.** All processing happens on the device.
- If a feature needs network or a paid service, stop and propose an offline alternative.

## 2. Hard License / Security Rules

- Allowed licenses **ONLY**: MIT, Apache-2.0, ISC, BSD-3-Clause, OFL-1.1.
- **Never install GPL/AGPL packages** (e.g. `mupdf.js`) or flagged packages
  (e.g. `pdf-lib-enhanced`) — even if they are convenient or faster.
- Before adding any dependency: check its license, transitive deps, and
  whether it phones home. When in doubt, do not install it.
- Never commit secrets, API keys, signing keys, or keystores.

## 3. Version Discipline

- **Always check `package.json` for installed major versions before writing
  plugin APIs.** Do not assume latest docs match the installed version.
- Pin majors deliberately. Note breaking changes in the PR description.
- Prefer small, reviewable diffs over large refactors.

## 4. Work in Small PR Phases

- One phase = one PR = one reviewable slice (scaffold, one tool, one fix).
- After **every** phase, run all three and fix failures before moving on:

  ```bash
  npm test
  npx tsc --noEmit
  npm run build
  ```

- Do not batch unrelated features into a single phase.

## 5. Honest Reporting Rule

- Clearly separate **what passed inside this sandbox** (unit tests, type-check,
  web build, browser renders) from **what still requires real Android
  device verification** (cold start, status bar, large files, share/open).
- **Never fake device screenshots.** Label every image honestly:
  `browser render` vs. `real device` vs. `emulator`.
- If something was not tested, say so explicitly. No silent assumptions.

## 6. Skills — Read Before You Act

- Before starting any task, read the matching file under `skills/`:

  | Task type | Read first |
  |---|---|
  | UI, theme, motion, layout | `skills/mobile-ui-ux/SKILL.md` |
  | Performance, memory, storage, workers | `skills/perf-memory/SKILL.md` |
  | Tests, CI, APK build, QA | `skills/android-ci-qa/SKILL.md` |

- If a task spans skills, read all matching files before writing code.
- Follow the playbooks as defaults; deviate only with a written reason in the PR.

## 7. Design & Audit Rules (Record_2026-12-31-11-03-43 — 11 verified bugs, zero guesswork)

- Always read `DESIGN.md` before writing UI code; follow exact numbers verbatim — never guess.
- **One screen, one PR** — never redesign the whole app at once.
- **NO fake mocks on native Android:** no fake `Indexing 42/100` timers, no fake `Add to Bin 3` when `clips.length === 0`, no fake `42 MB / 200 MB` numbers, no dead `Open demo bin →` button leading to `Bin not found`. Gate web fallbacks behind `!Capacitor.isNativePlatform()`.
- **Real Permissions:** wire `READ_MEDIA_VIDEO` (API 33+) / `READ_EXTERNAL_STORAGE` (API ≤32) + SAF `ACTION_OPEN_DOCUMENT_TREE` on `Grant Access` / `Pick Folder`. Never request `MANAGE_EXTERNAL_STORAGE`.
- Keep zero GPL/AGPL (`check:licenses`), `check:bloat < 600 KB`, `abiFilters 'arm64-v8a'`, Drive files strictly **≤ 9 MB**, and honest CI vs real-phone reporting.
