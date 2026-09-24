# Bootstrap — ONE entry point, npm units under management, and the type() reflection

*Spec 8 — Tron, 2026-09-23/24. **Owned by oopPO** (Tron: "no user should ever know more than npm start about a project"). Extends [radical-oop.md](radical-oop.md) §1/§2/§4, [mof.md](mof.md) §6/§6a, [model-json.md](model-json.md) R5 and [thinglish.md](thinglish.md) convention 8 — it does not restate them. The ONCE loader is [once.md](once.md) (Spec 9).*

## Tron's directive (verbatim, 2026-09-23/24)

> "we are in the process of bootstraping and mda generator not a flock of loose ends bundled bz an arbitary package.json.
>
> no user should ever know more than npm start about a project. the main component web4mda must manage its own npm units and npm command in a waz that ther is ONE OOP entrz point...not ten. no npm i at first no npm run build, no spread package entry points. ONE web4MDA UcpComponent managing its own UcpComponent Folder Package and its units inside. add that to the spec and bring the package.json under unit management and integrate the loose ends as OOP methods similar to how i started.
>
> Only Web4MDA as entry point self starts qwith WEB4MDA start. all other components NEED a static start method, that is calles after the class code was loaded by the runtime. it does all type initialisations so that each class has access to its full MOF reflection of itself at any time."

> "every class holds a reference to its classModel as basis for static reflection and self description. the accessors are availble through the UcpComponent. type() getter."

## Why — the measured state this replaces

- **11 npm scripts** (`package.json`), each wrapped in `node scripts/node22.mjs '<cmd>'`, and the four-step generate chain living **in package.json, not in code** — `generate` = `tsx M1Catalog && npm run generate:oosh && npm run generate:graph && npm run generate:sample`. That is the "flock of loose ends" named above. `start` merely ran `node dist/Web4MDA.js` (requiring a prior `build`) and printed one line; `generate` never touched `Web4MDA` at all.
- **No class knew its own model.** `UcpUnit.start()`'s entire type-initialisation was one line, `Mof.of(this)`, and `Mof` (`src/Mof.ts`) unioned only `{implements, typeArguments, modelClass}`. The real self-description sat as ~2664 hand-written lines of `ClassModel` literals in `src/MOF/M1/M1Catalog.ts`, **never attached to any class**. Tron on that measurement: *"correctly measured. make sure this is in the next new once not the case anymore."*
- Tron proved the gap by hand: a 10-line edit making `start()` call `generate()` **silently no-opped**, because `M1Catalog.start()` inherits the entry-guard of `UcpUnit.start()` and `argv[1]` (`.../Web4MDA.ts`) never equals its `entry` (`.../M1Catalog.js`). Behind that sat an **unawaited** promise, coverage of only 1 of 4 generate steps, and a `node:fs` import that breaks Web4MDA's browser contract. Ruled: *"drop it and replace it with something that complies the spec and works."*

## The contract

1. **ONE entry point.** `package.json` carries **exactly one** script — `start`. `npm start` is the only verb any user must ever know: **no `npm i` precondition, no `npm run build`, no spread entry points.** Agents and CI reach everything else by calling the classes in code (`Web4MDA.generate()`), never through npm. This is [radical-oop.md](radical-oop.md) §1/§2 (no barrels, exactly one module-level call) applied to the package surface.
2. **`start()` orchestrates, in code.** `Web4MDA.start()` ensures its own npm units are present, generates every target, and runs. The former script chain becomes **OOP methods on the owning class** — the shape Tron started, done correctly: **every step awaited**, all four generate steps covered, the return value honoured. A generator whose caller returns before a file is written is a defect, not a race.
3. **Browser purity is preserved by construction.** `src/Web4MDA.ts` carries **no static `node:` import**. Node-only capability (dependency provisioning, `fs`, generation) is reached through **dynamic import behind an environment guard**, so the existing browser-clean gate on the generated JS keeps passing. The class's own doc contract — environment-agnostic, runs as a browser ES module — is binding, not decorative.
4. **The Node 22 shim is reused, not rewritten.** `scripts/node22.mjs` already resolves and re-spawns Node ≥ 22 (probe-injected, testable, gated by `test/Node22.test.ts`). It stays as the outer shim of the single script. DRY: nothing re-implements version resolution.
5. **`package.json` is under unit management.** Its **model is the source of truth and the file is generated**, like every other artifact of this repo. A **minimal committed seed** — name, `type`, `engines`, and the one `start` script — breaks the bootstrap paradox (the file is also the bootstrap); `start()` then regenerates and verifies the full file from the model. **Dependencies are units**, not hand-edited strings: this is what *"manage its own npm units"* means.
6. **Only `Web4MDA` self-starts.** Its trailing `Web4MDA.start();` remains the single module-level call [radical-oop.md](radical-oop.md) §2 permits. **Every other component declares `static start()`**, invoked by the runtime or the loader **after its class code has been loaded**, and that method performs **all type initialisation**. `start()` stays **ONE** method — type-init plus entry-guard via `super.start(argv, entry)` ([model-json.md](model-json.md) R5); there is never a second initialisation path.
7. **Every class holds a reference to its own `ClassModel`.** That reference is the **basis for static reflection and self-description**, and **the accessor is the `type()` getter on `UcpComponent`** (`src/UcpComponent.ts`). After load-and-start, any class answers `type()` with its own model — at any time, without consulting a catalog, a store, or a file. `Mof` (`src/Mof.ts`) is **extended** to carry it (`Mof.of`, `initialize`, `own` are reused, not replaced); the catalog's `ClassModel`s must **reach the classes themselves** instead of sitting unattached. This occupies the role ONCE 4.3.0 gives `TypeDescriptor`, sharing none of its code.
8. **Every path is relative.** Nothing in `src/` contains an absolute path literal, and nothing assumes where the repository lives. Paths resolve from the **Web4MDA root, located via `.git`**. The target this serves is stated below.

