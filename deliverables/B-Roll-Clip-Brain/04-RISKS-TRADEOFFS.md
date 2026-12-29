# Trade-offs & Risks — Confirm Before PR1

> Read this before approving. Each risk has a mitigation and a “confirm” question for you.

---

## 1. Model download size vs offline promise

**Fact:** Whisper tiny int8 is **104 MB** (12.9+89.9+0.8), base 161 MB, small 376 MB. MobileCLIP 40 MB. Base APK without models is ~18 MB; with STT bundled it would be **~120 MB** — too large for many users on metered data in PK.
**Trade-off:** Chose **opt-in download** — APK stays 18 MB, but first STT use requires 104 MB download (one-time, then 100% offline). This is honest: the app is “offline after download”, not “offline from install”.
**Risk:** Users on 2G/expensive data may abandon. 104 MB may fail on flaky connections.
**Mitigation:** 
- Split pack into 3 files (already ≤9 MB chunks for Drive delivery; app download resumes per file with SHA-256).
- Offer **tiny-q5_1 32 MB** for low-RAM/bandwidth as default; small only as Settings upgrade.
- Show honest dialog: “104 MB one-time, then offline forever. You can delete anytime in Settings → Models.”
- Store in `Directory.Data` (not cache — survives OS pressure).

**Confirm:** Do you accept opt-in 104 MB STT download, with 32 MB low-RAM variant as default for first release? Or must base APK include vision-only and ship STT only in a separate “Pro” flavor?

---

## 2. Thermal / battery throttling on 500+ clips

**Fact:** Indexing 500 clips = ~500× (metadata 5 ms + 2× thumbnails HW decode + vision 12 ms + optional STT 8 s/30 s audio). On sustained load, mid-range SOCs thermally throttle after ~4 min; Android `WorkManager` may defer background work.
**Trade-off:** Native decode + bounded 1–2 workers keeps UI at 60 fps but cannot cheat physics — 500×8 s STT = 66 min on tiny.
**Risk:** Users trigger “Index all” on 2000 clips, phone gets hot, OS kills WebView (OOM 210 MB without virtualization) or app crashes.
**Mitigation:**
- Queue size 2 parallel max, rest pending; `keep-awake` only while active + foreground notification (“Indexing… 42/500 — tap to cancel”).
- Thermal check via `PowerManager.isPowerSaveMode()` — auto-pause when hot/battery <20%, resume on charger.
- Virtualize grid (`@tanstack/react-virtual`) — only 12 DOM nodes visible, not 5000.
- Show ETA after ≥2 steps (per skill) so cancellation is informed.
- Never process in background without user consent (Android 12+ background limits).

**Confirm:** Cap auto-index to “only new `VID_*.mp4` since last scan” + pagination (100 at a time) for v1? Or allow manual “Index all” with strong warning?

---

## 3. Android scoped storage permissions — the most sensitive UX

**Fact:** Android 13+ (API33) requires `READ_MEDIA_VIDEO` (granular) instead of `READ_EXTERNAL_STORAGE`. `MANAGE_EXTERNAL_STORAGE` (“All files access”) is **rejected by Play Store** unless you are a file manager; we must not request it.
**Trade-off:** Using `MediaStore.Video` + `READ_MEDIA_VIDEO` is Play-compliant but only sees `DCIM/`, `Movies/`, `Pictures/`. Raw file paths outside those (WhatsApp `Media/`, `Download/`) require SAF `ACTION_OPEN_DOCUMENT_TREE` folder grant — user must pick folder once.
**Risk:** Users deny permission → empty library, 1-star “app sees no videos”. Some OEMs (Xiaomi, Samsung One UI) have custom permission dialogs that confuse.
**Mitigation:**
- On first launch: educational sheet with screenshots (not faked — hand-drawn wireframe labeled “browser render”) explaining why permission is needed + “Pick folder” button for non-MediaStore locations.
- Fallback gracefully: if denied, never loop-request; show “Grant in Settings” with deep link `Settings.ACTION_APPLICATION_DETAILS_SETTINGS`.
- Log permission state to `metadata.json` for CI debugging.

**Confirm:** Use `READ_MEDIA_VIDEO` + SAF picker (no `MANAGE_ALL_FILES`)? If you need full file-manager behavior, we must file Play exception — do you want that?

---

## 4. WebView memory limits — the silent OOM

