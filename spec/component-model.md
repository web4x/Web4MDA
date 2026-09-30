# Component-owned models and file units that do I/O

*Spec 12 — Tron, 2026-09-30. Owner: oopPO. oopExpert builds, oopTester gates, Tron rules DONE. Plan: [plans/2026-09-30-component-model-files.md](plans/2026-09-30-component-model-files.md).*

## Tron's directive (verbatim, 2026-09-30)

> "we will have a lot of work on the model shoetly. so keep the copz-on-init hold until we go for it. lets look at the m1Catalog. its code stzle is well with the new xyz().init(modelJSON). but each type of UcpComponent should basically own its own model code. so a UcpComponent has a src and a test folder. add a model folder, that has that caltalog like model source, that generates its src. the generator should use DefaultFile/NodeJSFile naming, BrowserFile to generate the files and folders. so plan to make the DefaultFile a usable UcpComponent that wraps the nodejs functional file api shit in radical OOP way. the catalog just calls then the models from the ucpComponents"

**Rulings (Tron, AskUserQuestion, 2026-09-30):** `DefaultFile` is the layer-2 file-unit **contract** and `NodeJSFile extends DefaultFile` wraps Node's async fs (same for `DefaultFolder`/`NodeJSFolder`); the **repo mirrors the EAMD layout** (`<Component>/latest/{model,src,test}`); **`BrowserFile` is built fully** in this plan, server-side execution included; order **files first, then models**. **Held:** copy-on-init; the Unit/scenario store (ucp.md T5.2/3/5).

## Rules

1. **File units do I/O through methods, never through a raw fs call.** `DefaultFile`: `read()`, `write(text)`, `exists()`, `remove()`. `DefaultFolder` adds `create()`, `list()`, `file(name)`, `folder(name)`. Paths are never passed in — a unit's location is its derived `path` (ucp.md T2). All operations are async.
2. **`NodeJSFile` / `NodeJSFolder` (EAM layer2)** implement the contract over `fs/promises`, reached by dynamic import (bootstrap rule 3). **They are the ONLY classes that import `node:fs`** (stage-0 `scripts/` exempt). The atomic write (temp file + rename) is the method `writeAtomic`, used by `NpmPackage`.
3. **`BrowserFile` / `BrowserFolder` (EAM layer4, Processes)** implement the same contract in the browser via `fetch` to a **`FileServer`** UcpComponent that executes each operation through `NodeJSFile`/`NodeJSFolder`. **Security (authorised by Tron's plan approval):** bound to **127.0.0.1 only**; **jailed to the repository root** (`NodeShell.packageRoot()`); any path escaping the root — `..`, an absolute path, a symlink leaving the root — is **refused**; the operation set is exactly the contract; no shell execution. **Protocol:** one JSON request `{operation, path, content?}` → one JSON result or error; `path` is the unit's derived path relative to the root.
4. **A component owns its model.** `<Component>/latest/model/` holds the hand-written catalog-style source (`new ClassModel().init({...})`) of that component's classes (its class + its models / interfaces per [eamd-ucp.md](eamd-ucp.md) rule 6). The model **generates** `src/`; `src/` is committed and never hand-edited.
5. **`M1Catalog` aggregates.** `classes()` walks the component tree and collects each component's models — derived, never a hand list. The placed-`M1Catalog` exemption ([eamd-ucp.md](eamd-ucp.md) rule 9) is reviewed once M1Catalog carries no model data of its own.
6. **Repo layout = EAMD layout.** `package.json`, `scripts/`, `spec/`, `node_modules` stay at the repo root; the component tree lives at `Components/com/ceruleanCircle/Web4MDA/`. `gen/EAMD.ucp` is retired for whatever the component folders hold, last, once nothing reads it.

## Acceptance criteria (each failable: seed → RED → revert → GREEN, on an isolated clone of the named sha)

- **AC1 (inc 1)** — the NodeJS file units round-trip read/write/exists/remove/create/list on a temp root; a seeded sync fallback, a stored path string, or a swallowed error each RED; generated JS executes; browser purity holds.
- **AC2 (inc 2)** — a derived scan finds **no `node:fs` import outside `NodeJSFile`/`NodeJSFolder`** (seed a raw import → RED); `gen/` byte-identical before/after; Pipeline green.
- **AC3 (inc 3)** — real HTTP in a child process; `..`, absolute-path and symlink escapes are each REFUSED; the server binds 127.0.0.1 only; a BrowserFile round trip equals the NodeJS round trip.
- **AC4 (inc 4)** — every former `src/X.ts` sits at its layout path; `npm start` and `npm test` stay cold-green ([bootstrap.md](bootstrap.md) AC1, AC19).
- **AC5 (inc 5)** — for every component, the `src/` its model generates equals the committed `src/` (derived); a seeded hand-edit in `src/` → RED; `classes()` has no literal list (seed one → RED).
- **AC6 (inc 6)** — nothing reads `gen/` for what the components hold; committed `gen/` equals pipeline output.
