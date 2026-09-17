# UCP — Unit · Component · Package

*Spec 5 — Tron, 2026-09-15: "Components are unit containers, but not component containers. Container needs to be a templated class — not supported by TypeScript nor JavaScript — so we add it as a convention to Thinglish. Component containers are packages." — and, earlier the same day: "Classes and model classes and all files are units. Define an interface Unit implemented by Model — units enforce the uuid — so Model extends Unit. Components are composed from units and need to comply to 4 principles which we evaluate later. Packages are components composed of components. Components obviously implement Tree."*

UCP is the composition law of Web4MDA: what a thing IS at each grain. Every UCP term is a class or a Thinglish interface in `src/` ([thinglish.md](thinglish.md)) and therefore a catalogued, generated M1 class ([mof.md](mof.md)).

## U — Unit

**A unit is anything with a uuid.** Classes, model classes, files, attributes, methods, relationships, imports — all units.

- `Unit` (`src/Unit.ts`) is a Thinglish interface: `abstract class Unit extends Interface { abstract get uuid(): string; }`. It *enforces* the uuid: nothing can be a `Unit` without one.
- `Model extends Unit` (`src/Model.ts`): every model is a unit. `TypedModel` is where the uuid is minted (`crypto.randomUUID()` at birth, D1); every `XModel` inherits it. The catalog gate walks every class model and every attribute / method / relationship / import model inside it and asserts a v4 uuid on each.
- **The empty model.** Radical-oop §3 keeps its law — before `init()` an object holds the empty JSON `{}` and the gate checks it — but `{}` has no uuid, so it is *not* a unit. It is typed `Partial<Model>`: *a model with nothing yet*. `UcpComponent.model`, `init(model: Partial<Model>)`, `defaultModel(): Partial<Model>` carry that type; a concrete `defaultModel()` returns a real `Model`. This is the one place where "not yet a unit" is representable — deliberately, at the boundary, never inside a unit.

### The U as a base class — `UcpUnit`

Tron: *"in linux everything is a file, and files implement Unit."* A File has a model and therefore a uuid, but it is **not** a component. So the §3 machinery cannot live only in `UcpComponent`: `UcpUnit` (`src/UcpUnit.ts`, abstract, `implements Unit`) is the base of **every class with a model** — `model: Partial<Model>`, `init()`, `isInitialized`, `uuid` (its model's), `defaultModel()` — and nothing else. `UcpComponent extends UcpUnit` adds Displayable + Component; `File extends UcpUnit` adds nothing but its model. This refines the DRY law of radical-oop §3: *classes with models extend `UcpUnit`; components extend `UcpComponent`*. `implements` is cumulative up the chain ([thinglish.md](thinglish.md) convention 3): `UcpUnit.implements = [Unit]`, `UcpComponent.implements = [Unit, Displayable, Component]`.

### File and Folder

| | is | has | implements |
|---|---|---|---|
| `File extends UcpUnit` | a unit (`FileModel`: `name` = file name, `path`) | `uuid`, `path` | `[Unit]` — NOT a container, NOT a component, NOT a tree node |
| `Folder extends File implements Container<File>` | a file that contains files | `parent: Tree` (0..1, the folder it sits in), `children: File[]` (0..n) | `[Unit, Container]`, `typeArguments { Container: [File] }` |

Because a Folder IS a File, sub-folders are children: ONE collection holds the whole filesystem tree, from three interfaces (`Container<T> extends Tree extends Interface`). Only the Folder contains (Tron). **Settled 2026-09-17** — an interim `Container<Folder>` (folders contain folders) was tried and reverted by Tron himself ("obviously we do not want a folder-only tree"): plain files and sub-folders are the same `children`, no second collection.

### The sample at M0

Tron: *"let Web4MDA create a sample md file in a folder and add all of them to the puml."* `Web4MDA.sample()` creates a Folder `sample` with one File `readme.md` among its `children` — units with once-minted uuids. `M1Sample` (`src/MOF/M1/M1Sample.ts`) walks them along the MODEL's containment ends (the catalog's `contains` relationships of each unit's class), renders them through the PlantUML language as an **object diagram** (`M2PlantUmlClass.objectSource`: `object "readme.md : File"` with the unit's fields, `o1 *-- o2 : children`) into `gen/puml/Web4MDA-sample.puml` + `gen/svg/Web4MDA-sample.svg`, and realizes the file on disk (`gen/sample/readme.md`, its content = what the unit says about itself). `npm run generate:sample`, chained into `generate`. Gate: `test/MOF/M1/M1Sample.test.ts` (2 objects, 1 link, committed == rendered, md on disk, svg real, failable by adding/removing children). The MimeType-class-first law arrives later through `FileModel` (binary, parser, MimeType) — nothing here forbids it.

