# UCP — Unit · Component · Package

**Plans that changed this spec** (git-tracked, recovered verbatim; the spec wins where they differ): [Tree/File/Unit plan (2026-09-30)](plans/2026-09-30-tree-treenode-unit.md)

*Spec 5. ★ **2026-09-30: the section "REVISED 2026-09-30" under U supersedes every statement below that a File is a Unit, that files are units, that `Container` exists, or that `UcpComponent.children` are `File[]`.** Earlier text is kept struck or marked as history. **Read the body for the current shape** (`Component extends Tree`; `Container<T> extends Tree`, decoupled; `UcpComponent implements Folder` — Design A, 2026-09-17). The quotes below are the HISTORY of the directives, in order; the first is superseded by Design A and kept as Tron's words, not as the premise. — Tron, 2026-09-15 (superseded 2026-09-17): "Components are unit containers, but not component containers. Container needs to be a templated class — not supported by TypeScript nor JavaScript — so we add it as a convention to Thinglish. Component containers are packages." — and, earlier the same day: "Classes and model classes and all files are units. Define an interface Unit implemented by Model — units enforce the uuid — so Model extends Unit. Components are composed from units and need to comply to 4 principles which we evaluate later. Packages are components composed of components. Components obviously implement Tree."*

UCP is the composition law of Web4MDA: what a thing IS at each grain. Every UCP term is a class or a Thinglish interface in `src/` ([thinglish.md](thinglish.md)) and therefore a catalogued, generated M1 class ([mof.md](mof.md)).

## U — Unit

### REVISED 2026-09-30 — Tree = TreeNode · File ≠ Unit · UcpUnit extends File (Tron)

Tron, verbatim: *"Tree should be like a TreeNode, but keep the name Tree. but a TreeNode has a parent of type TreeNode and an array of children[] :TreeNode as default types. so Folder is a tree node but also file is a tree node. UcpComponents are TreeNodes but of UcpUnits. also a UcpUnit is a File"* · *"a tree is a container. as a folder is a container. files are tree leaves with no children. UcpComponents are Folders and containers and trees"* · *"a file is not a unit. so it is UcpUnit extends File. files are not by default units. units are unique and have a uuid and live in a central place only once. they can be referenced as ln links in linux at multiple places and track their references in the UnitModel. files can have copies. unit copies stay in sync, either because they are local ln links or remote synchronized on changes. … on the basis of these properties we will later design the Unit and scenario store."* · *"nodejs files do not have a uuid.... but DefaultFile which is a UcpComponent should have a uuid and be a unit. EAM layer2 is the radical OOP UcpComponent wrapper for nodejs asynchronous file functions. the EAM layer4 is the browser loadable version of a BrowserFile which operations are executed on the server side DefaultFile or NodeJSFile in our special case."*

**Rules:**
- **T1 — Tree is a TreeNode and a container.** `parent: Tree | undefined` and `children: C[]` with `C extends Tree = Tree` (a template, [thinglish.md](thinglish.md) convention 5). **`Container` is RETIRED into Tree** — its job is Tree's child type parameter. **AS BUILT (inc 1, 3537db5, oopPO-accepted deviation):** the template is `Tree<C extends Tree<any>>` — TypeScript forbids the self-referential default (TS2716), so `any` in the bound is FORCED, not chosen.
- **T2 — A File is a tree LEAF and NOT a Unit.** Its `children` are always empty (frozen, by value) and it has no `add()`; `path` and `breadcrumb` are derived by walking `parent` ([eamd-ucp.md](eamd-ucp.md) rule 1). A File has **no uuid** — a Node.js filesystem file is exactly this. **Files can have independent copies.** **AS BUILT (6dca1cb, oopPO-ruled 2026-09-30):** the leaf's `children` is ONE shared `Object.freeze([])` held by `UcpUnit` — a push THROWS; a fresh `[]` per read is FORBIDDEN because a push into it succeeds and silently vanishes. Accepted deviation: the leaf VALUE lives on `UcpUnit`, because `File` is a bodiless interface and cannot hold one. Gated: Tree.test LEAF seeds (holds / vanishes / has add → RED).
- **T3 — A Folder is a File that contains:** `Folder extends File`, `children: File[]`, `add()`.
- **T4 — `UcpUnit extends File implements Unit`:** a unit is a file that is ALSO unique; files are not units by default. **RULED 2026-09-30 (oopTester finding 1, confirmed on source):** a unit ALWAYS has its model, hence its uuid — `NodeShell` extended `UcpUnit` with no model, so `init().uuid` was empty (a unit without a uuid). Fix is **by construction**: `UcpUnit.defaultModel()` is ABSTRACT, so a concrete `UcpUnit` without a model does not compile; NodeShell gets its model.
- **T5 — Unit properties** (the foundation of the future Unit and scenario store):
  1. A unit is **unique**: it has a **uuid**.
  2. It **lives in ONE central place, only once**.
  3. It may be **referenced from many places as `ln` links**. Property: every reference resolves to the one unit, and an edit through any reference changes that one unit. Mechanism (recommended: a symbolic link pointing at the central location, since a hard link has no distinguished original) belongs to the store spec.
  4. It **tracks its references in its model (`UnitModel`)**.
  5. **Unit "copies" stay in sync** — locally because they are `ln` links, remotely by synchronisation on change. (Contrast T2: file copies are independent.)
