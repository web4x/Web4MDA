# R7-END verify — Web4MDA e4a0a22d (oopTester@WODA.prod, 2026-10-08)

Plan: `spec/plans/2026-10-06-references-by-ior.md`, R7 row. Target: **e4a0a22d** (R7 findings F1+F2) on R7a 29cb1c34 · ruling D c842b7b7 · R7b a00ae511 · step 1b 6f9784a7. Ordered by oopPO; started on the SM's panel OK.

**Result: CHECKED 21 / SKIPPED 0 / TOTAL 21 — 21 GREEN, 0 RED, 0 FINDING open** (F1 + F2 from the first half are CLOSED below). 4 observations.

## Method
- Every seed ran in a REAL `git clone` of the target (own `.git`) inside `M1Catalog.scratchFolder`, through the product entry `node scripts/bootstrap.mjs test`. Code seeds hit EVERY tracked copy of the guarded line (model Definition + all renderings), each copy md5-checked (a copy that does not change aborts the run). Data seeds edit committed store/rendered files in the clone. Tests, specs and docs are never seeded except where the item is a test helper (step 1b `Scratch.ts`) or a gate rule (D3).
- **Scope of the two halves.** Seeds S1–S10 ran on 6f9784a7; **e4a0a22d's parent is 6f9784a7 and it changes only 2 test files** (`M1Catalog.test.ts`, `UnitReferencesInc2.test.ts`), so product code is byte-identical between the two. F1, F2, step 1b, (A), (B), (D3) and both whole-suite runs were measured on e4a0a22d itself.
- Counts are read from each gate's own output (CLAUDECODE unset so a passing test's console line prints), never estimated.

## Whole suite (real clone of e4a0a22d)
| run | files | passed | failed | skipped | total | clone porcelain after |
|---|---|---|---|---|---|---|
| 1b | 98 | 788 | 0 | 2 | 790 | runner symlink only |
| 2 | 98 | 788 | 0 | 2 | 790 | runner symlink only — identical |

## Plan R7 row gates (seed → RED by its named guard)
| # | gate | seed | RED by name | verdict |
|---|---|---|---|---|
| 1 | Index count == catalog | S1c: `git rm` one committed Index json (106 committed) | count==catalog; get(uuid) TYPED exact class; R7b relative links 0 dangling + bijection both ways; ruling D committed file IS its ClassModel; acceptance (a) default authority | GREEN |
| 2 | exact class | S5: ruling-D admission off | get(uuid) TYPED exact class; D seed IOR-TYPE != MODEL CLASS | GREEN |
| 3 | idempotent 2nd start | S2: existing === relative + 1 | 2nd store IDEMPOTENT; R7b 2nd store type/ unchanged | GREEN |
| 4 | double-mint refused | S3: relink refusal off | DOUBLE-MINT refused; COLLIDE NAMES refused | GREEN |
| 5 | ior type == model class | S5 + S6 (unloaded refusal off) | D seed IOR-TYPE != MODEL CLASS; D seed UNLOADED Model-class IOR | GREEN |
| 6 | links resolve (relative) | S1c + F1 below | R7b type/ link RELATIVE resolving 0 dangling | GREEN |
| 7 | bijection both ways | S1c | R7b BIJECTION both ways | GREEN |
| 8 | collision refused | S1 (store drops one class) + S3 | R7b COLLIDE NAMES; seed DROP ONE PUT | GREEN |
| 9 | IDLE clone survives a shared prune | behaviour: outer real clone plays the shared checkout, inner clone has `.git` and no process; code: `Scratch.isClone` → `false` | behaviour: idle clone DELETED at 3c442fd5 (before), SURVIVED at 6f9784a7 (after), dead orphan pruned both (not hollow); code seed on e4a0a22d: `(c) step 1b: an IDLE clone … SURVIVES a shared run start`; `without /proc … a clone-shaped entry (.git) counts as in use` (+ TestFolder declared-set and content pins) | GREEN |

