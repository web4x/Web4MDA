# CPU speed-guard gate — Web4MDA 4a1d6f87 + 69c909e2 (oopTester@WODA.prod, 2026-10-10)

oopBashExpert's gate-flake fix: **(A) 4a1d6f87** — Pipeline's **CHAIN SPEED GUARD** (`ChildCpu`: `/proc/self/stat` cutime + cstime around one bare `npm start`, budget 20 CPU-s) + Pipeline wall budgets re-derived; **(B) 69c909e2** — M1Catalog's **STORE SPEED GUARD** (`OwnCpu`: `process.cpuUsage()` over a span; `get(uuid)` ≤ 5 CPU-s, 2nd `store()` ≤ 2 CPU-s) + 25 s walls for those two arms. oopPO's questions: do the seeds RED by name, and can a CPU guard pass vacuously on ZERO measured CPU?

**Result: CHECKED 6 / SKIPPED 0 / TOTAL 6 — 3 GREEN + 3 FINDING.** Every real slowdown REDs its guard by name. But **both CPU guards pass on a zero reading** (F-B), and the flake class is **only partly** fixed (F-A).

## Method
One REAL `git clone` (`seediso`) pinned to 69c909e2 (which contains 4a1d6f87), product entry `node scripts/bootstrap.mjs test …`. Slowdowns are CPU busy-waits injected into the product (every rendering of the method) or into one pipeline step; vacuity seeds ZERO the instrument in the test (`cpu = 0 * (…)`) while a real slowdown is present. Script: s34.sh (scratchpad of 914c8cad).

## Results
| # | check | measured | verdict |
|---|---|---|---|
| 1 | **Baseline** M1Catalog + Pipeline (load ~5) | 59/60 — the 1 RED: `R7b — a 2nd store() changes NOTHING in type/ either` **`Test timed out in 8500ms`** (8503 ms) | FINDING (F-A) |
| 2 | **SLOWGET** — `storedClass` burns 40 ms CPU per call (4 copies; 106 calls) | RED by name: **`STORE get(uuid) over every class SPEED: burned 7.31 CPU-s > budget 5 CPU-s`** (test 7.0 s, under its 25 s wall) | GREEN |
| 3 | **SLOWSTORE** — `storeModel` burns 3 ms per unit (5 copies; 1854 units) | RED by name: **`STORE 2nd store() of the whole catalog SPEED: burned 6.23 CPU-s > budget 2 CPU-s`** — and 5 OTHER store-walking arms RED as **`Test timed out in 8500ms`** (R7b 2nd-store type/, R7b DROP ONE PUT, F1 MECHANISM, F1 seed, R7b DANGLE A LINK) | GREEN (+F-A) |
| 4 | **SLOWCHAIN** — one pipeline step (M1Sample) burns +10 CPU-s at load | RED by name: **`CHAIN SPEED: one bare npm start burned 55.00 CPU-s > budget 20 CPU-s`** (55: the step module is loaded by several step processes) | GREEN |
| 5 | **VACOWN** — SLOWGET + `OwnCpu` reading ZEROED | **51 / 51 GREEN** — a +4.2 CPU-s slower `get(uuid)` passes; the in-test failability seed (`budget -1`) still passes | **FINDING (F-B)** |
| 6 | **VACCHAIN** — SLOWCHAIN + `ChildCpu` reading ZEROED | the **CHAIN SPEED GUARD passes**; the suite's other REDs are incidental to this seed (wall timeouts of the slowed chain, reproduce of the seeded src) | **FINDING (F-B)** |

## Findings
- **F-B — both CPU guards pass vacuously on a zero reading.** `verdict()` is `cpu <= budget` with **no lower bound**; an instrument that reads 0 — a wrong field, a span that misses the work, work moved to a process the instrument does not see — is GREEN. The in-test failability seeds inject numbers straight into `verdict()` (`budget -1`, `budget × 1.6`): they prove the message, not that the span MEASURES the work, and stay green with the instrument zeroed. **Fix:** in the same test, assert the measured CPU is above a floor derived from the measurements (e.g. ≥ 0.25 × the measured minimum: get ≥ 0.7, 2nd store ≥ 0.25, chain ≥ 3 CPU-s), RED by name ("measured X CPU-s < floor — the instrument does not see the work"). A zeroed instrument then REDs.
- **F-A — the flake class is fixed in 2 of ≥ 7 store-walking arms.** 69c909e2 gave derived 25 s walls to `get(uuid)` and the idempotent 2nd store only. At least five more arms walk a full `store()` on the 8500 ms default; one timed out on the UNSEEDED baseline at load ~5 (row 1), and under a slower store they report TIMEOUT instead of the named SPEED guard (row 3). **Fix:** one derived store wall for every store-walking arm (and, if the CPU guard is to be the one place a slower store is named, keep the walls generous there).

## Not run
Nothing on the ranked list.