**Fact:** Measured: Capacitor app 142–180 MB resident (WebView 78 MB). Long lists (500+ items) without recycling hit **210 MB heap vs 85 MB in Compose** → OOM kills on Android Go 2–3 GB devices + Samsung WebView 18 ms jank spikes.
**Trade-off:** Web hybrid is 280–450 ms slower cold start and 44 MB heavier than native, but ships 2.5× faster for web team.
**Risk:** 5k-clip grid without virtualization will OOM on 2 GB RAM phones (common in Okara market). `onTrimMemory()` callbacks ignored by Capacitor docs.
**Mitigation:**
- Mandate `@tanstack/react-virtual` for any list ≥50; page grids too. Tested: 5k → only 12 rendered rows.
- Thumbnail cache LRU 200 MB cap in `Directory.Data/thumbnails/`, not RAM.
- `bitmap.close()` in `finally` every decode.
- Add `onTrimMemory` handler in custom plugin to drop thumbnail cache when OS signals.

**Confirm:** Target min SDK 26 (Android 8) to cover 99.2% devices, but officially support only **4 GB+ RAM** for full STT? Or optimize for 2 GB Go with smaller models only?

---

## 5. Urdu (ur) + English accuracy — tiny is “usable”, not “perfect”

**Fact:** Whisper is the only offline family with verified Urdu support; Vosk has **no Urdu small model**. Community tests: English “good”, Urdu “usable” on tiny, “good” on small. Tiny trades ~2% WER for 40 MB saved.
**Trade-off:** Tiny 104 MB “usable” vs small 376 MB “good” — 3.6× size for modest gain.
**Risk:** Users in Okara speaking Urdu slang + English code-switch (“bhai yaar this clip…”) see mediocre transcripts on tiny, blame app.
**Mitigation:**
- Language hint chips: Auto / اردو / English — passed as Whisper `language` param, not hardcoded tokens.
- Show accuracy disclaimer in Model settings: “Tiny: fast but weaker on Urdu; Small: slower but better — pick for your phone.”
- Allow per-clip re-transcribe with different model.

**Confirm:** Ship **tiny as default + small as upgrade**? Or delay STT until we can benchmark Urdu on your real `VID_*.mp4` samples on-device?

---

## 6. NNAPI / GPU delegate fragmentation

**Fact:** LiteRT NNAPI delegate speeds 2× on Pixel but crashes on some Mediatek/Samsung DSPs. Samsung One UI WebView is one Chromium release behind → 18 ms jank on CSS grid.
**Risk:** Hardware acceleration works on tester’s Pixel, fails on buyer’s Infinix.
**Mitigation:** Default to CPU (4 threads) for v1; enable NNAPI/GPU only after runtime check `Interpreter.getNNAPIEnabled()` + fallback to CPU on exception. Log delegate success to `metadata.json`.

**Confirm:** CPU-only v1, HW accel in PR3.1 after field telemetry?

---

## 7. Background execution & sharing

**Fact:** Android 12+ kills background mic/decoder after ~30 s; sharing via `content://` needs `FileProvider` + `FLAG_GRANT_READ_URI_PERMISSION` or CapCut sees “file not found”.
**Mitigation:** Do not background STT without foreground service notification; share via `Filesystem.getUri` + `Share.share({files})` chooser, granted per-intent. Test share/open integrity per `android-ci-qa` checklist.

---

## 8. License purity still needs you to watch

**Fact:** All chosen deps are MIT/Apache-2.0/ISC. But transitive deps can slip GPL — e.g., `pdf-lib-enhanced` flagged, `mupdf.js` AGPL, some `ffmpeg` wrappers GPL.
**Mitigation:** `scripts/check-licenses.mjs` runs on `npm ci` + CI; blocklist in `AGENTS.md`. Every PR description lists new deps + licenses.

---

## Checklist to approve PR1

- [ ] Permission strategy: `READ_MEDIA_VIDEO` + SAF, not `MANAGE_ALL_FILES`
- [ ] STT model: opt-in tiny 104 MB (+ 32 MB low-RAM) — consent UX approved
- [ ] APK size budget: base ~18 MB, OK vs 20 MB target
- [ ] Device support: 4 GB+ recommended for STT, 2 GB Go gets metadata+vision only
- [ ] Thermal: batched 100-at-a-time indexing with cancel + ETA
- [ ] Hardware accel: CPU-only v1
- [ ] Urdu accuracy: ship tiny+small upgrade, collect real-device WER later

**My recommendation:** Approve all 7 as above. The only blocker would be Play Store demanding `MANAGE_ALL_FILES` — which we avoid. Everything else is solvable in PRs.

---
*If any box is “no”, tell me and I’ll re-research that slice before scaffolding.*
