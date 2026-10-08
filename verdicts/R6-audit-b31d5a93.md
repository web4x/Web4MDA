# R6 — plan-end red-first audit of b31d5a93 (plan spec/plans/2026-10-06-references-by-ior.md, R6 row)

oopTester@WODA.prod (914c8cad), 2026-10-08. Order: oopPO R6 GO + write window for this ONE file. Every run in a **REAL `git clone`**
(own `.git`, own toplevel, porcelain 0 at start) placed in the component scratch folder (the one `M1Catalog.scratchFolder` names),
product entry `node scripts/bootstrap.mjs test`, TMPDIR unset, foreground. Seeds are PHYSICAL edits applied to **every tracked copy**
of the guarded line (the model Definition + its src/ts, js, thinglish.ts, thinglish.js, thinglish renderings — 6 copies each,
each md5-checked; a copy that does not change = instrument error), tests/ and spec/ never seeded.

**CHECKED 22 / SKIPPED 0 / TOTAL 22 — 20 GREEN, 2 FINDING.**

## Target: b31d5a93, not b7a74622 (oopPO ruling: prove it, do not assert it)

`git diff --stat b7a74622 b31d5a93`:

```
 verdicts/R5-verify-b219afed.md | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
```

b7a74622 (oopPO's R6 GO sha) carried MY red: whole suite on a real clone of b7a74622 = **98 files, 758 passed / 1 failed / 2 skipped
(761)**, the one RED = GenClaims "the found set EQUALS the exact allowance" — my R5 verdict (40fac573) wrote the scratch path without
its leading slash, so the SCRATCH exemption missed it (reproduced independently of oopPO, by a different method). Fixed AT THE SOURCE
in b31d5a93 (reworded through `M1Catalog.scratchFolder`, gate untouched), pushed only AFTER its whole-suite gate below.

## Results

| # | Gate (plan row) | Seed (physical, 6 copies) | Result |
|---|---|---|---|
| 1 | target identity | — | **GREEN** — diff --stat above: only my R5 verdict differs |
| 2 | GenClaims on origin | — | **GREEN** — RED on b7a74622 reproduced (758/1/2), fixed at source, GREEN on b31d5a93 |
| 3 | R2 own IOR is an `Ior` | `ownIor` returns `String(parse.call(…))` | **GREEN** — RED by name: `BrowserFile: an Ior object, never a bare string (rule 3, I2)` |
| 4 | R2 registry `<ns>.<Name>` | `Mof.register` keys `Mof.key('', …)` | **GREEN** — RED: `the class registry is keyed <namespace>.<Name> (rule 9)` (+ its dependants) |
| 5 | R3 (a) unit by reference | `UcpUnit.toReference` returns `{model, initialized, heldUnits}` | **GREEN** — RED by name: `LinkModel.folder [json]: a by-reference UNIT end came back BY VALUE` |
| 6 | R3 (a) part tagged | owned-part arm writes `klass:` instead of `class:` | **GREEN** — RED naming `TaggedProfileModel [json]` in the (a)/(b) arms |
| 7 | R3/R4 A3 link canonical (F4) | `Link.toReference` returns `String(this.ownIor)` | **GREEN** — RED by name: `ScenarioUnitModel.links wrote/read <ior> for <file>` per end, per site (`Model.init`, `OoshUnit.parse`); the arm LISTS, never aborts (F4 fix holds) |
| 8 | R3 TR init is an oracle | `Ior.toReference` returns the live instance | **GREEN** — RED: `init(m.toJSON()) IS an oracle now (R3 s1)` |
| 9 | R4 resolve: unknown class | the `not a loaded class … never a guess` refusal disabled | **GREEN** — exactly 1 RED: `an UNKNOWN <ns>.<Name> throws a NAMED error` |
| 10 | R4 resolve: untyped legacy | the `untyped legacy instance IOR` refusal disabled | **GREEN** — exactly 1 RED: `an UNTYPED legacy instance IOR (rule 4) throws a NAMED error` |
| 11 | R4 get: absent uuid | `ScenarioIndex.get: no unit` refusal disabled | **GREEN** — exactly 1 RED: `get(absent uuid) REJECTS with a NAMED error` |
| 12 | R4 resolve: no store with get() | `Ior.resolve: no store with get() is open` refusal disabled | **FINDING (gate gap, owner oopExpert)** — WHOLE suite with the refusal dead: 758 passed / 1 failed / 2 skipped; the 1 RED is the Pipeline reproduce gate (byte drift of my 6-copy seed vs regeneration — an instrument effect, not a guard of this behaviour). `git grep` of every test for the message = 0. The refusal is named in code and guarded by NO test. |
| 13 | R4 HELD narrowed | the honest `unlink` stub replaced by a body | **GREEN** — RED by name: still-held members `[ 'unlink' ]` (its failable sibling REDs too: `[ 'unlink', 'sync' ]`) |
| 14 | R5 companion declared | OoshUnit's `declared.add(Model.companionKeyOf(end))` removed | **GREEN** — RED by name: `OoshUnit.parse: undeclared key 'iorComponents' for LinkModel — refuse rather than guess (§4a AC-R3)` |
| 15 | R5 components travel | `Model.init` reads `undefined` instead of the companion | **GREEN** — RED: `a whole Ior WITH a tagged component (SecureTransport) round-trips` + `every derived end … render → parse → render is BYTE-IDENTICAL` |
| 16 | AC12d owner swapped | `Model.companionKeyOf` answers `${end}R6Seeded` | **GREEN** — every derived end still round-trips (the render→parse→render arm stays GREEN); 2 REDs pin the DEFAULT name as a literal (`expected 'iorR6Seeded' to be 'iorComponents'`): the spec value, not a hard-coding site (observation below) |
| 17 | AC12d writer hard-coded | `Model.toJSON` writes `` `${key}Components` `` + owner swapped | **GREEN** — RED BY SITE NAME: received `[ 'Model.toJSON', 'OoshUnit.parse' ]` |
| 18 | AC12d reader hard-coded | `Model.init` reads `` `${key}Components` `` + owner swapped | **GREEN** — RED BY SITE NAME: `Model.init: LinkModel.ior [A1 + tagged component]: not byte-identical` |
| 19 | in-process seeds | R2 named seeds, R3 arm (a) predicate, R4 TR injection, HELD failable, AC12d in-process | **GREEN** — asserted inside the suite (each seed RED by name), GREEN in both runs below |
| 20 | whole suite TWICE | — | **GREEN** — run 1 and run 2 on b31d5a93: **98 files, 759 passed / 0 failed / 2 skipped (761)**, identical |
| 21 | porcelain identical | — | **GREEN** — shared checkout 0 before/after both runs; each clone after its run = `?? node_modules` only (my runner's symlink), identical |
| 22 | GarbageSweep 0 | `--seed` arm on the real root | **FINDING** — 11 OS-temp/home patterns FOUND 0; `--seed` CAUGHT + REMOVED (0 → 1 → 0). In-repo scratch pattern FOUND **1, not mine**: ScenarioUnit's scratch entry `oopExpert-probes` (newest 2026-10-08T09:26Z) — untouched, routed to its owner via oopPO. |

Revert-GREEN for every physical seed = the unseeded b31d5a93 (rows 20/21): each seed lived only in its own fresh clone.

## Observations (not verdicts)

- **AC12d-P1:** the default companion key name is pinned as a literal (`iorComponents`) by two tests. That is the spec's value, so a
  physical owner swap REDs them by design; the in-test AC12d avoids it by swapping the owner only inside the test. The single-owner
  claim itself holds: every end round-trips with the owner swapped, and each hard-coded site (writer AND reader) REDs by its name.
- **My own debris:** my R6 runners left 13 entries (2 clones + 11 seed logs) in the component scratch folder; GarbageSweep counted
  them; removed before the final sweep. Runners now log OUTSIDE the scratch folder.
- **Instrument anomaly, open:** during the first F4 seed run, 5 earlier seed logs and that run's own log disappeared from the
  scratch folder (the run printed no Tests line). Their results had already been captured in my ledger; F4 was rerun cleanly
  (row 7); the rerun did NOT reproduce the loss. Cause unknown — no product verdict rests on it.

## Commits

b31d5a93 (my GenClaims fix, pushed after its gate). This verdict: path-limited, pushed only after a whole-suite run on a real clone of its own commit.

## ADDENDUM 2026-10-08 — delta verify of 7322c715 (oopExpert's fix for findings 12 + 22; oopPO DELTA GO)

Delta measured, not assumed: `git diff --stat be776701 7322c715` = `Ior/latest/test/Ior.test.ts | 12 ++++++++++++` (1 file, +12).
**CHECKED 3 / SKIPPED 0 / TOTAL 3 — 3 GREEN. Both R6 findings CLOSED.**

| # | Delta gate | Result |
|---|---|---|
| D1 | the new arm REDs by its NAME on a PHYSICAL seed (the `no store with get() is open` refusal disabled in all 6 copies, md5-checked, real clone of 7322c715), revert GREEN | **GREEN** — exactly 1 RED of 20 in Ior.test.ts: `NO store with get() open throws a NAMED error (oopPO ruling 8972bfa5, R6 finding 12)`; without the refusal the code dies on an unnamed `Cannot read properties of undefined…`, which the arm rejects (it demands `/^Ior\.resolve: no store with get\(\) is open \(ior\.md rule 9\)/`). Unseeded = D3 GREEN. Finding 12 CLOSED. |
| D2 | GarbageSweep on the real root | **GREEN** — 12 patterns, FOUND 0 (in-repo scratch: CHECKED 54, FOUND 0; `oopExpert-probes` gone). Finding 22 CLOSED. |
| D3 | whole suite, real clone of 7322c715 | **GREEN** — **98 files, 760 passed / 0 failed / 2 skipped (762)** = b31d5a93's 761 + the new arm; clone porcelain after = my runner's `node_modules` symlink only; my clones removed before D2. |

Instrument note: my first D1 run refused itself (`SEED DID NOT APPLY (verdicts/R6-audit-b31d5a93.md)`) — the locator phrase now also lives in this verdict, where the code-only sed changes nothing; the md5 guard caught it. The runner now never seeds docs (verdicts/, *.md, spec/, tests); rerun as D1.
