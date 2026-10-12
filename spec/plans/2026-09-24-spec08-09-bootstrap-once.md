<!-- PLAN RECORD. Approved by Tron via Claude Code plan mode at 2026-09-24T10:53:53.431Z. Original location: /root/.claude/plans/toasty-knitting-token.md (that single plan file was OVERWRITTEN by each later plan, so this copy was RECOVERED verbatim from session transcript ~/.claude/projects/-var-dev-Workspaces-AI-Claude/1bae1524-edff-450c-9ed4-17f77511ea3e.jsonl line 4311, 2026-09-30, by oopPO). Kept as history: the spec is the authority; where they differ, the spec's later in-place amendments win. -->

# Spec 8 + 9 — ONE entry point, npm units under management, and ONCE the loader

## Context

Tron, 2026-09-23/24 (verbatim): *"we are in the process of bootstraping and mda generator not a flock of loose ends bundled bz an arbitary package.json"* · *"no user should ever know more than npm start about a project"* · *"ONE web4MDA UcpComponent managing its own UcpComponent Folder Package and its units inside"* · *"all other components NEED a static start method, that is calles after the class code was loaded by the runtime. it does all type initialisations so that each class has access to its full MOF reflection of itself at any time"* · *"a loader named ONCE, which is itself a UcpComponent and will be the OS that Web4MDA starts to load the components that are genereated under gen through a bytestream and register them with the js runtime"*.

He proved the need by hand: his own 10-line edit to `src/Web4MDA.ts` (preserved at `stash@{0}` + patch `98aca183`) tried to make `start()` also generate. **It no-ops**, and the measured cause is not the one first reported: `M1Catalog.start()` defaults `entry = import.meta.url`, so the failing clause is the third one in `UcpUnit.start()` (`src/UcpUnit.ts:50`) — `argv[1]` is `.../Web4MDA.ts`, `entry` is `.../M1Catalog.js`. Three further defects sit behind it: the catalog's `start()` body is an **unawaited** promise (`M1Catalog.ts:68`) so the process can exit before `gen/` is written; it covers **1 of 4** generate steps; and importing the catalog **breaks Web4MDA's documented browser-purity** (`M1Catalog.ts:1` = `node:fs`, against the contract in `src/Web4MDA.ts:10`).

Measured today: **11 npm scripts** (`package.json:14-26`), with the 4-step generate pipeline living **in package.json, not in code** — the "flock of loose ends" named above. And the MOF self-reflection he requires **does not exist**: `UcpUnit.start()`'s whole type-init is `Mof.of(this)` (`src/UcpUnit.ts:48`), and `Mof` unions only `{implements, typeArguments, modelClass}` (`src/Mof.ts:25-27`); no class holds its own `ClassModel`, and the real self-description is 2664 hand-written lines in `M1Catalog.ts` never attached to any class (`src/Mof.ts:21` states this deliberately).

**Ratified scope (Tron, this session):** ONE fully-automatic `npm start`; package.json generated from its model behind a minimal seed; the static `start()` contract with full per-class MOF self-reflection; the ONCE loader. **Still held:** the one-store, self-description B in full, folder population, `UcpUnit` generics.

## Outcome

`npm start` on a fresh clone with no `node_modules` works, and is the only thing anyone must know. Every component self-describes through MOF after load. ONCE loads `gen/` components as bytestreams and registers them with the JS runtime.

## Ownership (this fleet's flow)

I (oopPO) write the specs + acceptance criteria. **oopExpert implements and owns all mechanics** (member placement is its lane). **oopTester gates each AC, every one failable.** Tron rules DONE.

---

## Increment 1 — ONE entry point (collapse 11 scripts to 1)

**WHAT.** `package.json` carries exactly one script: `start`. `npm start` → `Web4MDA.start()` → ensure own npm units → generate → run. No other user-facing verb exists; agents/CI call the classes in code (`Web4MDA.generate()`), never via npm.

