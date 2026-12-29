# B-Roll Clip Brain — Research Deliverables
**Project:** 100% Offline Android B-Roll & Clip Brain APK  
**Tagline:** “Ctrl+F for a creator's phone video gallery” — zero cloud uploads, zero paid APIs, zero ads, zero GPL/AGPL  
**Stack:** Capacitor + React + TypeScript + Tailwind CSS  
**Date:** 2026-12-29 (Asia/Karachi)  
**Branch:** `arena/5fc5157f-new-apk` from `329760da6`  
**Drive folder:** https://drive.google.com/drive/folders/17T1GwV42hsbV-Ma-4hT9Mxd-7FE1ChU8  
**Local mirror:** `deliverables/B-Roll-Clip-Brain/` (all files ≤9 MB, verified)

## Files in this bundle
| # | File | Purpose | Size |
|---|------|---------|------|
| 0 | `00-RESEARCH-VERDICT.md` | Concise verdict + full tech stack + licenses (main deliverable) | ~18 KB |
| 1 | `01-COMPARISON-TABLES.md` | 5 deep comparison tables with benchmarks & sources | ~22 KB |
| 2 | `02-FOLDER-STRUCTURE.md` | Proposed folder structure with rationale per directory | ~10 KB |
| 3 | `03-PR-ROADMAP.md` | 5-phase PR roadmap with acceptance criteria & CI gates | ~16 KB |
| 4 | `04-RISKS-TRADEOFFS.md` | Trade-offs, risks, and confirm-before-PR1 checklist | ~14 KB |
| - | `README.md` | This index | ~2 KB |

**Total bundle:** 6 files, all <9 MB. No file was split because none exceeds the limit.
**Honest reporting:** All research is sandbox browser-verified (web search + docs). No APK built, no real-device verification yet — see `android-ci-qa` checklist in each PR.

## How to use before PR 1
1. Read `AGENTS.md` (root) + all three `skills/` playbooks.
2. Confirm risks in `04-RISKS-TRADEOFFS.md` (especially scoped-storage permission strategy and model-download UX).
3. Approve the verdict. Only then scaffold `package.json` per `00-RESEARCH-VERDICT.md` §6.

## License rule (from AGENTS.md)
Allowed ONLY: MIT, Apache-2.0, ISC, BSD-3-Clause, OFL-1.1. Never install GPL/AGPL (e.g. `mupdf.js`) or flagged `pdf-lib-enhanced`. Every dependency below is verified.

---
*Generated offline-first — no secrets, no cloud processing.*
