<!-- PLAN RECORD. Approved by Tron via Claude Code plan mode at 2026-09-30T09:55:26.630Z. Original location: /root/.claude/plans/toasty-knitting-token.md (that single plan file was OVERWRITTEN by each later plan, so this copy was RECOVERED verbatim from session transcript ~/.claude/projects/-var-dev-Workspaces-AI-Claude/1bae1524-edff-450c-9ed4-17f77511ea3e.jsonl line 15053, 2026-09-30, by oopPO). Kept as history: the spec is the authority; where they differ, the spec's later in-place amendments win. -->

# Plan: Tree = TreeNode, File ≠ Unit, UcpUnit extends File, Unit properties (Web4MDA)

## Context

Tron (2026-09-30) read the tree interface and its implementation and found several quirks. Measured at HEAD `a6db47c`:

- **`Tree` has only `parent`.** `children` lives in a separate `Container<T> extends Tree`.
- **`File → Unit → Interface`.** A File is a Unit and not a tree node.
- **`Folder extends File` only *declares* `implements Container<File>`.** Container is not in its prototype chain.
- **`UcpUnit implements Unit` only.** It is not a File, and becomes a file only indirectly through `UcpComponent → Folder`.
- **`UcpComponent.children: File[]`** rather than UcpUnits.
- **Every `DefaultFile` has `children` and an `add()`.** It inherits them from UcpComponent, so a "file" can hold children.
- **Two stale spots:** the catalog's `UcpComponent.typeArguments` includes `UcpUnit:['M']` but the runtime getter does not, and `spec/thinglish.md:67` still reads `[Displayable, Component]`.

**Tron's model, verbatim in substance (2026-09-30):**
- **Tree is a TreeNode** and keeps the name `Tree`: it has `parent: Tree` and `children: Tree[]` as default types.
- **A tree is a container, and so is a Folder.** `Container` retires into `Tree`.
- **Files are tree leaves with no children.**
- **UcpComponents are Folders, containers and trees**, and their children are UcpUnits.
- **"A file is not a unit. So it is UcpUnit extends File. Files are not by default units."**
- **A Unit is unique.** It has a uuid and **lives in ONE central place, only once**. It can be **referenced as `ln` links** in many places and **tracks its references in the `UnitModel`**.
- **Files can have independent copies.** A unit's "copies" **stay in sync**: locally because they are `ln` links, remotely by synchronisation on change.
- "Add that to the specs. Plan this diligently. On the basis of these properties we will later design the Unit and scenario store." **The store itself stays HELD.**

## Target model

```
Interface
 └─ Tree<C extends Tree = Tree>        parent: Tree | undefined · children: C[]     ← TreeNode; a tree IS a container
     └─ File                           a LEAF: children always empty (by value), no add(); derived path/breadcrumb; NOT a Unit
         ├─ Folder                     a container: children: File[] + add()
         └─ UcpUnit<M> (implements Unit)   a File that is ALSO a unique Unit (uuid, central place, references)
             └─ UcpComponent<M> (implements Folder, Component, Displayable)   children: UcpUnit[]
                 └─ Package            children: UcpComponent[]  (a UcpComponent IS a UcpUnit ✓)
Unit (interface, extends Interface)    uuid · references (tracked in UnitModel) · one central location
Component (interface) extends Tree     init/isInitialized (unchanged)
Container                              RETIRED (its job = Tree's child type parameter C)
```

**Type-level constraint** (for oopExpert, measured reasoning): File's leaf-ness is **by value**, not by type. If File typed `children` as an empty tuple, `Folder extends File` could not narrow it to `File[]` (TS rejects the override). So:
- `File.children` is a readonly getter returning a frozen `[]`, typed `Tree[]`.
- `add()` exists only on containers (Folder, UcpComponent).
- Folder narrows `children` to `File[]`, which is valid covariance because File is a Tree.

## Rulings (Tron, 2026-09-30) and what stays open

**Files vs file components — RULED by Tron:** "nodejs files do not have a uuid … but DefaultFile which is a UcpComponent should have a uuid and be a unit."
- The `File` interface is the contract of a **raw file**: a tree leaf, not a unit, no uuid. It is what a Node.js fs file is.
- **`DefaultFile` is a `UcpComponent`**, and therefore a UcpUnit (a unit with a uuid, tracked references) and a Folder (a container of its own unit files). **Design A (`spec/ucp.md:42`) stands.**
- **EAM layer2:** `DefaultFile` is the radical-OOP UcpComponent **wrapper of Node.js asynchronous file functions**.
- **EAM layer4 (Processes):** a browser-loadable **`BrowserFile`** whose operations are **executed server-side** by the `DefaultFile`, which in our Node.js special case is a `NodeJSFile`.

**D1 — DISSOLVED by that ruling.** "Model extends Unit" (09-15) stays consistent: every object with a model is a unit, and raw fs files are not objects with models, so they carry no uuid. No Model/Unit split is needed.

**Open, not blocking:**
- **D2 naming.** Is the layer-2 server-side class named `DefaultFile`, or `NodeJSFile` in this Node.js case? Nothing is renamed until Tron says so.
- **D4.** `BrowserFile` (layer4) and the async fs wrapping of `DefaultFile` are later increments; this plan records them in the spec but does not build them.

**D3 — `ln` link kind** (store-level, recorded now, not built).
- "Lives in ONE central place" plus references favours **symbolic links (`ln -s`) pointing at the central location**, because a hard link has no distinguished original.
- The spec states the *property* (every reference resolves to the one unit, and an edit through any reference changes that one unit) and leaves the mechanism to the store spec.

