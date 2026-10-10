# O3 PRUNE + O1 gate — Web4MDA 38fea371 (oopTester@WODA.prod, 2026-10-10)

The fix for S3.3 O3 (regeneration never pruned stale units) and O1 (a count assert masks a name): `ScenarioIndex.prune(units)` removes every stored unit and type link not derived (a `.gitkeep` is never pruned), `M1Catalog.store()` derives once, puts, prunes against the SAME list; the O3 gate names what is stale; `STORE_CPU_BUDGET` re-derived 2 -> 5 and `STORE_CPU_FLOOR` 0.25 -> 0.55.

**Result: CHECKED 7 / SKIPPED 0 / TOTAL 7 — 6 GREEN + 1 FINDING.** O3 is closed: a non-pruning store, a store that keeps stale type links and a prune that deletes `.gitkeep` all RED BY NAME; the raised budget still REDs a slower store by name; the new floor REDs a zeroed instrument by name. **F-E (new):** O1's "name before the count" holds INSIDE the O3 gate but NOT in the put-path gate (F1 MECHANISM): extra dangling links are caught only by a link COUNT.

## Method
The gitignored scratch clone `seediso` pinned to 38fea371, product entry `node scripts/bootstrap.mjs test M1Catalog.test.ts UnitReferencesInc2.test.ts` — the two test files 38fea371 touched; scope fixed before any result (74 tests). Every seed hits the REAL production code (the commit's own `NoPrune` seed lives inside the test, a mocked mechanism): perl over every generated copy of the located line (`.test.ts`, spec, verdicts, `.md` and `*Definition.ts` excluded, so no Definition string literal is touched), each copy proven changed (md5) before a run counts. Each mode run ALONE (CPU guards). Script and logs: `oopTester-o3/s37.sh`, `oopTester-o3/s37-<MODE>.log` in the gate scratch.

Collateral in every seeded run (expected, not findings): seeding src REDs "the TypeScript rendering is the components' own src", "every get(uuid) answers the TYPED ClassModel … same JSON" and the tsc reference test; DANGLEXTRA's extra `.link(` also REDs the exact-allowance link-API scan (one per seeded copy) — that scan doing its job.

## Results
| # | check | measured | verdict |
|---|---|---|---|
| 1 | **BASE** — unseeded | **74 / 74** | GREEN |
| 2 | **NOPRUNE** — the real `prune()` returns `[]` (9 copies) | RED by name: **`O3: nothing stale: expected [ …(18) ] to deeply equal []`** (the 18 stale paths listed); DOUBLE-MINT RED by name **`ONE link per class name — the 1st run's were pruned (O3)`** (212 vs 106 names) | GREEN |
| 3 | **PRUNELINKS** — the real `prune()` keeps stale type/ links, units still pruned (6 copies) | RED by name: **`O3: nothing stale: expected [ …(9) ] to deeply equal []`** (the end's 9 links listed); DOUBLE-MINT RED by name | GREEN |
| 4 | **GITKEEP** — the real `isUnitFile()` also matches `.gitkeep` (6 copies) | RED by name: **`.gitkeep survives: expected false to be true`** | GREEN |
| 5 | **SLOWSTORE** — `prune()` +4 CPU-s (9 copies) | RED by name: **`STORE 2nd store() of the whole catalog SPEED: burned 6.80 CPU-s > budget 5 CPU-s`** and **`STORE FIRST store() … burned 7.02 CPU-s > budget 4 CPU-s`** (+ collateral wall REDs) | GREEN |
| 6 | **VACFLOOR** — SLOWSTORE + the real `OwnCpu.reading()` ZEROED | RED by name: **`STORE 2nd store() of the whole catalog SPEED INSTRUMENT: measured 0.00 CPU-s < floor 0.55 CPU-s`** (+ FIRST store floor 0.45, get(uuid) floor 0.7, F-B self-check `expected 0 to be greater than 0.2`) | GREEN |
| 7 | **DANGLEXTRA** — the real `storeModel()` writes, for the unit named `Web4MDA`, one extra well-formed link `<name>.00000000-0000-4000-8000-000000000000` to a unit file that does not exist (6 copies) | F1 MECHANISM RED **by COUNT only**: **`the put path links through NodeJSFile.link, once per unit: expected 1868 to be 1865`** — the test's `dangling()` assert comes after the count and never ran; the O3 gate's in-test control also REDs by a count (`expected 20 to be 18`) | **FINDING F-E** |

## Observations
- **F-E — O1 is not applied to the put-path gate.** In F1 MECHANISM the link COUNT precedes `dangling()` (measured: three extra dangling links surface only as `1868 to be 1865`, unnamed). O1 IS honoured inside the O3 gate (stale paths listed before any count — checks 2, 3). Fix: assert `dangling()` (and the bijection by name) before the count in every store gate that counts links.
- **Not exercised:** the live-store R7b test (`… 0 dangling … BIJECTION holds BOTH ways`) passed under DANGLEXTRA because it reads the COMMITTED store, which no seeded run regenerates; its source order (count before `dangling()`) is the same pattern but is not measured here.
- **F-A (carried):** under SLOWSTORE / VACFLOOR `R7b — a 2nd store() changes NOTHING in type/` timed out at 8501 ms — the derived-wall fix for every store-walking arm is still open.

## Not run
Nothing on the ranked list.
