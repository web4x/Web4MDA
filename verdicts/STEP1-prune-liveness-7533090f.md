# STEP 1 — verify of 7533090f: `Scratch.prune` never deletes an orphan a LIVE process uses

oopTester@WODA.prod (914c8cad), 2026-10-08. Order: oopPO "VERIFY STEP 1" (target fetched from origin first). Every run in a
**REAL `git clone`** (own `.git`, own toplevel, porcelain 0 at start) placed in the component scratch folder (the one
`M1Catalog.scratchFolder` names), product entry `node scripts/bootstrap.mjs test`, TMPDIR unset, foreground. Seeds are
PHYSICAL edits of every tracked non-test copy holding the guarded line (each md5-checked; a copy that does not change =
instrument error); tests/ and spec/ never seeded. Runners and logs live in my session scratchpad, never in the scratch folder.

**CHECKED 8 / SKIPPED 0 / TOTAL 8 — 8 GREEN, 0 FINDING.**

## 1. Target scope — GREEN

`git diff --stat 02c6ba73 7533090f` = exactly the 3 files oopPO named: `latest/test/Scratch.ts` (+55/-5: prune filters
`isInUse` via /proc cwd + open fd; no /proc → a clone-shaped entry counts as in use), `latest/test/BootstrapScratch.test.ts`
(+95: arms (a) (b) (c) + no-/proc arm), `latest/test/TestFolder.ts` (1 line: the byte-exact pin of Scratch.ts re-pinned).

## 2. Whole suite on a real clone of 7533090f — GREEN

98 files passed, **764 passed / 0 failed / 2 skipped (766)** — zero RED. +4 over the previous 762 = the 4 new arms.

## 3–7. Each arm RED BY NAME on a physical seed (run: BootstrapScratch + TestFolder + TestPlacement, 39 tests; clean = 39/39)

| # | Seed (in `Scratch.ts`, 1 copy) | RED by name | Other arms |
|---|---|---|---|
| 3 | cwd blinded: `/proc/<pid>/cwd` → `/cwdX` | **(a)** a LIVE peer clone — a running child has its CWD inside — SURVIVES … | (b) (c) no-/proc GREEN |
| 4 | open fd blinded: `/fd/<fd>` → `/fdX/<fd>` | **(b)** an entry where a running child holds an OPEN LOG … SURVIVES … | (a) (c) no-/proc GREEN |
| 5 | prune keeps everything: `(n) => false && !this.isInUse(…)` | **(c)** the SAME entry once its child has EXITED is pruned … | also RED: (a) and (b) by their "the blind prune deletes it" half, and the 2 pre-existing orphan-prune gates (`seed: a MOVED test's folder …`, `failable: with the prune taken out of lock() …`) — so (a)/(b) are guarded in BOTH directions |
| 6 | no-/proc fallback inverted: `return existsSync(…/.git)` → `return !existsSync(…)` | **without /proc nothing is guessed: a clone-shaped entry (.git) counts as in use, a plain orphan does not** | (a) (b) (c) GREEN |
| 7 | the PIN itself: Scratch.ts hash in `TestFolder.ts` changed by 1 hex digit, Scratch.ts untouched | **GREEN on the real tree: the machinery present EQUALS the declared set, byte-exact …** + its CONTENT ARM | all 4 Bootstrap arms GREEN |

The TestFolder pin went RED under every Scratch.ts seed (3–6) as well: proven from both sides (code drifted / pin drifted).

## 8. The HAZARD itself — RED before (02c6ba73), GREEN after (7533090f)

Reproduced in isolation: an OUTER real clone plays the shared checkout; its component scratch folder holds a **LIVE inner
clone** (7533090f, its WHOLE suite running, cwd inside) and a **DEAD orphan**; then a run STARTS in the outer checkout
(first lock = prune). The dead orphan is the non-hollow control: it must be gone, proving the prune ran.

| Outer checkout | Live clone after the outer run start | Dead orphan | The live clone's own run |
|---|---|---|---|
| 02c6ba73 (old blind prune) | **DELETED** | pruned | killed: ENOENT (`.gitignore`, scandir …) — 67 files failed / 31 passed — a kill that looks like a product RED |
| **7533090f (fix)** | **SURVIVED** | pruned | **98 files passed, 764 passed / 0 failed / 2 skipped (766)**, exit 0 |

Why isolated and not the real shared checkout: its scratch folder held `oopExpert-clone` (created 14:52); I could not
prove it live, and a shared-checkout run start would delete it if it is not — deleting a peer's clone is not mine to do.
The mechanism is identical (a run start in a checkout whose scratch folder holds a live clone). On oopPO's word, and once
oopExpert releases his clone, I repeat it on the real shared checkout.

## Hygiene

My clones removed after the runs (literal paths); the scratch folder holds only fixtures plus `NoEscapeProbe`, `logs`, `npm`,
`tmp` and `oopExpert-clone` (untouched).
