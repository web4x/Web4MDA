# S3 slice 0 / 0b re-gate — Web4MDA d98acc87 (oopTester@WODA.prod, 2026-10-10)

Plan 2026-10-10 sub-scenarios by IOR, step **S3 slice 0** (22141bb0, oopExpert: closes my S2 audit F1, O1, F2) and **slice 0b** (d98acc87: AC5 arms (b)/(d) partition the part-end models by ONE predicate). Ordered by oopPO; S3.1 waited on this re-gate. The target moved from 22141bb0 to d98acc87 while I was rewound — every probe below ran on d98acc87, probe 1 re-run because its arm changed.

**Result: CHECKED 4 / SKIPPED 0 / TOTAL 4 — 3 GREEN + 1 GREEN-WITH-FINDING.** ACCEPTED by oopPO; the finding is ruled REWRITE (owner oopExpert, next slice boundary).

## Method
Every seed ran in a REAL `git clone` of d98acc87 (own `.git`) inside `M1Catalog.scratchFolder`, through the product entry, with an unseeded baseline first (M3Class 17/17, M1Catalog 45/45). Code seeds hit every tracked copy of the guarded line, md5-checked, unless stated. Each RED is quoted by its assertion message. Clones removed after; the shared checkout was never written.

## Results
| # | check | measured | verdict |
|---|---|---|---|
| 1 | **F1 (slice 0):** arm (d) catches the self-referential escape | renderer AND the 3 committed part-model src gain one extra compilable member (a renamed copy of the `partEnds` getter) → RED `ClassModel: resolving − partEnds == bare`; arm (c) `reproduces its committed src` stays GREEN (the escape is caught by (d) only, as designed). Also RED, independent: the MOF reproduce gate (`M2/M2ES2020Class`) and AC5 B2 (`['M2ES2020Class']`) — the renderer src edit itself | GREEN |
| 2 | **F2 (slice 0):** the disjoint-chains gate | (a) physical model seed — UcpUnit's generalization `extends File` → `extends ModelUnit` (2 copies): the system does not LOAD (LayoutSetup: `Cannot find module …DefaultFile…`, 0 tests) — the hazard is unrepresentable loudly, but the gate is never reached. (b) seed at the gate's SUBJECT: the executed `M1Catalog.classes()` returns UcpUnit with `superclass` shadowed to `ModelUnit` (superclass is a getter; skipped while M1Layout loads, which calls `classes()` at setup) → RED `S2 audit F2 — … UNREPRESENTABLE …` at its first literal `expect(ucpUnit).not.toContain('ModelUnit')`; the `no catalogued class descends from both` assertion behind it is masked. Also RED: the partEnds derivation (7 → 12) and S2 seed 2 | GREEN |
| 3 | **O1 (slice 0):** the runtime-getter test is non-vacuous | derivation's ModelUnit rule → `(false)` (4 copies) → RED `non-vacuous (S2 audit OBS): every declaring model …` (`expected 0 to be greater than 0`) | GREEN — O1 CLOSED |
| 4 | **slice 0b:** arms (b)/(d) partition by ONE predicate | arm (b) iterates exactly `resolved = catalog.referenceEnds().keys()`; 0b's `bSet = new Set(resolved)`, so (d) is the exact complement of the set (b) checks — the S2 scope reduction is CLOSED by construction. But the two new asserts `partition COMPLETE` and `partition DISJOINT` compare complementary filters (`bSet.has` / `!bSet.has`) of the SAME list `parts.keys()`: true for every input, no seed can RED them | **GREEN + FINDING F3** — gate that cannot fail |

## Finding
- **F3.** The 0b partition asserts are tautologies. The structure guarantees the SETS partition; nothing guarantees each loop ASSERTS every member — a future `continue` in the (b) or (d) loop would skip a model silently.

## Ruling (oopPO, 2026-10-10) → owner oopExpert, next slice boundary
- **F3:** REWRITE, do not drop: record the model names each loop actually asserts and compare their union to `parts.keys()` (failable: a seeded `continue` in either loop → RED).