- The 4-step generate chain **moves out of package.json into code** as OOP methods on `Web4MDA` — the shape Tron started (`generate()`), done correctly: awaited, all four steps, return value honoured.
- **Browser-purity is preserved by construction**: `src/Web4MDA.ts` keeps **no static `node:` import**. All node-only capability (fs, deps, generation) is reached by **dynamic import behind an environment guard**, so the existing browser gate still passes.
- **Reuse, do not rewrite:** `scripts/node22.mjs` already resolves/re-spawns Node 22 (probe-injected, testable, gated). It stays the outer shim for the single script.
- Fix the latent defect found: the three M1 `start()`s fire unawaited promises (`M1Catalog.ts:68`, `M1Graph.ts:109`, `M1Sample.ts:105`) — a caller gets `true` before any file exists.

**Files:** `package.json`, `src/Web4MDA.ts`, `src/MOF/M1/{M1Catalog,M1Graph,M1Sample}.ts`, `src/MOF/M2/M2OoshClass.ts`, `test/Node22.test.ts` (its "every script wrapped" derivation must now expect one), `test/Pipeline.test.ts` (pipeline now in code).

**AC1** bare `npm start` on a tree with **no `node_modules`** produces `gen/` complete and exits 0; seed a missing dep → **RED**.
**AC2** `package.json` has exactly one script; seed a second → **RED**.
**AC3** all four generate steps run and are **awaited** — assert every `gen/` target exists when `start()` resolves; seed a dropped `await` → **RED**.
**AC4** `src/Web4MDA.ts` has no static `node:` import and its generated JS stays browser-clean; seed one → **RED**.

## Increment 2 — package.json as a managed unit

**WHAT.** A package-json model/unit is the source of truth; the file is **generated**. A minimal committed **seed** (`name`, `type`, `engines`, the one `start` script) breaks the bootstrap paradox; `start()` regenerates and verifies the full file from the model. Dependencies become **units** (this is what "manage its own npm units" means), not hand-edited strings.