## Target direction — and what is deliberately out of scope

Tron, 2026-09-24: *"the target is to have under gen an EAMD.ucp folder later stuctured the same way as in /var/dev/. everything mus always be relative to that folder, that can be basically anywhere on a system but always relative to the Web4MDA roor .git obviously."*

`gen/` is heading toward a **`gen/EAMD.ucp/`** tree laid out exactly as `/var/dev/EAMD.ucp` (`Components/<tla>/EAM/<layer>/<Name>/<Version>/…`), and that tree may sit anywhere on any machine. Rule 8 exists so this arc cannot contradict that destination.

**DEFERRED to its own spec and plan** (Tron: *"but that is to big for one plan"*) — named here so the direction is on the record and nobody starts them by accident: **Namespaces · UcpComponentFolders · VersionFolders · Unit storage for all of a component's units.** Those four produce the `EAMD.ucp` structure. This spec stops at the entry point, package.json-as-a-unit, and the `type()` reflection contract.

Also still held, unchanged by this spec: the one-store (`mof.md` endgame iii), self-description **B** in full, folder population, `UcpUnit` generics.

## Acceptance criteria (oopTester gates each, every one failable)

- **AC1 — cold start works.** On a tree with **no `node_modules`**, bare `npm start` provisions its own units, produces every `gen/` target, and exits 0; seed a missing dependency → **RED**. It must run on a real tree in a child process; the `node_modules`-symlink fixture must **not** be used to fake it.
- **AC2 — one verb.** `package.json` declares exactly one script; seed a second → **RED**.
- **AC3 — every step awaited.** When `start()` resolves, all four generate targets exist on disk; seed a dropped `await` → **RED**.
- **AC4 — browser purity holds.** `src/Web4MDA.ts` has no static `node:` import and its generated JS stays browser-clean; seed one → **RED**.
- **AC5 — package.json reproduces.** The committed `package.json` equals generator output; seed a hand-edit → **RED**.
- **AC6 — the seed suffices.** From the seed alone, `npm start` reaches a fully generated `package.json`; seed a removed model field → **RED**.
- **AC7 — `type()` answers the class's own model.** For **every** catalogued class, after load and start, `type()` returns that class's own `ClassModel` (name and uuid match the catalog), asserted **over the catalog, never a hand list**; seed a class whose model is not wired → **RED**. The assertion holds identically for a class loaded by ONCE from a bytestream and one statically imported ([once.md](once.md)).
- **AC8 — `start()` stays ONE method.** Type-init plus entry-guard through `super.start(argv, entry)`; seed a second initialisation path → **RED**.
- **AC9 — the held store stays untouched.** No class reaches the one-store; seed such an import → **RED**.
- **AC14 — no gate reads a truncated status.** Every gate that judges tree cleanliness or reproduction reads `git status --porcelain` **whole** — never through `head`, `tail`, or a branch-line-only form such as `git status -sb | head -1`; seed a truncated read into a gate → **RED**. Paid for, not theoretical: that exact truncated form prints only the branch line, hid a dirty `src/Web4MDA.ts` for two days, and produced a false "tree clean" report from the spec owner to Tron. The `/context` panel itself advises `head`/`tail` — a vendor hint is **input, not authority**.
- **AC15 — root-relative only.** No absolute path literal in `src/`, and the suite passes with the repository checked out at a different path; seed an absolute path → **RED**.

## Amendments to existing specs (appended there, never restated here)

- **[mof.md](mof.md) §6 / §6a** — the pipeline no longer lives in `package.json`, and "every script wrapped" now derives over **one** script.
- **[radical-oop.md](radical-oop.md) §4** — `static start()` is additionally the **type-initialisation** point: after it, the class answers `type()`.
- **[model-json.md](model-json.md) R5** — unchanged in force; rule 6 above is its extension, not a replacement.
- **[thinglish.md](thinglish.md) convention 8** — `X.mof` now carries the class's own `ClassModel`, reached through `type()`.
- Genuinely uncovered by any spec before this one, and therefore introduced here: **dependency provisioning** (`npm install` as a managed concern) and the **single published entry point**.

## Ownership

**oopPO** owns this spec (the WHAT and the acceptance criteria). **oopExpert** implements and owns all mechanics — member placement, the dynamic-import boundary, the `Mof`/`type()` wiring, the package-json unit's shape. **oopTester** gates every AC above, each proven failable by seeding its violation. **TRON rules DONE** — chain-complete is not Done.
