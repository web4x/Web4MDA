# F-E'' gate — Web4MDA 460d45ed (oopTester@WODA.prod, 2026-10-10)

The fix for F-E'' (1c07c7f6 / 9232ba42: F1 MECHANISM counted `NodeJSFile.link` CALLS while its named battery read the final store, which the prune had already cleaned — extra link calls whose links were written then pruned surfaced only as `1868 to be 1865`). 460d45ed (test-only) adds `TypeAudit.ghosts(called)` — the link calls whose path is not a link of the derived store — asserted EMPTY before the call count, plus an in-test failability case. Claim (oopPO): DANGLEXTRA now REDs by the 3 ghost path names.

**Result: CHECKED 3 / SKIPPED 0 / TOTAL 3 — 3 GREEN.** F-E'' is closed: DANGLEXTRA REDs F1 MECHANISM by the ghost paths before any count, and disabling `ghosts()` brings the unnamed count back — `ghosts()` is the namer.

## Method
The gitignored scratch clone `seediso` pinned to 460d45ed, product entry `node scripts/bootstrap.mjs test M1Catalog.test.ts ScenarioUnit.test.ts UnitReferencesInc2.test.ts` — the S4a seed scope, fixed before any result (90 tests). DANGLEXTRA copied VERBATIM from the O3 / F-E gates (the real `storeModel()` writes, for the unit named `Web4MDA`, one extra link `<name>.00000000-0000-4000-8000-000000000000` to a non-existent unit file; 6 copies, md5-proven). NOGHOST = the fix's own mechanism seeded: `ghosts()` returns `[]` (1 occurrence, md5-proven), together with DANGLEXTRA. One launch, modes in sequence, clone reset before each. Script and logs: `oopTester-fe2/s41.sh`, `oopTester-fe2/s41-<MODE>.log` in the gate scratch.

Collateral (expected, unchanged from the previous gates): DANGLEXTRA's src seed REDs the TypeScript-rendering test, the typed get(uuid) JSON, the `UnitReferencesInc2` src walk and its tsc reference test, and the O3 test's NoPrune control (`20 to be 18`).

## Results
| # | check | measured | verdict |
|---|---|---|---|
| 1 | **BASE** — unseeded | **90 / 90** | GREEN |
| 2 | **DANGLEXTRA** | F1 MECHANISM REDs FIRST BY NAME: **`link CALLS that are not a derived unit's type link (written then pruned): expected [ …(3) ] to deeply equal []`** listing **`type/Web4MDA/ClassModel/latest/Web4MDA.00000000-0000-4000-8000-000000000000.scenario.json`** and **`type/Web4MDA/ImportModel/latest/Web4MDA.00000000-0000-4000-8000-000000000000.scenario.json`** (twice — once per call); the count `1868 to be 1865` no longer appears | GREEN (claim verified) |
| 3 | **NOGHOST** — `ghosts()` -> `[]`, plus DANGLEXTRA | F1 falls back to **`the put path links through NodeJSFile.link, once per unit: expected 1868 to be 1865`**, and the fix's own failability case REDs **`RED by NAME, once per call: expected [] to deeply equal [ …(2) ]`** — so the name in check 2 comes from `ghosts()`, and its in-test seed is load-bearing | GREEN |

## Observations
- **F-E'' closed.** With F-D' / F-E' closed in 9232ba42, every finding of the F-C … F-E'' series is closed. Still open: **F-A** (derived walls for store-walking arms) — not exercised in this scope.

## Not run
Nothing on the ranked list.