## Increments (oopPO writes spec; oopExpert builds; oopTester gates, failable both ways; Tron rules DONE)

| # | What | Critical files |
|---|---|---|
| 0 | **Spec** (oopPO, doc gates before push) — details below | `spec/ucp.md`, `spec/thinglish.md`, `spec/eamd-ucp.md` |
| 1 | **Tree = TreeNode**, File a non-unit leaf, UcpUnit extends File — details below | `src/Tree.ts`, `src/Container.ts` (delete), `src/File.ts`, `src/Folder.ts`, `src/UcpUnit.ts`, `src/UcpComponent.ts`, `src/Package.ts`, `src/Component.ts`, `src/MOF/M1/M1Catalog.ts` (Tree 336, Container 376, File 7118, Folder 7160, UcpUnit 6916, UcpComponent 7247, Package 8276) |
| 2 | **Unit properties in the model** (no longer blocked) — details below | `src/Unit.ts`, new ~~`src/UnitModel.ts`~~ *(never built — struck 2026-10-12, oopPO: measured over all history by oopTester's ARM7 plan-citation gate; the dated promise is kept as record)*, `src/Model.ts` |
| — | **LATER, spec'd only:** `DefaultFile` as the layer-2 async Node fs wrapper; `BrowserFile` at layer4 executing server-side through DefaultFile/NodeJSFile | — |
| — | **HELD, spec'd only:** the Unit and scenario store (central location, `ln` mechanism, remote sync) | — |

**Increment 0, the spec:**
- `ucp.md` §U is rewritten: File vs Unit; the unit properties (unique, uuid, ONE central place, referenced via `ln` links, references tracked in `UnitModel`, copies stay in sync locally by link and remotely by synchronisation); files are non-unit leaves; `UcpUnit extends File`.
- `ucp.md` §C: UcpComponent is a container of UcpUnits.
- Design A **confirmed**: DefaultFile is a UcpComponent, a unit and a folder.
- Record the file layers: raw Node fs file = `File` leaf, no uuid; layer2 `DefaultFile` = the async fs wrapper, a unit; layer4 `BrowserFile` executes server-side through it.
- `thinglish.md`: interfaces table (Tree = TreeNode with `C`, Container retired, File leaf), plus the stale line 67 fixed.
- `eamd-ucp.md` rule 4 is aligned.
- D1–D3 are recorded as open.

**Increment 1, Tree = TreeNode:**
- `Tree<C = Tree>` gets `parent` and `children`. Container is retired (class, catalog entry, gates).
- `File extends Tree` is a leaf: frozen empty children, no `add`, derived path. It no longer extends Unit.
- `Folder extends File` is a container (`children: File[]`, `add`).
- `UcpUnit extends File implements Unit`, and gains `parent` plus the derived path.
- `UcpComponent.children: UcpUnit[]`; `Package` stays `UcpComponent[]`.
- Fix the `typeArguments` catalog/runtime mismatch.
- Everything is modelled in `M1Catalog` and the generator reproduces `src/`. Repoint the pinned tests: `Folder.test.ts` 69-152, `Package.test.ts` 39-92, `M2ThinglishClass.test.ts` 67-167, `M1GraphFocus.test.ts` 41-53, `Boilerplate.test.ts` 122-135.

**Increment 2, unit properties:**
- The uuid stays where "Model extends Unit" put it.
- **Add `references`**: the places a unit is linked from. Use `RelationshipModel` kind `references`, which already exists at `src/RelationshipModel.ts:12`. They are tracked in the unit's model, so `UnitModel` is a named place for that, or the field goes on `Model`; the design is oopExpert's, and the spec states the WHAT.
- `Unit` exposes `references`.
- **No store, no linking, no sync.** Properties only.

**Reuse:**
- Thinglish convention 5 (`typeParameters`/`typeArguments`), already rendered by every JS-family M2 class.
- `RelationshipModel` ends with `redefines` (how Package narrows children today, `M1Catalog.ts:8326-8331`).
- `UcpComponent.breadcrumb`/`path` derivation (`UcpComponent.ts:76-83`), which moves down to the leaf level (File/UcpUnit).
- `Namespace.declare` / `M1Layout`, which walk `children`/`add`. They stay on containers only.

**Team:** oopExpert (52, fresh) builds; oopTester (61) gates. SM panels before increment 1, which is medium-heavy (a hierarchy change plus test repointing).

## Verification

Full suite on an **isolated clone of the exact sha** (guarded checkout), generated TS == `src/`, ~~`gen/thinglish.ts`~~ *(dead at its line, nothing created under it after; struck 2026-10-12, oopPO, measured by oopTester's ARM7 under the strict rule (kept only if the path existed at a commit AFTER the line); the dated text is kept as record)* type-checks. New failable gates:
- **Leaf:** a File's `children` is empty and frozen, and File has no `add`. Seeding an `add` on File, or a child pushed into a File → RED.
- **Not a unit:** `File` does not reach `Unit` in its chain or its `implements`. `UcpUnit` is `instanceof File` and realises `Unit`. Seeding `File extends Unit` → RED.
- **Containers:** Folder and UcpComponent `add` and narrow children. A non-UcpUnit File as a UcpComponent child is refused (a type check plus a runtime guard, seeded).
- **Container retired:** no `src/Container.ts`, no catalog entry, no `Container` in any `implements`/`typeArguments` (a derived scan).
- **Diagrams regenerate** from the model: the whole-MOF graph shows the new chain (`File → Tree`, `UcpUnit → File`).
- **AC19:** cold `npm test` stays green.
- Tron rules DONE per increment.