## Queued items (oopPO)
| item | measured | verdict |
|---|---|---|
| **F1** links RELATIVE gated on the MECHANISM | S4 on e4a0a22d (`paths.relative(…)` → `paths.resolve(target)`, 7 copies) → `F1 MECHANISM — a FRESH store written through the REAL put path … yields ONLY RELATIVE type/ links` RED, + `F1 seed — an ABSOLUTE link written IN the real put path` + the link-API text pin. On 6f9784a7 the same seed reddened only the text pin. | GREEN — **F1 CLOSED** |
| **F2** held gate covers all four, derived | all four ScenarioIndex held bodies → `return this` (7 copies) → messages name `ScenarioIndex.link`, `.unlink`, `.copy`, `.sync` in both renderings (6f9784a7: link + sync only). Single-op: `ScenarioIndex.unlink` alone → RED naming `ScenarioIndex.unlink`; `ScenarioUnit.copyTo` alone (other owner) → RED naming `ScenarioUnit.copyTo`. | GREEN — **F2 CLOSED** |
| (A) IorAcceptance placeholder exclusion NARROW + counts | gate's own line: **IOR2 CHECKED 225 / SKIPPED 0 / TOTAL 225 (+19 placeholders)**, typed instances 213, address lists 1. The 19 listed: 2 store hits (see D3) + 17 spec/plan example forms (`host:port`, `h:p`, `h1:p1,h2:p2`, ellipsis, an address with no path). Seed: one concrete store IOR made non-canonical (`localhost:8080//…`) → stays in TOTAL 225, placeholders still 19, SKIPPED 2 → IOR2 `… SKIPPED 0` RED. | GREEN — narrow |
| (B) H5 end-line initializer accept | the ONE committed end with an initializer (`ScenarioIndexModel.interface.thing:7`). WIDE seed (` = ` → ` := `) → `TH5 no invention, no silent drop …` RED (line unclassified) = the accept is not wider than ` = ` at line end. DROP seed (remove ` = <init>`) → TH5 GREEN, whole suite RED by `the real pipeline … reproduces them byte for byte`. | GREEN — see O1 |
| (C) UnitIor rule 8 (profile undefined explicit) | S7: rule 8 off (14 copies) → UnitIor (a) seeds each RED by its own name | GREEN |
| (D1) ModelJson AC4 pinned member list | S8: `isModelClass` renamed everywhere (17 copies) → ModelJson AC4 pinned member list RED | GREEN |
| (D2) ruling D's 2 seeds | S5 (wrong Model class) + S6 (unloaded GhostModel) → each RED by name | GREEN |
| (D3) the `${address}` template hit | IorAcceptance `placeholder()` without its non-digit-port clause → placeholders 19 → 14, SKIPPED 5, both template entries among them → IOR2 RED. The exclusion that passes the template is the port clause; it releases nothing concrete (A). | GREEN — see O3 |
| (E4) link-API ban allowance (exact) | S9: a 2nd `link` caller in `ScenarioIndex.typeFile` → link-API ban RED; S3 altered `NodeJSFile.link` body → link-API ban RED | GREEN |
| (E5) held ops still refuse | subsumed by F2 (all four named; single-op seeds by Owner.member) | GREEN |
| BootstrapScratch (c) rewrite | oopPO ruling (step 1b: idle clone survives) — GREEN-by-ruling, and RED by name on the step-1b code seed (row 9) | GREEN |
| GarbageSweep 0 (reproduced, not taken) | real root, read-only, no clone anywhere (0 clone-shaped entries in every component scratch folder; my logs moved out, my clones removed): `gates/GarbageSweep.ts` **exit 0**, 12 patterns, every one FOUND 0 over TOTAL 2434 (non-hollow) | GREEN — see O2 |

## Observations (no defect)
- **O1 (H5 seed note corrected).** TH5 guards classification and counts, so it catches an invented / unclassified line, but NOT a dropped or altered initializer (DROP seed: TH5 GREEN). The initializer CONTENT is guarded by the byte-for-byte reproduce gate (whole suite RED). The note "drop → TH5 RED" is false; the hazard is still guarded.
- **O2 (GarbageSweep coverage).** `GarbageSweep.test.ts` exercises the sweeper only on fake roots. The real-root zero is the CLI (`gates/GarbageSweep.ts`), which is not part of the suite. A green suite does not prove a clean real root.
- **O3 (D3 count).** The "ONE" template hit appears in TWO files: Index `8aff3a77…` and its R7b `type/` link `ClassModel.scenario.json` — one unit, seen twice through the link.
- **O4 (instrument).** My S1b (removing `Index/.gitkeep`, not an Index file) was an instrument error, redone as S1c. Not a product finding.