- **T6 — `UcpComponent extends UcpUnit implements Folder, Component, Displayable`:** a container **of UcpUnits** — `children: UcpUnit[]`. **`Package`**: `children: UcpComponent[]` (a UcpComponent is a UcpUnit). **CORRECTED 2026-09-30 by Tron's two rulings — my earlier premise ("a Package's children are only UcpComponents") was wrong: a component's first child is its Version (eamd-ucp.md rule 4), and `Version.child()` attached it by a 2nd path that bypassed the refusal while `children` HID it.** ★ **RULE (Tron): a container's `children` is NEVER a filtered view** — filtering is silent hiding. `children` = everything held (Version folders included). Narrowed sets are NAMED derived views: `Package.components`; `NpmPackage.dependencies` is its OWN relationship, not a filter over children. A narrowed `add()` refuses only what can never belong (a Package accepts its Versions and its sub-components); every attach goes through ONE path (`add`), so no second path can bypass a refusal. ~~**RULED 2026-09-30 (oopTester finding 2, confirmed on source):** a narrower container REFUSES, it never hides — `Package` accepted `add(nodeShell)` and then filtered it out of `children` (silent loss, the vanishing-leaf family). `Package.add(child: UcpComponent)`: `tsc` rejects a non-component and the runtime throws. Accepted deviation (inc 1): `NpmPackage` exposes its dependencies through a getter plus `add`.~~
- **T7 — `Model extends Unit` (Tron 2026-09-15) STANDS:** every object with a model is a unit; raw filesystem files are not objects with models, so they carry no uuid.
- **T8 — `DefaultFile` is a `UcpComponent`**, therefore a unit (uuid) and a folder — Design A stands. **EAM layer2:** `DefaultFile` is the radical-OOP UcpComponent wrapper of **Node.js asynchronous file functions**. **EAM layer4 (Processes):** a browser-loadable **`BrowserFile`** whose operations are **executed server-side** by the `DefaultFile` — a `NodeJSFile` in our Node.js case. *Open:* the class name `DefaultFile` vs `NodeJSFile`; *not built yet:* the async fs wrapping and `BrowserFile`.
- **HELD:** the central place, the `ln` mechanism and remote synchronisation are the **Unit and scenario store**, designed later on T5.

**Increments (oopPO ranks; oopExpert builds; oopTester gates; Tron rules DONE):** (1) T1–T4, T6 reshape — Container retired, File a non-unit leaf, `UcpUnit extends File`, `UcpComponent.children: UcpUnit[]`, the catalog/runtime `typeArguments` mismatch fixed; (2) T5.4 — `references` in the unit's model (`RelationshipModel` kind `references`), properties only, no store; later: T8's async wrapper and `BrowserFile`.

