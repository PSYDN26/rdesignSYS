# 14 — Regression Test Results (`14-REGRESSION-TEST-RESULTS.md`)

> **Executed After Final UI/UX Refinement Commit**

| Suite | Command / Check | Result | Verified Details |
|---|---|---|---|
| **Static Linting (`oxlint`)** | `npm run lint` | **PASS** | `0 warnings, 0 errors` across 50 files (104 rules). |
| **Production Build (`vite`)** | `npm run build` | **PASS** | Built `dist/` cleanly (`2,154` modules, `1.44s`). |
| **Role Navigation Tests (8 Roles)** | Automated Node ESM verification against `navigation-config.json` & `ROLE_TAB_MAP` | **PASS** | All 8 roles pass: root `<= 5/7`, max submenu incl. Back `<= 6/7`, `0` missing authorized pages, `0` duplicate references, `0` unauthorized items. |
| **Navigation Security & Pruning** | Automated Node ESM negative tests | **PASS** | Empty unauthorized group pruned to `0` items; static `back` item in JSON rejected; route authorization and path reconstruction passed for every authorized page. |
| **Database SQL Validation** | Python static/FK/JSONB validator across `database/migrations/` + `database/seeds/` | **PASS** | `11` SQL files, `62` tables, `0` syntax/delimiter/FK-ordering/JSONB errors. |
| **Visual Baseline Comparison** | Playwright real Chromium capture (`1440×900` & `390×844`) | **PASS** | `18` BEFORE + `18` AFTER screenshots captured and inspected (`UI_REFINEMENT/screenshots/`). |
| **Scope Integrity Check** | Git diff audit | **PASS** | Zero modifications to `database/`, business calculations, `examMockData.js` data rules, `navigation-config.json`, or role permissions. |