**Files:** new `src/PackageJson*.ts` (+ its model; oopExpert names them), `src/MOF/M1/M1Catalog.ts` (catalog entry, as every `src/` class has), `package.json`, new ~~`test/PackageJson.test.ts`~~ *(never built — struck 2026-10-12, oopPO: measured over all history by oopTester's ARM7 plan-citation gate; the dated promise is kept as record)*.

**AC5** committed `package.json` **==** generator output; seed a hand-edit → **RED** (mirrors the existing reproduce-gate discipline).
**AC6** the seed alone suffices to bootstrap: from seed-only, `npm start` reaches a full generated `package.json`; seed a removed model field → **RED**.

## Increment 3 — static start() contract + full MOF self-reflection

**WHAT.** Extends `radical-oop.md §4` and `model-json.md` R5 — **amend those, do not restate**. Only `Web4MDA` self-starts (its trailing `Web4MDA.start();` stays; `radical-oop §2` already allows exactly one module-level call). **Every other component declares `static start()`, invoked by the runtime/loader after its class code loads**, and it performs *all type initialisation* so that **each class can answer its own full MOF reflection at any time**.

- **Close the measured gap — Tron ruled on this measurement (2026-09-24: *"correctly measured. make sure this is in the next new once not the case anymore"*): EVERY CLASS HOLDS A REFERENCE TO ITS OWN `ClassModel`**, as the *basis for static reflection and self-description* — not merely today's `Mof` union of `{implements, typeArguments, modelClass}`.
- **The accessor is the `type()` getter on `UcpComponent`** (Tron: *"the accessors are availble through the UcpComponent. type() getter"*) — `type()` is how any class reaches its own reflection at any time. The catalog's 33 `ClassModel`s must reach the classes themselves, not sit unattached in `M1Catalog.ts`. This occupies the role 4.3.0 gives `TypeDescriptor`, without sharing its code.
- **The new ONCE must guarantee it for everything it loads**: a class loaded from a bytestream and started by ONCE answers `type()` with its own `ClassModel` exactly as a statically-imported one does — otherwise the gap simply reappears inside the loader.
- **Reuse:** `Mof.of()` / `initialize()` / `own()` (`src/Mof.ts:32-65`) and the existing `static get mof` accessor (`src/UcpUnit.ts:38-40`) — extend, don't replace. `thinglish.md` convention 8 already names `X.mof`.
- Scope guard: this is the **ratified slice** of self-description. It must not drift into the held one-store or the full 47-node B.

**Files:** `src/Mof.ts`, `src/UcpUnit.ts`, `src/MOF/M1/M1Catalog.ts`, every `src/` component (declarative `static start()`), ~~`test/Mof.test.ts`~~ *(never built — struck 2026-10-12, oopPO: measured over all history by oopTester's ARM7 plan-citation gate; the dated promise is kept as record)*.

**AC7** for **every** catalogued class, after load+start, **`type()` answers that class's own `ClassModel`** (name + uuid match the catalog) — asserted over the catalog, never a hand list; seed a class whose model is not wired → **RED**. The assertion must hold **identically** for a class loaded by ONCE from a bytestream and one statically imported.
**AC8** `start()` remains ONE method (type-init + entry-guard, `super.start(argv, entry)`); seed a second init path → **RED**.
**AC9** no class reaches the held store; seed a store import → **RED**.

## Increment 4 — ONCE, the loader/OS

**WHAT.** `ONCE` is a **UcpComponent** in Web4MDA, started by `Web4MDA.start()`, which **loads the components generated under `gen/` as a bytestream** and **registers them with the JS runtime**, then calls each loaded class's `static start()`.

Lineage to honour (not fork): real ONCE is `/var/dev/EAMD.ucp/.../Thinglish/Once/4.3.0/src/js/Once.class.js` (7628 lines). Its contract is **path-as-namespace + side-effecting execution + `Namespace.declare()` registration**, with `declarationListPerScript` → `startClass()` calling each class's `static start()` once, and loader selection by a **`canLoad()` bidding contest**. Node loading there is `vm.Script.runInThisContext`; browser is script injection. Web4MDA's `gen/js` is instead **ESM with relative sibling imports and named exports** (browser-clean, gated). ONCE must bridge those two worlds; **mechanism is oopExpert's call** (bytes → module → registry).

**RULED by Tron (2026-09-24): a NEW ONCE inside Web4MDA, ESM/bytestream-native.** It is a catalogued Web4MDA `UcpComponent`, generated like every other `src/` class. It **borrows 4.3.0's vocabulary and lifecycle** (registry, `declare`-style registration, start-each-class-once) but **shares no code**, and **4.3.0 is left untouched** — nothing in Web4MDA reads or writes `/var/dev/EAMD.ucp`.

**ACCEPTED RISK, surfaced not buried:** this knowingly produces **two ONCEs** — a DRY tension against the repo's highest directive, accepted by Tron for now and to be resolved later (convergence or replacement is a future decision, not this arc's). Recording it so it is a decision on the record rather than an accident someone later "discovers".

**Files:** new ~~`src/Once.ts`~~ *(never built — struck 2026-10-12, oopPO: measured over all history by oopTester's ARM7 plan-citation gate; the dated promise is kept as record)* (+ model, + catalog entry), `src/Web4MDA.ts` (starts ONCE), new ~~`test/Once.test.ts`~~ *(never built — struck 2026-10-12, oopPO: measured over all history by oopTester's ARM7 plan-citation gate; the dated promise is kept as record)*.

**AC10** ONCE loads a `gen/` component **from bytes**, not by path-import — seed a path-import shortcut → **RED**.
**AC11** every class ONCE loads is registered and reachable from the registry by name, and its `static start()` was called **exactly once**; seed a double-start or a missing registration → **RED**.
**AC12** ONCE is itself a catalogued UcpComponent (appears in the catalog like every `src/` class); seed its removal → **RED**.

---

## Target direction — and what is deliberately NOT in this plan

**The target (Tron, 2026-09-24):** *"the target is to have under gen an EAMD.ucp folder later stuctured the same way as in /var/dev/. everything mus always be relative to that folder, that can be basically anywhere on a system but always relative to the Web4MDA roor .git obviously."*

So `gen/` is heading toward a **`gen/EAMD.ucp/`** tree laid out exactly like `/var/dev/EAMD.ucp` (`EAMD.ucp/Components/<tla>/EAM/<layer>/<Name>/<Version>/…`), and that tree may sit anywhere on any machine.

**Binding on THIS arc, because it is cheap now and expensive to undo later:**
- **Every path is relative** — resolved from the **Web4MDA root, located via `.git`**. No absolute paths anywhere in `src/`, and no assumption that the repo lives at `/var/dev/Workspaces/web4x/Web4MDA`. ONCE resolves what it loads root-relative.
- **AC15 — root-relative only**: no absolute path literal in `src/`, and the suite passes with the repo checked out at a different path; seed an absolute path → **RED**.
- Nothing this arc builds may contradict the `EAMD.ucp` layout it will later move into.

**Explicitly DEFERRED to the next plan (Tron: *"that is to big for one plan"*)** — named here so the direction is on the record, and so no one silently starts them:
- **Namespaces**
- **UcpComponentFolders**
- **VersionFolders**
- **Unit storage for all of a component's units**

These four are what actually produce the `EAMD.ucp` structure. This arc stops at the entry point, package.json-as-unit, the `type()` reflection contract, and ONCE — and leaves the folder/namespace/version/unit-storage architecture untouched for its own plan.

## Specs I write (Spec 8 and Spec 9)

House style is fixed and must be matched exactly: line-3 italic byline `*Spec N — Tron, <date>. **Owned by oopPO** (Tron: "…")*`; a `## Tron's directive (verbatim, <date>)` blockquote; a numbered `## The contract`; `## Acceptance criteria (oopTester gates each, every one failable)` with `AC<n> … seed <violation> → RED`; owning class named in backticks with its path; amendments appended as dated sections, superseded text struck (`~~…~~`) never deleted.

- **Spec 8 — `spec/bootstrap.md`**: increments 1–3 (one entry point, npm units + package.json as a unit, the start()/MOF-reflection contract).
- **Spec 9 — `spec/once.md`**: increment 4 (ONCE the loader/OS).
- **`spec/index.md`**: append rows 8 and 9 (rows are not sorted; the `#` column is authoritative).
- **Amendments, not restatements** (DRY is the highest directive here): `mof.md §6/§6a` (entry point + pipeline rows change), `radical-oop.md §4` (the start() type-init contract), `model-json.md` R5 (start() is ONE method), `thinglish.md` conv. 8 (`X.mof` now answers the class's own ClassModel). Genuinely uncovered by any spec today, so new: **`npm install` / dependency provisioning**, and a package-level published entry.

## Verification (end to end)

1. **Cold start** — clone to a scratch dir, delete `node_modules`, run `npm start`: it must install its own units, generate every `gen/` target, and exit 0. This is the whole point; oopTester runs it in a child process on a real tree (the `test/Pipeline.test.ts:53` node_modules-symlink pattern exists but must **not** be used to fake AC1).
2. **One verb** — `package.json` has exactly one script; no `npm run build`, no `npm i` precondition.
3. **Reproduce** — committed `package.json` == generator output; `git status --porcelain` empty after `npm start` (full porcelain, never truncated).
4. **Self-reflection** — for every catalogued class, `X.mof` answers its own `ClassModel`; asserted over the catalog, not a hand list.
5. **ONCE** — loads `gen/` components from bytes, registers them, starts each exactly once; the loaded classes behave identically to the source ones.
6. **No regression** — the current suite (190/190 green at `738f134`) stays green; the browser-purity and Node22 gates still pass.
7. Every AC above is proven **failable** by seeding its violation → RED → revert → GREEN, on a clean tree (or an isolated extract if a peer is mid-edit).

## Tron's stashed patch — RULED

Tron, 2026-09-24: *"drop it and replace it with something that complies the spec and works"*. So: **oopExpert drops `stash@{0}`**; the patch stays committed at `98aca183` as history (nothing is lost); and **increment 1 is its replacement** — same intent, spec-compliant, with AC1–AC4 proving it actually works rather than silently no-opping as the hand-edit did.

## Additional gates worth adding (cheap, and they guard this arc's specific hazards)

- **AC13 — 4.3.0 is untouched**: no file under `/var/dev/EAMD.ucp` is read or written by Web4MDA; seed such an access → **RED**.
- **AC14 — no truncated-status claims**: the pipeline/reproduce gates must read `git status --porcelain` whole, never a truncated form (this arc was found because a truncated status hid a dirty file for two days).