**Acceptance (all failable, on an isolated clone of the named sha):** a File's `children` are empty and frozen and File has no `add` (seed either → RED) · `File` reaches neither `Unit` in its chain nor in `implements`, `UcpUnit` is `instanceof File` and realises `Unit` (seed `File extends Unit` → RED) · a non-UcpUnit File as a UcpComponent child is refused (type + runtime guard) · no `Container` anywhere in `src/`, the catalog, `implements` or `typeArguments` (derived scan) · the whole-MOF diagram regenerates from the model with `File → Tree` and `UcpUnit → File` · cold `npm test` stays green.


*The JSON form of every model — `toJSON()` + typed `init(json)` — is spec/model-json.md (oopPO-owned); a component-folder's model file is that output.*

**A unit is anything with a uuid.** Classes, model classes, ~~files,~~ attributes, methods, relationships, imports — all units. *(files: SUPERSEDED 2026-09-30, T2 — a file is not a unit.)*

- `Unit` (`src/Unit.ts`) is a Thinglish interface: `abstract class Unit extends Interface { abstract get uuid(): string; }`. It *enforces* the uuid: nothing can be a `Unit` without one.
- `Model extends Unit` (`src/Model.ts`): every model is a unit. `TypedModel` is where the uuid is minted (`crypto.randomUUID()` at birth, D1); every `XModel` inherits it. The catalog gate walks every class model and every attribute / method / relationship / import model inside it and asserts a v4 uuid on each.
- **The empty model.** Radical-oop §3 keeps its law — before `init()` an object holds the empty JSON `{}` and the gate checks it — but `{}` has no uuid, so it is *not* a unit. It is typed `Partial<Model>`: *a model with nothing yet*. `UcpComponent.model`, `init(model: Partial<Model>)`, `defaultModel(): Partial<Model>` carry that type; a concrete `defaultModel()` returns a real `Model`. This is the one place where "not yet a unit" is representable — deliberately, at the boundary, never inside a unit.

### The U as a base class — `UcpUnit<M>`

*(2026-09-21: `UcpUnit<M extends Model = Model>` / `UcpComponent<M>` — the model class is a type parameter for typed init and a declared runtime binding for the framework; see thinglish.md convention 8 and spec/model-json.md R1–R5.)*

*(2026-09-17, later the same day: with File a complete component, `UcpUnit` has `UcpComponent` as its only subclass. It stays — the unit machinery and the component behaviour are different things, and the layering is what let File move up without duplicating anything. Collapsing it is a one-line design call for Tron if he prefers.)*

~~Tron: *"in linux everything is a file, and files implement Unit."* A File has a model and therefore a uuid.~~ *(SUPERSEDED by Tron 2026-09-30: "a file is not a unit" — T2/T4; kept as history.)* The §3 machinery does not live only in `UcpComponent`: `UcpUnit` (`src/UcpUnit.ts`, abstract, `implements Unit`) is the base of **every class with a model** — `model: Partial<Model>`, `init()`, `isInitialized`, `uuid` (its model's), `defaultModel()` — and nothing else. `UcpComponent extends UcpUnit` adds Displayable + Component. This refines the DRY law of radical-oop §3: *classes with models extend `UcpUnit`; components extend `UcpComponent`*. `implements` is cumulative up the chain ([thinglish.md](thinglish.md) convention 3): `UcpUnit.implements = [Unit]`, `UcpComponent.implements = [Unit, Displayable, Component]`.

### File and Folder

| | is | has | implements |
|---|---|---|---|
| `File` (interface, ~~`extends Unit`~~ **`extends Tree`, a leaf, not a Unit — T2**) | the contract of a file: a unit with a `path` (later its MimeType) | — | implemented by `DefaultFile` and, through `Folder`, by every component |
| `Folder` (interface, `extends File`, ~~`implements Container<File>`~~ **a container, `children: File[]` — T3**) | the contract of a file that contains: `parent`, `children: File[]` | — | implemented by `UcpComponent` (every component) and `DefaultFolder` |
| `DefaultFile extends UcpComponent implements File` | the default file component (`FileModel`) | `uuid`, `name`, `path`, `parent`, `children` (a component is a folder) | `[Unit, Displayable, Component, Folder, File]` |
| `DefaultFolder extends UcpComponent implements Folder` | the default folder component (`FileModel`) | the same | `[Unit, Displayable, Component, Folder]` |

Because a Folder IS a File, sub-folders are children: ONE collection holds the whole filesystem tree, from three interfaces (`Container<T> extends Tree extends Interface`). **Settled 2026-09-17** — an interim `Container<Folder>` (folders contain folders) was tried and reverted by Tron himself ("obviously we do not want a folder-only tree"): plain files and sub-folders are the same `children`, no second collection. ~~Only the Folder contains.~~ Struck the same day: every component is a Folder (design A, above).

### The sample at M0

Tron: *"let Web4MDA create a sample md file in a folder and add all of them to the puml."* `Web4MDA.sample()` creates a DefaultFolder `sample` with one DefaultFile `readme.md` among its `children` — units with once-minted uuids. `M1Sample` (`src/MOF/M1/M1Sample.ts`) walks them along the MODEL's containment ends (the catalog's `contains` relationships of each unit's class), renders them through the PlantUML language as an **object diagram** (`M2PlantUmlClass.objectSource`: `object "readme.md : File"` with the unit's fields, `o1 *-- o2 : children`) into `gen/puml/Web4MDA-sample.puml` + `gen/svg/Web4MDA-sample.svg`, and realizes the file on disk (`gen/sample/readme.md`, its content = what the unit says about itself). `Web4MDA.generate()`'s sample step, run by `npm start`. Gate: `test/MOF/M1/M1Sample.test.ts` (2 objects, 1 link, committed == rendered, md on disk, svg real, failable by adding/removing children). The MimeType-class-first law arrives later through `FileModel` (binary, parser, MimeType) — nothing here forbids it.

