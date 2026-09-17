# UCP — Unit · Component · Package

*Spec 5 — Tron, 2026-09-15: "Components are unit containers, but not component containers. Container needs to be a templated class — not supported by TypeScript nor JavaScript — so we add it as a convention to Thinglish. Component containers are packages." — and, earlier the same day: "Classes and model classes and all files are units. Define an interface Unit implemented by Model — units enforce the uuid — so Model extends Unit. Components are composed from units and need to comply to 4 principles which we evaluate later. Packages are components composed of components. Components obviously implement Tree."*

UCP is the composition law of Web4MDA: what a thing IS at each grain. Every UCP term is a class or a Thinglish interface in `src/` ([thinglish.md](thinglish.md)) and therefore a catalogued, generated M1 class ([mof.md](mof.md)).

## U — Unit

**A unit is anything with a uuid.** Classes, model classes, files, attributes, methods, relationships, imports — all units.

- `Unit` (`src/Unit.ts`) is a Thinglish interface: `abstract class Unit extends Interface { abstract get uuid(): string; }`. It *enforces* the uuid: nothing can be a `Unit` without one.
- `Model extends Unit` (`src/Model.ts`): every model is a unit. `TypedModel` is where the uuid is minted (`crypto.randomUUID()` at birth, D1); every `XModel` inherits it. The catalog gate walks every class model and every attribute / method / relationship / import model inside it and asserts a v4 uuid on each.
- **The empty model.** Radical-oop §3 keeps its law — before `init()` an object holds the empty JSON `{}` and the gate checks it — but `{}` has no uuid, so it is *not* a unit. It is typed `Partial<Model>`: *a model with nothing yet*. `UcpComponent.model`, `init(model: Partial<Model>)`, `defaultModel(): Partial<Model>` carry that type; a concrete `defaultModel()` returns a real `Model`. This is the one place where "not yet a unit" is representable — deliberately, at the boundary, never inside a unit.

### The U as a base class — `UcpUnit`

*(2026-09-17, later the same day: with File a complete component, `UcpUnit` has `UcpComponent` as its only subclass. It stays — the unit machinery and the component behaviour are different things, and the layering is what let File move up without duplicating anything. Collapsing it is a one-line design call for Tron if he prefers.)*

Tron: *"in linux everything is a file, and files implement Unit."* A File has a model and therefore a uuid. The §3 machinery does not live only in `UcpComponent`: `UcpUnit` (`src/UcpUnit.ts`, abstract, `implements Unit`) is the base of **every class with a model** — `model: Partial<Model>`, `init()`, `isInitialized`, `uuid` (its model's), `defaultModel()` — and nothing else. `UcpComponent extends UcpUnit` adds Displayable + Component. This refines the DRY law of radical-oop §3: *classes with models extend `UcpUnit`; components extend `UcpComponent`*. `implements` is cumulative up the chain ([thinglish.md](thinglish.md) convention 3): `UcpUnit.implements = [Unit]`, `UcpComponent.implements = [Unit, Displayable, Component]`.

### File and Folder

| | is | has | implements |
|---|---|---|---|
| `File extends UcpComponent` | a COMPLETE component (Tron): a unit, displayable, a tree node (`FileModel`: `name` = file name, `path`) | `uuid`, `name`/`displayName`/…, `parent` (the Folder it lives in), `path` | `[Unit, Displayable, Component]` — NOT a container |
| `Folder extends File implements Container<File>` | a file that ADDS containment | + `children: File[]` (0..n) | `[Unit, Displayable, Component, Container]`, `typeArguments { Container: [File] }` |

Because a Folder IS a File, sub-folders are children: ONE collection holds the whole filesystem tree, from three interfaces (`Container<T> extends Tree extends Interface`). Only the Folder contains (Tron). **Settled 2026-09-17** — an interim `Container<Folder>` (folders contain folders) was tried and reverted by Tron himself ("obviously we do not want a folder-only tree"): plain files and sub-folders are the same `children`, no second collection.

### The sample at M0

Tron: *"let Web4MDA create a sample md file in a folder and add all of them to the puml."* `Web4MDA.sample()` creates a Folder `sample` with one File `readme.md` among its `children` — units with once-minted uuids. `M1Sample` (`src/MOF/M1/M1Sample.ts`) walks them along the MODEL's containment ends (the catalog's `contains` relationships of each unit's class), renders them through the PlantUML language as an **object diagram** (`M2PlantUmlClass.objectSource`: `object "readme.md : File"` with the unit's fields, `o1 *-- o2 : children`) into `gen/puml/Web4MDA-sample.puml` + `gen/svg/Web4MDA-sample.svg`, and realizes the file on disk (`gen/sample/readme.md`, its content = what the unit says about itself). `npm run generate:sample`, chained into `generate`. Gate: `test/MOF/M1/M1Sample.test.ts` (2 objects, 1 link, committed == rendered, md on disk, svg real, failable by adding/removing children). The MimeType-class-first law arrives later through `FileModel` (binary, parser, MimeType) — nothing here forbids it.

