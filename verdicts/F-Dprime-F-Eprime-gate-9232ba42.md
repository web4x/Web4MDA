# F-D' + F-E' gate — Web4MDA 9232ba42 (oopTester@WODA.prod, 2026-10-10)

The fix for two findings of my previous gates: **F-D'** (8c4838d2: the link test's non-vacuity count ran before its named checks) and **F-E'** (1c07c7f6: the derived `CountAfterName` gate did not recognise comparison asserts, so it could not see F-D'). 9232ba42 (test-only) widens `CountAfterName`'s count matcher to `toBeGreaterThan` / `toBeGreaterThanOrEqual` / `toBeLessThan` / `toBeLessThanOrEqual`, moves the 3 comparison counts it then finds (including line 758) after their named checks, and adds 4 comparison seeds to the gate's own failability test. Claim (oopPO): the widened gate finds 3 real offenders including 758, all moved; my 758 control must now be named.

**Result: CHECKED 6 / SKIPPED 0 / TOTAL 6 — 5 GREEN + 1 CARRIED.** F-D' and F-E' are closed: the widened gate names the 3 offenders on the pre-fix text and none on 9232ba42; un-widening it loses exactly its 4 comparison seeds; an owners-only store now REDs the link test BY NAME. **F-E''** (1c07c7f6: extra link CALLS pruned before any named check surface only as `1868 to be 1865`) is not in this commit's scope and is measured unchanged.

## Method
Static half: 9232ba42's REAL `CountAfterName` class extracted VERBATIM (`M1Catalog.test.ts` lines 1378-1480, only `export` prepended), applied by the same 5-line runner as the 1c07c7f6 gate to every `*.test.ts` under `EAMD.ucp` (98 files, test `gen` dirs excluded as the gate does) at bb1682e9, 1c07c7f6 and 9232ba42, plus my 758 control. Runtime half: the gitignored scratch clone `seediso` pinned to 9232ba42, product entry `node scripts/bootstrap.mjs test M1Catalog.test.ts ScenarioUnit.test.ts UnitReferencesInc2.test.ts` — the S4a seed scope, fixed before any result (89 tests). Seeds: NOPARTLINK and DANGLEXTRA copied VERBATIM from the previous gates; **UNWIDEN** = the gate's own mechanism seeded — the widened matcher in the real `M1Catalog.test.ts` reverted to `(toBe|toHaveLength)` (1 occurrence, md5-proven). One launch, modes one at a time, clone reset before each and verified clean after; load 0.99 at launch. Script, extract and logs: `oopTester-fd2/s40.sh`, `oopTester-fd2/CountAfterName.extract.ts`, `oopTester-fd2/s40-<MODE>.log` in the gate scratch.

Collateral (expected, as in the previous gates): NOPARTLINK edits the generator — "the TypeScript rendering is the components' own src" (`ScenarioIndex`) and the `UnitReferencesInc2` src walk RED; DANGLEXTRA's src seed REDs the same two, the tsc reference test and the typed get(uuid) JSON, and the O3 test's NoPrune control (`20 to be 18`).

## Results
| # | check | measured | verdict |
|---|---|---|---|
| 1 | **CLAIM / MY 758 CONTROL** — 9232ba42's `CountAfterName` over all 98 test files of **1c07c7f6** (unmodified) | **3 offenders named by title**: `R7b + S4 (a) — EVERY unit …` (the line-758 `toBeGreaterThan` count — now NAMED as committed, no `toBe` rewrite needed), `S3.2 (a) NO EMBEDDED UNIT …`, `S3.2 (b) OWNER RESOLVES …`. (Consistency: on bb1682e9 it names 9 = the 6 of the 1c07c7f6 gate + these 3; on my edited control file, 3.) | GREEN (claim verified) |
| 2 | **FIXED** — the same gate over all 98 test files of **9232ba42** | **0 offenders** | GREEN |
| 3 | **BASE** — unseeded | **89 / 89** | GREEN |
| 4 | **UNWIDEN** — the gate's matcher reverted to `(toBe|toHaveLength)` | the gate's failability test REDs (line 1562): **`expected [ 'RED count first', …(2) ] to deeply equal [ 'RED count first', …(6) ]`** — 3 fixtures still caught, 7 expected: exactly the **4 comparison seeds are lost**, so they depend on the widening (not decoration); 88 / 89 | GREEN |
| 5 | **NOPARTLINK** — owners-only links (6 + 6 copies, `type/` regenerated: 3518 files) | `R7b + S4 (a)` now REDs FIRST BY NAME: **`the named checks (outsideType, absolute, dangling, withoutTargetUuid, misnamed, multiLinked, unlinkedFiles, unlinked): expected { unlinkedFiles: [ …(1759) ] }`** — was `non-vacuous: the parts are linked too: expected 106 to be greater than 106` at 8c4838d2 and 1c07c7f6. **0** "to be greater than" messages in the whole run; all 6 non-collateral REDs are named checks | GREEN (F-D' closed) |
| 6 | **DANGLEXTRA** — regression check of F-E'' (out of this commit's scope) | unchanged: F1 MECHANISM **`the put path links through NodeJSFile.link, once per unit: expected 1868 to be 1865`**, same collateral set as at 1c07c7f6 | CARRIED (F-E'' open) |

## Observations
- **F-D' / F-E' closed.** The pattern gate now sees comparison counts (checks 1, 2), its comparison seeds are load-bearing (check 4), and the runtime defect it was meant to prevent is gone (check 5).
- **F-E'' (carried, open):** F1 MECHANISM counts link CALLS while its named battery reads the final store, which the prune has already cleaned — extra calls are named by nothing. Fix (unchanged): name the spy calls whose type path is not a derived unit's, before the call count.
- **Not exercised:** F-A (derived walls for store-walking arms) — no slowdown run in this scope.

## Not run
Nothing on the ranked list.