## C — Component

~~**A component is a TREE NODE with a model — not a container** (Tron, 2026-09-17, via oopPO: File and Folder must be *complete* components, and a File does not contain; therefore containment is decoupled from Component).~~ **SUPERSEDED the same day by Tron, verbatim: *"a package is a folder. a ucpComponent is also a folder. so lets make file and folder interfaces to the ucpComponents. defaultFile implementing file and defaultFolder implementing folder both being ucpComponents."* and, ruling design A over B: *"all ucpComponents are folders holding their unit class and model files. that is absolutely correct!"*** — so: **every UcpComponent is a Folder** (a tree node whose `children` are the Files of its own folder: its unit class file and its model file(s)), and the earlier "a file does not contain" no longer holds — a DefaultFile is a component and therefore a folder too; what makes it a *file* is the `File` contract it declares. A component is composed of units through its model and is a unit itself.

- `Component` (`src/Component.ts`) is a Thinglish interface that **`extends Tree`**: `init(model): this`, `isInitialized`, `parent` (0..1 — the Package or Folder it lives in). It declares no `children` of its own — those come with `Folder`.
- **`File` and `Folder` are Thinglish interfaces** (`src/File.ts`: `extends Unit`, `path`; `src/Folder.ts`: `extends File implements Container<File>` — `parent`, `children: File[]`). `Container<T> extends Tree` stays the templated containment contract.
- `UcpComponent` (`src/UcpComponent.ts`, abstract) `extends UcpUnit implements Displayable, Component, Folder` — `UcpComponent.implements` is `[Unit, Displayable, Component, Folder]` (a cumulative SET), `typeArguments { Container: [File] }`: every component has `parent`, `children: File[]` and `path`. All 13 subclasses — Web4MDA, Package, DefaultFile, DefaultFolder, and the MOF machinery (`M3Element`, every `M2*` language, `M1Class/Catalog/Graph/Sample`, `PlantUmlServer`, `RadicalOopGate`) — are folders.
- **`DefaultFile extends UcpComponent implements File`** and **`DefaultFolder extends UcpComponent implements Folder`** (`src/DefaultFile.ts`, `src/DefaultFolder.ts`): the default components of the two contracts, both with a `FileModel` (name = file name, path). `DefaultFile.implements` = `[Unit, Displayable, Component, Folder, File]`; `DefaultFolder.implements` = `[Unit, Displayable, Component, Folder]` (no duplicate — implements is a set). On disk (`M1Sample`) a unit whose class DECLARES `File` is written as a file; the others are made as folders.
- **Next step, scoped, NOT built** (surfaced to oopPO): *populating* each component-folder's `children` with the actual `File` instances of its unit class file and model file(s) — Tron's "holding their unit class and model files" made real. That is the self-describing direction (mof.md "B") and touches the store; this reshape only establishes the shape.
  - `Unit` (via `UcpUnit`): a component's `uuid` is its model's (`''` before `init()`).
  - `Displayable`: `name` (defaults to the class name; later package-qualified), `displayName` (defaults to `name`), `icon`, `badge`, `description` — from its `ItemModel`.
  - `parent: Tree | undefined` and `children: File[]` — the relationship ends `parent: Tree 0..1 containedBy` and `children: File 0..n contains`, rendered as fields; `path` from a `FileModel` when the model is one.