## C — Component

**A component is a UNIT CONTAINER — not a component container** (Tron). It is composed of units — its model is one, its `children` are units — and it is a unit itself.

- `Component` (`src/Component.ts`) is a Thinglish interface that **`extends Container<Unit>`** ([thinglish.md](thinglish.md) convention 5: `Container<T> extends Tree` is the templated container — a tree node (`parent`, `0..1`) with typed `children: T[]`, `0..n`): `init(model): this`, `isInitialized`, `parent`, `children: Unit[]`.
- `UcpComponent` (`src/UcpComponent.ts`, abstract) `extends UcpUnit implements Displayable, Component` — `UcpComponent.implements` is `[Unit, Displayable, Component]` (cumulative).
  - `Unit`: a component's `uuid` is its model's (`''` before `init()` — not yet a unit). This is what makes a Package sound: it holds components *as units*.
  - `Displayable`: `name` (defaults to the class name; later package-qualified), `displayName` (defaults to `name`), `icon`, `badge`, `description` — from its `ItemModel`.
  - `parent: Tree | undefined` and `children: Unit[]` — the relationship ends `parent: Tree 0..1 containedBy` (the package holding it) and `children: Unit 0..n contains`, rendered as fields.
- A component **is a tree node** — transitively, through `Component extends Container<Unit> extends Tree extends Interface` (Tron, 2026-09-16: "container extends tree extends interface"; this corrects the earlier inverted `Tree extends Container<Tree>` and the reading that components are not trees). It is still **not a component container**: its children are units; a container of components is a Package.
- **The four principles** a component must comply with are Tron's to state; this spec reserves the section. Until they are written no gate claims compliance — a component is a component by structure (the three interfaces), not yet by principle.

### The four principles (reserved)

1. —
2. —
3. —
4. —

## P — Package

**A package is the COMPONENT container: a component composed of components.**

- `Package extends UcpComponent` (`src/Package.ts`). It is a `Container` through `Component` and **binds it more narrowly**: `static get typeArguments()` → `{ Container: [UcpComponent] }`, and it **redefines** the end `children: Unit 0..n` as `children: UcpComponent 0..n` (`RelationshipModel.redefines = 'children'`, TypeScript `override children: UcpComponent[] = []`). Sound because a component is a unit. It declares no `implements` of its own — it inherits `[Displayable, Component, Unit]`.
- Its model is a `PackageModel` (an `ItemModel`); its `name` is the package path — `com.google.EAM.layer2` — which is what will qualify a class's `name` (`com.google.EAM.layer2.GoogleMapModel`, [radical-oop.md](radical-oop.md) §3).
- The template check JavaScript never had: `Package.typeArguments.Container[0] === UcpComponent`, and every child `instanceof` it.

## Gates (`test/Package.test.ts`, `test/Folder.test.ts`, `test/Model.test.ts`, `test/MOF/M2/M2ThinglishClass.test.ts`)

0. `test/Folder.test.ts`: `File` is a `UcpUnit` with `implements` exactly `[Unit]`, no `children`/`parent`; `Folder` extends `File`, implements `[Unit, Container]`, binds `Container<File>`, and a Folder of Files and sub-Folders links up as a tree; every class declaring `implements` with a superclass has an implementing ancestor (so `super.implements` exists); generated Thinglish.js executes the same structure; failable.

1. `Model`'s prototype is `Unit`, `Unit`'s is `Interface`; every catalogued class model and every unit inside it (attributes, methods, relationships, imports) has a v4 uuid; `{}` is a legal `Partial<Model>` and has no uuid.
2. `Component`'s prototype is `Container`; `Component.typeArguments` = `{ Container: [Unit] }`; `Container.typeParameters` = `['T']`; `UcpComponent.implements` = `[Unit, Displayable, Component]` (via `UcpUnit`); an uninitialized component has uuid `''`, an initialized one its model's; its children are units.
3. A component is a tree node transitively: `Container`'s prototype is `Tree`, `Tree`'s is `Interface`; a component has a `parent` (its package) and unit children; `Tree` is not in `UcpComponent.implements` (it comes through `Component`).
4. `Package` passes the radical-OOP gate; uninitialized it holds `{}`; named `Package` by default and by its `PackageModel.name` when given; `Package.typeArguments` = `{ Container: [UcpComponent] }`; every child `instanceof` that binding; inherits `implements`.
5. Generated: TS reproduces `src/Container.ts` (generic header), `Package.ts` (`override children`); `gen/thinglish.ts` type-checks; both dialects carry `typeParameters` / `typeArguments` and, loaded, answer them at runtime.
