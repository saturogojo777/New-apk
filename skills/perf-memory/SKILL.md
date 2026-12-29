# SKILL: Perf & Memory — Speed, Storage & Reliability

> Use for any processing, storage, list, or long-running job work.
> Goal: smooth UI on mid-range Android, no OOM kills, no lost files.

## 1. Keep the Main Thread Free

- Heavy processing runs **off the main thread** in bounded Web Workers (**1–2 workers max**).
- Never block the UI thread with image/PDF/OCR work — chunk or worker it.
- Immediately dispose `createImageBitmap` results: call `bitmap.close()` in `finally`.
- Terminate or reuse workers deliberately; do not leak one per job.

## 2. Lazy-Load Heavy Assets

- Lazy-load large WASM/assets (e.g. `qpdf-wasm`, OCR models) **only when the tool opens**.
- No WASM/model bytes in the initial bundle or on app start.
- Show a skeleton/progress state while the asset loads (see `mobile-ui-ux`).

## 3. Persistent Storage — Two Layers

- **Binary outputs** → `@capacitor/filesystem` on `Directory.Data`.
- **Metadata / job history** → IndexedDB via `idb`.
- **Never rely on volatile RAM alone** for outputs or history — survive app kill/restart.
- Version the IndexedDB schema; add migration + schema tests (see `android-ci-qa`).

## 4. Lists & Grids

- **Virtualize 50+ item lists and page grids** with `@tanstack/react-virtual`.
- Debounce search input (**150–200ms**) before filtering.
- **Preserve scroll position** across tool navigation (save/restore per route).

## 5. Reliability

- Wrap **every tool in a React Error Boundary** — one tool crash must not kill the app.
- Prevent sleep on long jobs with `@capacitor-community/keep-awake`.
- Optional: foreground notification on Android for long jobs (user-visible, cancellable).
- Surface errors as actionable messages + retry; never a blank screen.

## 6. Checklist Before Shipping a Tool

- [ ] Worker-bounded, bitmaps closed, no main-thread jank
- [ ] WASM/assets lazy-loaded on tool open
- [ ] Output on filesystem, metadata in IndexedDB
- [ ] Lists virtualized, search debounced, scroll preserved
- [ ] Error Boundary + keep-awake wired