- **The four principles** a component must comply with are Tron's to state; this spec reserves the section. Until they are written no gate claims compliance — a component is a component by structure, not yet by principle.

### The four principles (reserved)

1. —
2. —
3. —
4. —

## P — Package

**A package is the COMPONENT container: a component composed of components.**

- `Package extends UcpComponent implements Container<UcpComponent>` (`src/Package.ts`): "a package is a folder" (Tron) — a component (hence a Folder) that REDEFINES the folder's `children: File[]` as components (`override children: UcpComponent[]`, `RelationshipModel.redefines`), sound because every component is a Folder and so a File; `typeArguments { ...super, Container: [UcpComponent] }` (a later binding wins), `implements` `[Unit, Displayable, Component, Folder, Container]`.
- Its model is a `PackageModel` (an `ItemModel`); its `name` is the package path — `com.google.EAM.layer2` — which is what will qualify a class's `name` (`com.google.EAM.layer2.GoogleMapModel`, [radical-oop.md](radical-oop.md) §3).
- The template check JavaScript never had: `Package.typeArguments.Container[0] === UcpComponent`, and every child `instanceof` it.

## Gates (`test/Package.test.ts`, `test/Folder.test.ts`, `test/Model.test.ts`, `test/MOF/M2/M2ThinglishClass.test.ts`)

0. `test/Folder.test.ts`: `File`/`Folder` are interfaces (abstract, rooted in `Interface`, no attributes, abstract members); the `Interface` root declares `implements []` / `typeArguments {}`; EVERY UcpComponent (14 classes checked, machinery included) lists `Folder` and has `children`/`parent`/`path`; `DefaultFile`/`DefaultFolder` are UcpComponents with a `FileModel` and set-valued `implements`; a Package is a Folder of components; a DefaultFolder of DefaultFiles and sub-folders links up as a tree; every class declaring `implements` with a superclass has an implementing ancestor (so `super.implements` exists); generated Thinglish.js executes the same structure; failable.

1. `Model`'s prototype is `Unit`, `Unit`'s is `Interface`; every catalogued class model and every unit inside it (attributes, methods, relationships, imports) has a v4 uuid; `{}` is a legal `Partial<Model>` and has no uuid.
2. `Component`'s prototype is `Tree` (`typeArguments` `{}`, inherited from the root); `Container.typeParameters` = `['T']`; `UcpComponent.implements` = `[Unit, Displayable, Component, Folder]`, `typeArguments { Container: [File] }`; a component has a `parent`, `children: File[]` and `path`; an uninitialized component has uuid `''`, an initialized one its model's.
3. `Container`'s prototype is `Tree`, `Tree`'s is `Interface`; a Package holds components as `children` and is their `parent`.
4. `Package` passes the radical-OOP gate; uninitialized it holds `{}`; named `Package` by default and by its `PackageModel.name` when given; `Package.typeArguments` = `{ Container: [UcpComponent] }`; every child `instanceof` that binding; `Package.implements` adds `Container`.
5. Generated: TS reproduces `src/Container.ts` (generic header), `Package.ts` (`override children`); `gen/thinglish.ts` type-checks; both dialects carry `typeParameters` / `typeArguments` and, loaded, answer them at runtime.
