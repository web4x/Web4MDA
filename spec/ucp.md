# UCP — Unit · Component · Package

*Spec 5 — Tron, 2026-09-15: "Classes and model classes and all files are units. Define an interface Unit implemented by Model — units enforce the uuid — so Model extends Unit. Components are composed from units and need to comply to 4 principles which we evaluate later. Packages are components composed of components. Components obviously implement Tree."*

UCP is the composition law of Web4MDA: what a thing IS at each grain. Every UCP term is a class or a Thinglish interface in `src/` ([thinglish.md](thinglish.md)) and therefore a catalogued, generated M1 class ([mof.md](mof.md)).

## U — Unit

**A unit is anything with a uuid.** Classes, model classes, files, attributes, methods, relationships, imports — all units.

- `Unit` (`src/Unit.ts`) is a Thinglish interface: `abstract class Unit extends Interface { abstract get uuid(): string; }`. It *enforces* the uuid: nothing can be a `Unit` without one.
- `Model extends Unit` (`src/Model.ts`): every model is a unit. `TypedModel` is where the uuid is minted (`crypto.randomUUID()` at birth, D1); every `XModel` inherits it. The catalog gate walks every class model and every attribute / method / relationship / import model inside it and asserts a v4 uuid on each.
- **The empty model.** Radical-oop §3 keeps its law — before `init()` an object holds the empty JSON `{}` and the gate checks it — but `{}` has no uuid, so it is *not* a unit. It is typed `Partial<Model>`: *a model with nothing yet*. `UcpComponent.model`, `init(model: Partial<Model>)`, `defaultModel(): Partial<Model>` carry that type; a concrete `defaultModel()` returns a real `Model`. This is the one place where "not yet a unit" is representable — deliberately, at the boundary, never inside a unit.

## C — Component

**A component is composed of units** — its model is one, and (later) the files it owns are — **and it is a node of the component tree.**

- `UcpComponent` (`src/UcpComponent.ts`, abstract) `implements Displayable, Component, Tree` — `static get implements()` returns exactly those three ([thinglish.md](thinglish.md) convention 3).
  - `Component`: the §3 contract — `init(model): this`, `isInitialized`.
  - `Displayable`: `name` (defaults to the class name; later package-qualified), `displayName` (defaults to `name`), `icon`, `badge`, `description` — from its `ItemModel`.
  - `Tree`: `parent: Tree | undefined` (a relationship, `0..1`, kind `containedBy`) and `children: Tree[]` (a collection, `0..n`, kind `contains`) — modelled as `ClassModel.relationships` of `UcpComponent` and rendered as fields; `Tree` itself declares them as abstract getters.
- **The four principles** a component must comply with are Tron's to state; this spec reserves the section. Until they are written no gate claims compliance — a component is a component by structure (the three interfaces), not yet by principle.

### The four principles (reserved)

1. —
2. —
3. —
4. —

## P — Package

**A package is a component composed of components.**

- `Package extends UcpComponent` (`src/Package.ts`): its children in the tree are components; `get components(): UcpComponent[]` is that view (`children.filter(c => c instanceof UcpComponent)` — other Tree nodes are simply not components). Its model is a `PackageModel` (an `ItemModel`); its `name` is the package path — `com.google.EAM.layer2` — which is what will qualify a class's `name` (`com.google.EAM.layer2.GoogleMapModel`, [radical-oop.md](radical-oop.md) §3).

## Gates (`test/Package.test.ts`, `test/Model.test.ts`)

1. `Model`'s prototype is `Unit`, `Unit`'s is `Interface`; every catalogued class model and every unit inside it (attributes, methods, relationships, imports) has a v4 uuid; `{}` is a legal `Partial<Model>` and has no uuid.
2. `UcpComponent.implements` is `[Displayable, Component, Tree]`; a component starts with no parent and no children; linking two components makes a tree.
3. `Package` passes the radical-OOP gate; uninitialized it holds `{}`; initialized it is named `Package` by default and by its `PackageModel.name` when given (`com.google.EAM.layer2`).
4. `Package.components` returns exactly the children that are components, in order; a non-component `Tree` node is skipped.
5. Failable through the same gates that watch every M1 class: generated TS reproduces `src/Unit.ts`, `Package.ts`, `PackageModel.ts`; `gen/thinglish.ts` type-checks with them; `gen/thinglish.js/UcpComponent.class.js` carries `[Displayable, Component, Tree]`.
