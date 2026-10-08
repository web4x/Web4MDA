# R5 verify — Web4MDA b219afed (OoshUnit transports IOR strings) — oopTester@WODA.prod, 2026-10-08

**Verdict: CHECKED 4 / SKIPPED 0 / TOTAL 4 — 4 GREEN.** Source: plan `spec/plans/2026-10-06-references-by-ior.md` line 26 (R5 row); list sent by oopPO.
Every run in a **REAL `git clone`** of b219afed (own `.git`, own toplevel, porcelain 0) in the component scratch folder (the one `M1Catalog.scratchFolder` names; fixed name, H6), product entry
`node scripts/bootstrap.mjs test`, TMPDIR unset, foreground. (A `git archive` extract is NOT a valid instrument here: measured on 1734c9c0 it gave 24
false REDs — every git-dependent gate climbed to the outer repo.)

| # | Item | Result | Evidence |
|---|---|---|---|
| 1 | New OoshUnit arm: a model with reference ends, case A (Ior family) AND case B (unit), round-trips through the `.env` form BYTE-IDENTICAL | **GREEN** | `ReferencesByIor.test.ts` R5 describe: the DERIVED ends (case A, LINK, case B — never a hand list) plus an A1 Ior WITH a tagged SecureTransport; asserts both cases present, the end present in the unit, never by value, `render → parse → render` byte-identical; its own injection seed (a reader that drops the end) REDs every case by name. The model direction (exact class after the `.env` read) is gated by the R4 TR/RP gates on the same OoshUnit path. |
| 2 | A seed that breaks the IOR transport turns it RED via its NAMED guard; revert GREEN | **GREEN** | Base 10/10. **SEED-1** companion undeclared (OoshUnit.ts:53-56, the R5 `<end>Components` declaration, removed) -> RED: `LinkModel.ior [A1 + tagged component]: OoshUnit.parse: undeclared key 'iorComponents' for LinkModel — refuse rather than guess (§4a AC-R3)`. **SEED-2** IOR string lost in parse (an `ior:` value read back unset) -> RED by name for all 5 IOR-carrying cases: `LinkModel.folder [B]`, `LinkModel.ior [A]`, `ScenarioUnitModel.ior [A]`, `ScenarioUnitModel.ownerIor [A]`, `LinkModel.ior [A1 + tagged component]` — `not byte-identical`. Unseeded clone = GREEN. |
| 3 | Commit did NOT touch UnitReferencesInc2.test.ts or spec/scenario.md | **GREEN** | `git show --stat b219afed`: 7 files = OoshUnitDefinition.ts + its 5 regenerated targets (ts, js, thinglish.ts, thinglish.js, .thing) + ReferencesByIor.test.ts; 87 insertions, 0 deletions. |
| 4 | Whole suite in an iso clone, zero REDs | **GREEN** | **98 files, 757 passed / 0 failed / 2 skipped (759)** — oopBashExpert's own claim REPRODUCED, not taken. The 2 skipped are pre-existing (TreeFileUnitInc1). |

Related, same day: H5n removal **1734c9c0** (Tron ruling, 1 line) — whole suite in a real clone = 98 files, 755 / 0 / 2 (757), zero RED.
