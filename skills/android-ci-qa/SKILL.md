# SKILL: Android CI & QA — Testing & APK CI

> Use for tests, CI, APK builds, and QA. Sandbox/browser results are never
> a substitute for real-device verification — label everything honestly.

## 1. Unit Tests (Vitest)

- Cover core logic, **range parsers**, **bloat/size regressions**, and **storage schemas**.
- Tests must run offline: `npm test`. No network, no paid APIs.
- Add a test with every bug fix. Keep tests fast and deterministic.

## 2. Browser Renders (Playwright)

- Playwright mobile-viewport renders at **`390×844`**, in **light and dark**.
- Label every screenshot clearly as a **browser render** — never as a device shot.
- Use renders for layout/theme regression, not for native behavior claims.

## 3. GitHub Actions

- **On `push`**: build APK + run unit tests.
- **On `pull_request` / `workflow_dispatch`**: KVM Android Emulator +
  **Maestro CLI** smoke tests + `adb logcat -d` + screenshots + `metadata.json` artifacts.
- Keep workflows pinned and minimal; cache deps; fail fast on test/type errors.
- Artifacts must include logs and screenshots so failures are debuggable.

## 4. Real-Phone QA Checklist (Manual, Required)

- [ ] Cold start in **light and dark** (no white/cream flash)
- [ ] Status-bar contrast & icon polarity correct in both themes
- [ ] Large-file stress test (biggest realistic input, no OOM/crash)
- [ ] Share/open output integrity (file opens correctly in target app)
- [ ] Back-button navigation (system back + in-app back, no dead ends)

## 5. Reporting

- In every PR/summary, separate: **passed in sandbox** vs. **needs real device**.
- Attach `metadata.json` + logcat + screenshots from CI runs.
- Never fake device screenshots. If QA was not run, say so.