## C — Component

**A component is a TREE NODE with a model — not a container** (Tron, 2026-09-17, via oopPO: File and Folder must be *complete* components, and a File does not contain; therefore containment is decoupled from Component). A component is composed of units through its model and is a unit itself.

- `Component` (`src/Component.ts`) is a Thinglish interface that **`extends Tree`**: `init(model): this`, `isInitialized`, `parent` (0..1 — the Package or Folder it lives in). It declares NO `children`.
- **Containment is an added capability**: `Container<T> extends Tree` (`children: T[]`, 0..n) is implemented only by things that contain — `Package implements Container<UcpComponent>`, `Folder implements Container<File>`. A plain component, and a File, are not containers. (This supersedes the earlier "components are unit containers" reading and the `Package` redefinition of an inherited `children`; there is no duplicated `parent`/`children` any more.)
- `UcpComponent` (`src/UcpComponent.ts`, abstract) `extends UcpUnit implements Displayable, Component` — `UcpComponent.implements` is `[Unit, Displayable, Component]` (cumulative).
  - `Unit` (via `UcpUnit`): a component's `uuid` is its model's (`''` before `init()`).
  - `Displayable`: `name` (defaults to the class name; later package-qualified), `displayName` (defaults to `name`), `icon`, `badge`, `description` — from its `ItemModel`.
  - `parent: Tree | undefined` — the relationship end `parent: Tree 0..1 containedBy`, rendered as a field.
- **The four principles** a component must comply with are Tron's to state; this spec reserves the section. Until they are written no gate claims compliance — a component is a component by structure, not yet by principle.

### The four principles (reserved)

1. —
2. —
3. —
4. —

## P — Package

**A package is the COMPONENT container: a component composed of components.**

- `Package extends UcpComponent implements Container<UcpComponent>` (`src/Package.ts`): a component that ADDS the Container capability — `children: UcpComponent[]` (0..n), `typeArguments { Container: [UcpComponent] }`, `implements` `[Unit, Displayable, Component, Container]` (cumulative).
- Its model is a `PackageModel` (an `ItemModel`); its `name` is the package path — `com.google.EAM.layer2` — which is what will qualify a class's `name` (`com.google.EAM.layer2.GoogleMapModel`, [radical-oop.md](radical-oop.md) §3).
- The template check JavaScript never had: `Package.typeArguments.Container[0] === UcpComponent`, and every child `instanceof` it.

## Gates (`test/Package.test.ts`, `test/Folder.test.ts`, `test/Model.test.ts`, `test/MOF/M2/M2ThinglishClass.test.ts`)

0. `test/Folder.test.ts`: `File` is a `UcpComponent` with `implements` exactly `[Unit, Displayable, Component]`, a `parent`, no `children`, `name` = the file name; `Folder` extends `File`, adds `Container` (`[…, Container]`), binds `Container<File>`, and a Folder of Files and sub-Folders links up as a tree; every class declaring `implements` with a superclass has an implementing ancestor (so `super.implements` exists); generated Thinglish.js executes the same structure; failable.

1. `Model`'s prototype is `Unit`, `Unit`'s is `Interface`; every catalogued class model and every unit inside it (attributes, methods, relationships, imports) has a v4 uuid; `{}` is a legal `Partial<Model>` and has no uuid.
2. `Component`'s prototype is `Tree` (no `typeArguments`); `Container.typeParameters` = `['T']`; `UcpComponent.implements` = `[Unit, Displayable, Component]` (via `UcpUnit`), never `Container`; a component has a `parent` and NO `children`; an uninitialized component has uuid `''`, an initialized one its model's.
3. `Container`'s prototype is `Tree`, `Tree`'s is `Interface`; a Package holds components as `children` and is their `parent`.
4. `Package` passes the radical-OOP gate; uninitialized it holds `{}`; named `Package` by default and by its `PackageModel.name` when given; `Package.typeArguments` = `{ Container: [UcpComponent] }`; every child `instanceof` that binding; `Package.implements` adds `Container`.
5. Generated: TS reproduces `src/Container.ts` (generic header), `Package.ts` (`override children`); `gen/thinglish.ts` type-checks; both dialects carry `typeParameters` / `typeArguments` and, loaded, answer them at runtime.
