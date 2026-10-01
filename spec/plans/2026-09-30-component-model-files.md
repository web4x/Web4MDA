<!-- PLAN RECORD. Approved by Tron via Claude Code plan mode on 2026-09-30 (~17:30). Original location: /root/.claude/plans/toasty-knitting-token.md (that single plan file is OVERWRITTEN by each new plan; this copy in git is the durable record). -->

# Plan: file units that do I/O (DefaultFile → NodeJSFile, BrowserFile) and component-owned models (Web4MDA)

## Context

Tron, 2026-09-30 (verbatim, banked in oopPO's anchor 0b56718a):

> "we will have a lot of work on the model shoetly. so keep the copz-on-init hold until we go for it. lets look at the m1Catalog. its code stzle is well with the new xyz().init(modelJSON). but each type of UcpComponent should basically own its own model code. so a UcpComponent has a src and a test folder. add a model folder, that has that caltalog like model source, that generates its src. the generator should use DefaultFile/NodeJSFile naming, BrowserFile to generate the files and folders. so plan to make the DefaultFile a usable UcpComponent that wraps the nodejs functional file api shit in radical OOP way. the catalog just calls then the models from the ucpComponents"

**Measured today (Explore, Web4MDA ba257d8+):**
- **`src/MOF/M1/M1Catalog.ts`** is 10,295 hand-written lines: 67 `xxxClass(): ClassModel` methods in `new ClassModel().init({...})` style, and `classes()` is a literal list of all 67. One class owns every component's model, and no model folder exists anywhere.
- **`DefaultFile` and `DefaultFolder` do no I/O** (`src/DefaultFile.ts:11`, `src/DefaultFolder.ts:11`).
- **Raw `await import('node:fs')` sits in 9 places across 7 classes:**
  - `M1Class.save`
  - `M1Graph`
  - `M1Sample`
  - `M1Catalog` (generate and place)
  - `M2OoshClass`
  - `M2PlantUmlClass`
  - `NpmPackage.write` (atomic write + rename)
  - `OoshUnit`
  - `NodeShell` (exists; `spawnSync` in `run`)

  All of them call the sync variants; nothing uses `fs/promises`.
- **The spec already names the target** (`spec/ucp.md` T8): `DefaultFile` is the layer-2 radical-OOP wrapper of Node's async file API, and `BrowserFile` (layer 4) executes server-side through it. The D2 naming question was open until now.

**Tron's rulings (AskUserQuestion, 2026-09-30):**
1. **Naming:** `DefaultFile` is the layer-2 file-unit **contract**. `NodeJSFile extends DefaultFile` wraps Node's async fs. The same holds for `DefaultFolder` → `NodeJSFolder`. `BrowserFile` (layer 4) speaks the same contract.
2. **The repo mirrors the EAMD layout.** Each component is a folder `<Component>/latest/{model,src,test}`: `model/` is the hand-written catalog-style source, `src/` is **generated** from it and committed, and `test/` holds the component's own gates. `M1Catalog` shrinks to calling the component models.
3. **`BrowserFile` is built fully in this plan**, including server-side execution.
4. **Order:** file units first, then component models.

**Held (unchanged):** copy-on-init (Tron: "keep the hold until we go for it"); the Unit/scenario store (T5.2/3/5).

## Target shape

```
<repo>/Components/com/ceruleanCircle/Web4MDA/          ← same shape as gen/EAMD.ucp today
  latest/{model,src,test}/…                            ← the Package's own units
  NodeJSFile/latest/
    model/NodeJSFile.model.ts                          ← hand-written, catalog style: new ClassModel().init({...})
    src/<lang>/EAM/layer2/NodeJSFile.class.ts          ← GENERATED from model/, committed
    test/…                                             ← this component's gates
  BrowserFile/latest/{model,src/…/EAM/layer4/…,test}
  …
```

`M1Catalog.classes()` no longer lists 67 methods. It **asks each component for its model**, discovered from the component tree and derived, never hand-listed.

## Rules (spec 12, `spec/component-model.md`, owned by oopPO; T8 in `ucp.md` amended in place)

1. **File units do I/O through methods, never through a raw fs call.**
   - `DefaultFile` declares the contract: `read()`, `write(text)`, `exists()`, `remove()`.
   - `DefaultFolder` adds: `create()` (mkdir), `list()`, `file(name)`, `folder(name)`.
   - **Paths are never passed in.** A unit's location is its derived `path` (T2).
   - All of these are async, because Node's `fs/promises` is async.
2. **`NodeJSFile` / `NodeJSFolder` (EAM layer 2)** implement the contract over `fs/promises`.
   - They reach it by dynamic import, so browser purity holds (bootstrap rule 3).
   - **The ONLY classes allowed to import `node:fs`** are these two, plus stage-0 `scripts/`, which is exempt.
   - The atomic write (temp file + rename) becomes a method (`writeAtomic`), used by `NpmPackage`.
3. **`BrowserFile` / `BrowserFolder` (EAM layer 4, Processes)** implement the same contract in the browser: `fetch` to a server-side **`FileServer`** UcpComponent, which executes each operation through `NodeJSFile`/`NodeJSFolder`.
   - **Security (part of this plan, authorised by approving it):**
     - bound to **127.0.0.1 only**;
     - **jailed to the repository root** (resolved via `NodeShell.packageRoot()`);
     - any path that escapes the root (`..`, absolute paths, symlinks leaving the root) is **refused**;
     - the operation set is exactly the contract (read / write / exists / remove / create / list), nothing else;
     - no shell execution.
   - **Protocol:** one JSON request `{operation, path, content?}` → one JSON result or error. The path is the unit's derived path relative to the root.
4. **A component owns its model.**
   - `<Component>/latest/model/` holds the hand-written catalog-style source of that component's classes: the class and its models or interfaces per rule 6.
   - The model **generates** `src/`.
   - `src/` is committed and is **never hand-edited**. A gate regenerates it and compares.
5. **`M1Catalog` aggregates.** `classes()` walks the component tree and collects each component's models.
   - The placed-`M1Catalog` exemption (eamd-ucp rule 9) is revisited: once models live in components, M1Catalog carries **no model data of its own**. Its own model can move into `M1Catalog/latest/model/` like any other component's.
6. **The repo layout = the EAMD layout.**
   - `package.json`, `scripts/`, `spec/` and `node_modules` stay at the repo root. The component tree lives at `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/`.
   - `gen/EAMD.ucp` becomes redundant for everything the component folders now hold. Its removal is the last step, once nothing reads it.

## Increments (oopExpert builds, oopTester gates failable both ways on isolated clones, oopPO verifies every sha, Tron rules DONE)

| # | What | Gate highlights |
|---|---|---|
| 0 | **Spec 12** + T8 amendment + plan record in `spec/plans/2026-09-30-component-model-files.md` + index Plans row (oopPO; doc gates before push) | Spec.test green |
| 1 | **`DefaultFile`/`DefaultFolder` contract + `NodeJSFile`/`NodeJSFolder` over `fs/promises`**. Folder `create`/`list`/`file`/`folder`; `writeAtomic`. | Round trip on a temp root. Every operation is failable (seed a sync fallback, a stored path string, a swallowed error → RED). Generated JS executes. Browser purity holds. |
| 2 | **Route all 9 raw fs sites through `NodeJSFile`/`NodeJSFolder`** (`M1Class.save`, `M1Graph`, `M1Sample`, `M1Catalog`, `M2OoshClass`, `M2PlantUmlClass`, `NpmPackage` via `writeAtomic`, `OoshUnit`, `NodeShell.exists`). `NodeShell.run` (spawn) stays, outside the file contract. | **Derived scan: no `node:fs` import outside the two NodeJS classes** (a seeded raw import → RED). `gen/` byte-identical before and after (pure refactor). Pipeline green. |
| 3 | **`BrowserFile`/`BrowserFolder` + `FileServer`** (layer 4 + server executor), with the rule-3 security. | Real HTTP in a child process. Traversal, absolute path and symlink escape are **refused** (each seeded). Binding is 127.0.0.1 only. A browser-side round trip through the server equals the NodeJS round trip. |
| 4 | **Repo mirrors the EAMD layout.** Move sources and tests into `EAMD.ucp/Components/…/<Component>/latest/{src,test}`; update `tsconfig`/`vitest`/bootstrap paths; `npm start`/`npm test` stay cold-green. | Every former `src/X.ts` sits at its layout path. `npm start`/`npm test` stay cold-green (AC1/AC19). Pipeline green. |
| 5 | **Component-owned models.** Split `M1Catalog`'s 67 methods into each component's `model/`; `classes()` becomes a derived walk; each model generates its component's `src/` **through `NodeJSFile`**; `src/` is committed as generated. | The generated `src/` equals the committed `src/` for every component (derived). A seeded hand-edit in `src/` → RED. `classes()` has no literal list (seed one → RED). Catalog equals the components on disk. |
| 6 | **Retire the redundant `gen/EAMD.ucp` parts** + the rule-9 exemption review. | Nothing reads `gen/` for what components hold. `gen/` equals pipeline output. |

**Reuse:**
- Tree/Folder/UcpComponent `add` and the derived `path`/`breadcrumb` (`src/UcpUnit.ts:98-104`, `src/UcpComponent.ts:78-83`).
- `M1Layout.ownerOf`/`classFolder`/`layerOf` (rule-6 grouping and layers, `src/MOF/M1/M1Layout.ts:93-116`).
- The `OoshUnit` dynamic-import pattern (`src/OoshUnit.ts:69-72`).
- `NpmPackage`'s atomic write (`src/NpmPackage.ts:84-93`) → `writeAtomic`.
- `NodeShell.packageRoot()` as the file root.
- `PlantUmlServer` as the precedent for an HTTP-talking UcpComponent.

**Team and health:**
- oopExpert builds 1 → 6.
- oopTester gates each increment once.
- Before each heavy increment (3, 4, 5), the SM renders a panel for the builder and the gater, with a marker rewind if either is above ~65.
- oopPO (~78) takes its deep rewind right after this plan is approved and the spec is written.

## Verification

- Each increment: the full suite on an **isolated clone of the exact sha** (guarded checkout), cold `npm test`, and every new gate proven failable by seeding.
- **Increment 2:** `gen/` byte-identical; a derived no-raw-fs scan.
- **Increment 3:** a real HTTP child-process test, including the three escape attempts refused.
- **Increment 5:** regenerate every component's `src/` from its `model/`, then `git diff --exit-code`.
- `npm start` still produces every target from a cold clone.
