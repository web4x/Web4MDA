# F-B floor gate — Web4MDA 4fe7ab4b (oopTester@WODA.prod, 2026-10-10)

oopBashExpert's fix for F-B (CPU-speed-guards verdict 11ae877d): both CPU speed guards get a **FLOOR** (0.25 × the measured minimum: `get(uuid)` 0.7, FIRST `store()` 0.45, 2nd `store()` 0.25, chain 3 CPU-s), so a reading under it REDs by name (`SPEED INSTRUMENT: measured X CPU-s < floor Y CPU-s — the span measured NOTHING`), plus in-test seeds `ZeroedOwnCpu` / `ZeroedChildCpu`. oopPO's question: with the REAL instrument zeroed and a real slowdown present, does the guard now RED by name?

**Result: CHECKED 6 / SKIPPED 0 / TOTAL 6 — 6 GREEN.** F-B is closed: a zeroed instrument REDs by name on every guard; the budget side still REDs a slower get/store/chain by name; a zero floor REDs the fix's own guard. F-A (8500 ms walls) is still open (one arm, row 2).

## Method
The gitignored scratch clone `seediso` pinned to 4fe7ab4b, product entry `node scripts/bootstrap.mjs test M1Catalog.test.ts Pipeline.test.ts` (the two files that hold the CPU guards; 63 tests), each seed run ALONE on the machine. Vacuity seeds zero the instrument the guards really use — `OwnCpu.reading()` (`return 0 * (…)`) and `ChildCpu`'s `/proc` stat sum — never the tests' own `Zeroed*` subclasses. Slowdowns are CPU busy-waits: `storedClass` +40 ms per call (4 copies), one pipeline step +10 CPU-s. Script `s36.sh` in the same scratch folder as the clone.

## Results
| # | check | measured | verdict |
|---|---|---|---|
| 1 | **BASE** — unseeded | **63 / 63** | GREEN |
| 2 | **VACOWN** — SLOWGET + the real `OwnCpu.reading()` ZEROED | RED by name on all three store spans: **`STORE get(uuid) over every class SPEED INSTRUMENT: measured 0.00 CPU-s < floor 0.7 CPU-s`**, **`STORE 2nd store() … < floor 0.25`**, **`STORE FIRST store() … < floor 0.45`**; the in-test F-B test also REDs (its real-instrument check sees 0). Other REDs collateral: the root gate reproduce of the hand-seeded src, and R7b `Test timed out in 8500ms` (F-A) | GREEN |
| 3 | **VACCHAIN** — one step +10 CPU-s + the real `ChildCpu` reading ZEROED | RED by name: **`CHAIN SPEED INSTRUMENT: one bare npm start measured 0.00 CPU-s < floor 3 CPU-s`**; other REDs collateral (the slowed chain's pipeline arms on their walls, reproduce of the seeded src) | GREEN |
| 4 | **SLOWGET** — `storedClass` +40 ms per call | RED by name: **`STORE get(uuid) over every class SPEED: burned 7.31 CPU-s > budget 5 CPU-s`** (+ the collateral reproduce RED) | GREEN |
| 5 | **SLOWCHAIN** — one step +10 CPU-s | RED by name: **`CHAIN SPEED: one bare npm start burned 55.68 CPU-s > budget 20 CPU-s`** (+ collateral wall/reproduce REDs) | GREEN |
| 6 | **FLOOR0** — `GET_CPU_FLOOR = 0` and `ChainSpeed().init(20, 0)` | **2 RED / 61**: exactly the two F-B tests (`a zero floor IS the vacuity`) | GREEN |

## Observations
- **O1 — the floor catches a ZERO (or near-zero) reading, not a PARTIAL one.** An instrument that sees ≥ 0.25 × the real work still passes; that is the stated design (0.25 × the measured minimum), recorded so nobody reads the floor as proof that the span measures ALL the work.
- **F-A (carried)** — R7b timed out at 8500 ms under VACOWN; the derived-wall fix for every store-walking arm is still open.

## Not run
Nothing on the ranked list.
