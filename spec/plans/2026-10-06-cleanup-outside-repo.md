# CURRENT PLAN — all product work inside Web4MDA; test scratch only under `latest/test/gen`; clean up ALL the garbage

> **STATUS: CURRENT — ✅ APPROVED by Tron in plan mode, 2026-10-06.** Original plan-mode file: `/root/.claude/plans/toasty-knitting-token.md`. The QUEUED next plan: [references by IOR](2026-10-06-references-by-ior.md).

*Stored 2026-10-05 as the NEXT plan (oopPO, Tron's verbatim below) — it is CURRENT now: the move/IOR plan of record (`d729ecd`, I0–I6 + I4c/I4d/I5/I6) is finished and pushed (`59e6363`). Re-measured 2026-10-06 by oopPO. On approval this plan is committed to Web4MDA **`spec/plans/2026-10-06-cleanup-outside-repo.md`** and linked from `spec/index.md` — plans live IN THE SPEC, never in the agent folder.*

## Context
Tron, 2026-10-05: *"why are you all spamming my root folder … touching files OUTSIDE of the Web4MDA repository … NEVER work outside of the MDA folder … if you test generate create a test folder under Web4MDA/latest/test/gen"* · *"in the next plan you need to clean up all that data garbage"*. 2026-10-06: *"stop that fucking tmp and root locations"* · *"where do you have the plans. in the spec!!!"*.
The tests themselves write outside the repo (every `npm test` → `os.tmpdir()`), Vite caches every compiled module in `/tmp/<random>/ssr`, agents cloned and scripted under `/root` and `/tmp`, and ~950 KB of spec/test code sat as patch files in `AI/Claude/session/tasks` instead of commits. The garbage GREW since 10-05.

**Measured 2026-10-06 (read-only):**
| Location | Count |
|---|---|
| `/tmp/web4mda-*` dirs (test `mkdtemp`) | **1,226** |
| `/tmp/*/ssr` Vite SSR caches | **3,551** (10-05: 3,481 / 10 GB; 3,286 then referenced Web4MDA) |
| `tmpdir()` call sites in repo `.ts` | **64 in 40 files** (10-05: 37) |
| `/root` agent dirs | `oopExpert-iso3`, `-patches`, `-s2`, `-scratch`, `-wt` (worktree on `01eb157`, only `*.tmp.ts` probes + node_modules link), `oopTester-handoff`; plus oopTester's job scratch under `/root/.claude/jobs/914c8cad/tmp` |
| oopPO scratchpad `/tmp/claude-0/…/scratchpad` | my edit scripts, logs, clones |
| **every OTHER oop agent's session scratchpad** (added 2026-10-06, oopBashExpert's correction) | oopBashExpert `…/c8d88460-…/scratchpad` = **160 MB** (i5 clone, patches, logs, oosh copies); oopExpert / oopTester / SM / trainer scratchpads **measured by session id at H5**. Another team's scratchpad is LISTED for Tron, never deleted. |
| oopTester `/root/.claude/jobs/914c8cad/tmp` (measured by oopTester, 2026-10-06) | **698 MB**, 595 entries, **17 git clones**: 16 HEADs contained in main; **`i2` on `c75a62c` — NOT in main (possibly unique)**; **tracked dirt in 7 clones** (f1-chain 142, f1-pairs 142, tf 16, w4mda 15, i2 5, stepb 3, i5 1) → each checked for unique work BEFORE any delete; anything unique is preserved (pushed as a named branch) or LISTED for Tron, never dropped blind. |
| product patches in `AI/Claude/session/tasks` | **31** (`oopPO-*.patch`, `oopTester-*.patch`) |
| `test/gen` in `.gitignore` | **absent** |
| Unique work at risk | **none** — `12a1580` (the 10-05 risk) and all 12 local side refs are contained in `main`; H1 is satisfied |

## Hazards the fix must not create
1. **Self-copy recursion:** `latest/test/Scratch.ts` copies all of `EAMD.ucp/Components`; a scratch root under `…/latest/test/gen/` is inside it → the copy skips `test/gen`.
2. **Walkers find the copies:** `M1Catalog.load`, vitest discovery, doc/tree gates derive from disk → ONE named exclusion constant, honoured by every walker.

## Increments (each: build → failable gate → oopPO verifies INSIDE the repo → main + push → Tron reviews the pushed sha)
| # | What | Owner |
|---|---|---|
| **P0** | **Plans into the spec:** commit THIS plan as `spec/plans/2026-10-06-cleanup-outside-repo.md` and the QUEUED next plan (appendix below) as `spec/plans/2026-10-06-references-by-ior.md` (status QUEUED — not approved, not executed), both linked from `spec/index.md`; my agent-folder `NEXT-PLAN-*.md` becomes a pointer. Push. | oopPO |
| **H0** | **HALT** to all oop agents: nothing new outside Web4MDA; nothing deleted before H4 is green. | oopPO |
| **H2** | **ONE scratch root in the product:** the test-support class (extend `latest/test/Scratch.ts`; `gates/ScratchClone.ts` delegates) ~~owns~~ **uses** `…/Web4MDA/latest/test/gen/` **(the path itself is owned by the product side, see H3)**; all **64** `tmpdir()` sites route through it; `tmpdir` disappears from the repo; the copy skips `test/gen`. **By construction:** `npm test` (bootstrap) and `vitest.config.ts` set `TMPDIR=…/latest/test/gen/tmp` before anything starts, so Vite's SSR cache lands inside the repo too. **Measured blocker + ruling (oopPO, 2026-10-06, option 1):** `TMPDIR=…/latest/test/gen/tmp` makes tsx's IPC socket `TMPDIR/tsx-0/<pid>.pipe` ≈ 131 chars > Linux `sun_path` max 108 → `EADDRINUSE`, `npm start` exits 1. So `TMPDIR` is a SHORT in-repo alias `<repo>/.tmp` → a symlink into `latest/test/gen/tmp` (every byte still lands inside `test/gen`); the alias is DERIVED from and created by the same product constant (`M1Catalog.scratchFolder`), gitignored, and excluded by every walker. Rejected: TMPDIR only in `vitest.config` (tsx would keep writing `/tmp`). | oopExpert |
| **H3** | **ONE exclusion everywhere:** `.gitignore` gains `**/latest/test/gen/`; vitest include/exclude, `M1Catalog.load`'s walk and the layout/tree/doc gates exclude it through ONE named constant ~~owned by the scratch class~~ **owned by the PRODUCT side — `M1Catalog`, the walker that must obey it (a getter naming the scratch folder); the test `Scratch` class DERIVES its root from it (fork A, ruled by oopPO 2026-10-06: test depends on product, never the reverse — a product file importing a test file would be the first such import, and `place()` cannot address an uncatalogued test class).** | oopExpert |
| **H4** | **Gates, failable:** (a) no-escape probe over a full run (the `gates/SuiteTreeTouchProbe.ts` pattern) — every write under the repo, none in `/tmp`/`/root`; seed a `tmpdir()` write → RED; (b) no `tmpdir(`/`os.tmpdir` in repo `.ts` outside the scratch class; (c) a planted `*.test.ts` + `*Definition.ts` under `test/gen` is neither run nor catalogued; (d) AC19c: `git status --porcelain` WHOLE identical before/after `npm test`. | oopTester |
| **H5** | **CLEAN UP ALL THE GARBAGE** (after H4 green): the 6 `/root` agent dirs (worktree via `git worktree remove` + `prune`) + oopTester's `/root/.claude/jobs/…/tmp`; all `/tmp/web4mda-*`; every `/tmp/*/ssr` whose files reference `/EAMD.ucp/Components/` or the old `src/MOF/` (others LISTED for Tron, never deleted blind); my whole scratchpad AND every other oop agent's session scratchpad (oopBashExpert's 160 MB included; other teams' only listed); the 31 patches — each checked as already applied (`git apply --check -R` on main) first, any unapplied one listed for Tron. Report CHECKED / DELETED / TOTAL. Tron's own `/root` entries untouched. **H5b:** a rerunnable sweep for every garbage pattern reports 0 (seed a dummy `web4mda-x` → 1 → remove → 0). | owners of each dir; oopPO the sweep |
| **H6** | **Rule durable:** `spec/bootstrap.md` gains the rule (Tron verbatim) + H4 gates as ACs; `spec/eamd-ucp.md` names `latest/test/gen/`; every oop agent's anchor; trainer weaves into SKILLs. | oopPO, agent-trainer |
| **H7** | **FULL SPEC REVIEW** (every `spec/*.md` + README against this plan): every `/tmp`, `tmpdir`, `/root`, patch-file and isolated-clone citation found, classified (live → corrected; dated record → struck-and-corrected), reported CHECKED / CHANGED / TOTAL. | oopPO |

## Verification
- Whole suite green inside the repo; no-escape probe: 0 writes outside; each H4 seed RED → GREEN.
- `npm test` twice: porcelain identical; `test/gen` absent from `git status`; Vite cache under `test/gen/tmp`.
- `ls /root` shows none of the agent dirs; `/tmp` has no `web4mda-*` and no Web4MDA `ssr`; H5b reports 0.
- Plans visible in GitHub `spec/plans/` + `spec/index.md`. Tron rules DONE.

