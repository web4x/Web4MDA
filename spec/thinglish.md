# Thinglish — JavaScript (and TypeScript) extended by convention

**Plans that changed this spec** (git-tracked, recovered verbatim; the spec wins where they differ): [Tree/File/Unit plan (2026-09-30)](plans/2026-09-30-tree-treenode-unit.md)

*Spec 4 — Tron, 2026-09-15: "JavaScript does not support interfaces. That's why we create a 'new' JavaScript dialect named Thinglish. It's pure JavaScript in execution but we extend the language by convention." — and, the same day: "TS interfaces don't survive the build, so like `Model` we make them abstract classes. This is a convention for Thinglish in TypeScript: we abandon pure interfaces."*

Thinglish is **not** a transpiled language. A Thinglish.js file is a plain ES module that runs unchanged in Node and in a browser; a Thinglish.ts file is strict TypeScript that `tsc` compiles to exactly that. What Thinglish adds is a set of **conventions** — classes and members with an agreed meaning — that give the language what its grammar lacks or loses at build time. **Each component's `latest/src/ts/` in this repository is written in Thinglish.ts.** The MDA renders every M1 class into both dialects: `M2ThinglishTypescriptClass` → `<Name>/latest/src/thinglish.ts/`, `M2ThinglishClass` → `<Name>/latest/src/thinglish.js/`.

## 1. Interfaces

| Concept | plain TypeScript | plain ES2020 (`<Name>/latest/src/js/`) | **Thinglish.ts** (`<Name>/latest/src/thinglish.ts/`) | **Thinglish.js** (`<Name>/latest/src/thinglish.js/`) |
|---|---|---|---|---|
| the interface | `interface Displayable { … }` — erased by the build | *nothing* | `Displayable.interface.ts`: `export abstract class Displayable extends Interface { abstract get displayName(): string; … }` | `Displayable.interface.js`: `export class Displayable extends Interface { get displayName() { throw … } … }` |
| implementing | `class X implements Displayable` — erased | *nothing* | `X.class.ts`: `implements Displayable` (typed) **and** `static get implements(): Array<typeof Interface> { return [Displayable]; }` (runtime) | `X.class.js`: `static get implements() { return [Displayable]; }` |
| importing | `import type { Displayable }` | *nothing* | `import { Displayable } from './Displayable.interface.js';` — a **value** import | the same line, verbatim |

**Convention 1 — the marker.** `Interface` (`EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/Interface.ts`) is an empty *abstract* class: `export abstract class Interface { constructor() {} }`. It does nothing; it marks. `typeof Interface` is therefore the type of every interface class, which is what `implements` returns. It is a catalogued M1 class, so it exists in every language.

**Convention 2 — an interface is an abstract class that `extends Interface`.** In TypeScript its members are `abstract` (signatures, no bodies). Because it is a class, it **survives the build**: `tsc` emits `class Displayable extends Interface { constructor() { super(); } }` — the members vanish (that is what plain ES2020 renders), which is why Thinglish.js renders them as members that **throw** (`throw new Error('Displayable.displayName: interface member')`): an interface is a shape, never an object — if one is ever instantiated and used, it says so loudly instead of returning `undefined`. Interface inheritance is ordinary `extends` between interface classes; the root of every interface chain is `Interface`. A class implements an abstract class the same way it implements an interface (`implements Displayable` type-checks against its public shape).

**Convention 3 — `implements` is a DECLARATIVE static getter; the framework unions the chain.** *(2026-09-21, Tron/model-json R4 — supersedes the cumulative form below in place.)* A class returns ONLY what it adds — `static get implements() { return [File]; }` — and never inspects its super; `Mof.of(X)` (exposed as `X.mof`) walks the prototype chain over the classes' OWN getters and unions them: `DefaultFile.implements = [File]`, `DefaultFile.mof.implements = [Unit, Displayable, Component, Folder, File]`. The same for `typeArguments`: a class declares its own bindings, `X.mof.typeArguments` is the merge (a later binding of the same template wins), and the binding a class gives to a generic ANCESTOR (`{ UcpComponent: [FileModel] }`, `{ M3Element: [ClassModel] }`) is its model class, read by `UcpUnit.init(json)` — the framework carries the boilerplate. ~~Previous wording:~~ **implements is a static getter, CUMULATIVE up the chain.** A class declares what it implements with `static get implements()` returning an array of Interface classes (values, hence the value import). In Thinglish.ts it is typed `Array<typeof Interface>` and the header keeps `implements A, B` so `tsc` checks the shape; in Thinglish.js only the getter remains. A class **with a superclass** that declares interfaces renders `static override get implements() { return [...new Set([...super.implements, A, B])]; }` — so the getter always answers the FULL **set** (a redeclared interface appears once): `UcpUnit.implements = [Unit]`, `UcpComponent.implements = [Unit, Displayable, Component, Folder]`, `DefaultFolder.implements = [Unit, Displayable, Component, Folder]`, `Package.implements = […, Folder, Container]`. Always valid because the `Interface` marker itself declares `static get implements() { return []; }` (and `typeArguments {}`), so `super.implements` exists on every chain (the component root `UcpUnit` declares too). A class that declares nothing has no getter and inherits: `Web4MDA.implements` is `UcpComponent`'s. Interface inheritance is not re-listed: a `Folder` IS a `File` through `Object.getPrototypeOf(Folder) === File`. **The getter is generated from the model's `interfaces[]`, never hand-listed twice**: `ClassModel.interfaces` drives the header clause *and* the getter, in every JS-family language.

**Convention 4 — one type per file, named by its kind (Tron).** A class is `<Name>.class.ts` / `.class.js`, an interface is `<Name>.interface.ts` / `.interface.js`; never two types in one file. Imports follow (`./Model.class.js`, `./Displayable.interface.js`); NodeNext resolves `./X.class.js` to `X.class.ts`, so a Thinglish.ts file and its Thinglish.js file carry the *same* import lines. The renderer knows the kind of an imported name from the model: imports are `ImportModel`s (`name`, `from`, `isInterface`), resolved by `M1Catalog.import()`.

**Convention 5 — templates (Tron: "container needs to be a templated class, not supported by neither TypeScript nor JavaScript"; and "container extends tree extends interface").** A type parameter exists neither in JavaScript nor at TypeScript runtime, so Thinglish makes templates visible by convention, generated from the model like `implements`:

```ts
export abstract class Container<T> extends Tree {               // the template — a Tree with typed children
  static get typeParameters(): string[] { return ['T']; }        //   declares its parameters
  abstract get children(): T[];
}
export class Folder extends File implements Container<File> {   // a class that BINDS a template
  static get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { Container: [File] };                                //   declares the binding — a VALUE, importable, checkable
  }
}
```

Thinglish.ts keeps the generics (`Container<T>`, `implements Container<File>`) *and* the getters; Thinglish.js and plain ES2020 drop the generics (`class Folder extends File`) and keep the getters. `typeArguments` is cumulative like `implements`: with a superclass, `{ ...super.typeArguments, Container: [File] }` — a later binding of the same template wins (`Package` re-binds `Container` to `UcpComponent`). `ClassModel.typeParameters` / `ClassModel.typeArguments` are the model; the superclass/interface strings still carry the TypeScript form (`Container<Unit>`), which the JS family strips (`bare()`). A binder may narrow a binding it inherits by **redefining** the end (`RelationshipModel.redefines`, UML redefinition — rendered as TypeScript `override`; not in use since containment became an added capability). At runtime `Package.typeArguments.Container[0] === UcpComponent`, and `children.every(c => c instanceof that)` is the template check JavaScript never had.

**Convention 7 — model construction is a prettified typed JSON (2026-09-20, spec/model-json.md AC5/AC6).** A model is built as `new XModel().init({ … })` — one attribute per line, `uuid` and `name` first, the class's declared order after, optional keys at their default left out — never `new XModel()` followed by assignments (`M2ES2020Class`/the catalog emit it that way; `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/ModelStyle.test.ts` gates ~~`src/` and `gen/ts`~~ **[now: every component's `latest/src/ts/`]**). Inheriting a model: `new ClassModel().init({ ...super.defaultModel().toJSON(), name: 'M2X' })`.

**Convention 8 — the framework carries the boilerplate (2026-09-21, spec/model-json.md R1–R5).** A component is constructed as `new X().init({ … })` with the model's plain JSON; the caller never constructs a model and never names a model class. `UcpUnit.init` asks the MOF model of the class (`X.mof`, initialized after the class code loads by `X.start()`/first use) for the model class, builds and inits it, assigns it — a class with no declared model keeps `{}` when given nothing and REFUSES to guess when given a JSON. A leaf declares `extends UcpComponent<XModel>` (typed init: `Init<XModel>`, tsc-checked) + `typeArguments { UcpComponent: [XModel] }` (runtime) — the convention-5 pair — and nothing else; pre-filled values go in `protected defaults(): Init<M>` (super-delegating). Generics: `UcpUnit<M extends Model = Model>` / `UcpComponent<M>` — opt-in per leaf, default `Model`; a forward (`extends UcpUnit<M>`) is header-only, never a runtime binding.

**Convention 6 — erased types (2026-09-18, with spec/model-json.md).** A class may OWN type aliases in its file (`export type Json<M> = …;`, modelled as `ClassModel.typeAliases: TypeAliasModel[]`) and use type assertions in bodies (`expr as Json<this>`). Both are names for types, not code: Thinglish.ts / TypeScript render them; Thinglish.js / ES2020 render the alias as nothing and the assertion as its expression (`M2ES2020Class.bodyLine`). Everything else in a body stays plain ES2020 (no annotations, no generics) — the JavaScript family copies bodies verbatim. Radical-oop §2 ("no code outside a class") is read accordingly: a type alias is not code (refinement surfaced to oopPO).

## 2. The interfaces of this repository

| Interface | Members | Implemented by |
|---|---|---|
| `Displayable` | `name`, `displayName`, `icon`, `badge`, `description` (getters) | `UcpComponent` (from its `ItemModel`; `name` defaults to the class name, `displayName` to `name`) |
| `Component` | `extends Tree` — a tree node (`parent`) — + `init(model: Model): this`, `isInitialized` (the radical-oop §3 contract) | `UcpComponent` (and so DefaultFile, DefaultFolder, Package, Web4MDA) |
| `View` | marker — members arrive with the first view class | — |
| `Tree<C = Tree>` | **REVISED 2026-09-30 ([ucp.md](ucp.md) T1): a TreeNode AND a container** — `parent: Tree` (`0..1`) + `children: C[]` (`0..n`, the template parameter `C`, default `Tree`). ~~`extends Interface`: `parent` only~~ | every File (as a leaf), Folder, every component |
| ~~`Container<T>`~~ **RETIRED 2026-09-30 into `Tree` (T1)** | `extends Tree`: adds `children: T[]` (a collection, `0..n`) — a tree node with typed children; the template (convention 5) | `Folder` (`Container<File>`, and so every component), `Package` (re-bound to `Container<UcpComponent>`) |
| `File` | **`extends Tree`, a LEAF, NOT a Unit (T2)**: children always empty, no `add`, derived `path` — the contract of a raw file ([ucp.md](ucp.md)). ~~`extends Unit`~~ | `DefaultFile`; every component through `Folder` |
| `Folder` | `extends File`, a container (T3): `parent`, `children: File[]`, `add` — a file that contains. ~~`implements Container<File>`~~ | `UcpComponent` (every component is a folder), `DefaultFolder` |
| `Unit` | `uuid` — a unit enforces its uuid ([ucp.md](ucp.md)) | `Model` (by `extends`; the uuid is minted in `ModelUnit`), `UcpUnit` (its uuid is its model's; **`UcpUnit extends File implements Unit`, T4**) and so `UcpComponent` — ~~`File`, `Folder`~~ (**a File is not a Unit, T2**) |

## 3. What Thinglish does NOT change

Thinglish.ts is `M2TypescriptClass` (types, visibility, `abstract`, `override`, `async`) plus conventions 1–4; Thinglish.js is `M2ES2020Class` (no types, bodies verbatim) plus conventions 1–4. Directories `thinglish.ts` / `thinglish.js` sit beside `ts` / `js` in each component's `latest/src/`.

## 4. Gates (`EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2ThinglishClass/latest/test/M2ThinglishClass.test.ts`, executed against generated files)

1. Both dialects have the §3 shape, create themselves through `M3Class`, `language` = `Thinglish`, `directory` = `thinglish.js` / `thinglish.ts`, `extensionOf` by kind; the catalog's `interfaceClasses()` are exactly `Displayable`, `Component`, `View`, all abstract and extending `Interface`.
2. Every component's `latest/src/` obeys the convention: no `export interface` anywhere; each interface file is `export abstract class X extends Interface`.
3. Thinglish.js: `Displayable.interface.js` imports `./Interface.class.js`, its members throw with the agreed message, no `interface`/`implements`/`abstract` keyword in code; loaded, `Object.getPrototypeOf(Displayable) === Interface`, `Interface.prototype` owns only `constructor`.
4. Thinglish.js: `UcpComponent.class.js` carries kind-named value imports (none ending in bare `.js`) and the exact getter; loaded, `UcpComponent.implements` deep-equals ~~`[Displayable, Component]`~~ **its current cumulative set (read it from the class, [ucp.md](ucp.md) — stale literal fixed 2026-09-30)**, each element's prototype is `Interface`, `Web4MDA.implements` inherits it; `Model.class.js` has no getter; `Web4MDA` behaves as in ES2020.
5. Thinglish.ts: `.class.ts` / `.interface.ts` files keep `abstract` members and the typed getter — and the whole of every component's `latest/src/thinglish.ts/` **type-checks under this repository's strict `tsconfig`** (`tsc --noEmit`, run by the test).
6. Plain ES2020 renders an interface as its abstract class *without* members; Thinglish keeps them.
7. Failable: a seeded interface appears in the getter (.js) and the `implements` clause (.ts).

## 5. Lineage

Thinglish is the Web4x / ONCE ("Thing" + English) convention layer: things are classes, and what a language will not say — or will not keep — a convention says. The MDA makes the convention *generated*, never hand-written twice.

## 6. Relationships are `ValueOfType | null`, attributes are primitive (Tron, 2026-10-14)

> **Tron, 2026-10-14 (verbatim):** *"in thinglish we have relationships with valueOfType | null. a relationship is an empty association if its null. its Never undefined. so declare relationship accordingly. undefined is unwanted. isEmpty means = null. null is an object. all attributes are primitive and fullfill isPrimitive."* — plan of record [plans/2026-10-14-relationships-null-primitives.md](plans/2026-10-14-relationships-null-primitives.md) (Q1–Q3 approved as proposed).

**Convention 9 — a relationship (`0..1`) is `ValueOfType | null`, never `undefined`. — PLANNED (R3)** *(Today: TS renders `Target | undefined = undefined`, ES2020 `= undefined`, pure Thinglish `relationship name?:`; the marker is struck when R3's gate is GREEN on main.)* An EMPTY association is `null`; `isEmpty` ≡ `=== null`; `null` is an object (the empty value of the association), `undefined` is not a Thinglish value. Renderings (owner: the M2 language classes, from the one `RelationshipModel` end):

| Language | Class field | Interface member |
|---|---|---|
| TypeScript / Thinglish.ts | `parent: Tree \| null = null;` | `abstract get parent(): Tree \| null;` |
| ES2020 / Thinglish.js | `parent = null;` | (none / throwing getter, conv. 2) |
| Thinglish (pure) | `relationship parent: Tree \| null` | same |

A COLLECTION (`0..n`) is never `null`: its empty value is `[]`. A required relationship (multiplicity 1) is still declared Target or null, because the empty-model law makes every object born empty; multiplicity 1 is an invariant after init(), not a type.

**Convention 10 — every attribute is PRIMITIVE. — PLANNED (R4)** *(Today: no `isPrimitive` exists; of 153 attributes, 73 are non-primitive and 69 untyped — measured on main `f41134102`.)* An attribute is explicitly typed and its type satisfies `isPrimitive` — one derived primitive set: `string`, `number`, `boolean`, `bigint`, and string-literal unions. An attribute is primitive when its type is a primitive or a JSON array/record whose elements are primitive-valued, recursively. Any class-typed element stays NON-primitive. Owner: `M2AbstractAttribute.isPrimitive`. Anything non-primitive is NOT an attribute: a DOMAIN value is a relationship (`0..1`, `T | null`) or a collection (`0..n`, `T[]`); MACHINERY state (a private cache, a `Map`/`Set`/`WeakMap`, a `Promise`) is behaviour-internal and not part of the model at all — it is a plain private field in code, never in a Definition and never in a diagram (Q1).

**Parts (oopPO ruling 2, 2026-10-14).** A PART is a relationship of kind part: composition by value, stored as a sub-scenario (spec/model-json.md rule C); PlantUML renders it as composition. Field order is model information (oopPO ruling A1): a part end carries its declared `position` among its class's own fields, and the renderer merges attributes and ends in that order — so a part keeps its place in the source and in every stored unit.

**Order of sections vs order of source.** The Thinglish SOURCE keeps Tron's member order (attribute → relationship → collection → property → method, 2026-10-03, below). The PlantUML BOX orders its headed sections Attributes → Properties → Relationships → Collections → Methods (Tron 2026-10-14, [puml.md](puml.md) rule 2). Two languages, two orders — both deliberate.

**The grammar block of record changes atomically with its model.** The ```ebnf block below is the SAME text as `ThinglishGrammarModel.ebnf` (gate SC8, one source). Its `relationship` production (`[ "?" ]` → `type , [ "|" , "null" ]`) and its `attribute` production (type mandatory) change in the SAME commit as `ThinglishGrammarModelDefinition` — in increments R3 / R4 of the plan — never in a spec-only commit that would turn SC8 red.

**Acceptance (the plan's gates):** R3 — no relationship end declared or initialised `undefined` in any component source or generated file (derived scan over the model's ends); seed an `undefined` end → RED by class.end. R4 — every attribute `isPrimitive`, CHECKED/TOTAL = all attributes; seed a `string[]` attribute → RED by class.attribute; no machinery cache in any Definition.

## Thinglish as the minimal PIM language — the grammar (Tron, 2026-10-01; spec 13)

> "Thinglish would be the minimal PIM OOP language with a minimal set of keywords to describe the PIM model to the generate e.g. Thinglish.ts … so thinglish would specify these keywords in a ebnf grammar from M3 elements in M2 and the compile the concepts of attributes, properties and relarionships where collections extend relationships as arrays and methods. These would compile to a M2 PIM and into e.g. Thinglish.ts"

Until now Thinglish was conventions only (1–8 above). From spec 13 it is also a **minimal source language for the PIM**: a handful of keywords, each one an **M3 element**, compiled to the M2 PIM (the existing `ClassModel` / `AttributeModel` / `RelationshipModel` / `MethodModel`) and from there to every target language (e.g. Thinglish.ts). **This iteration:** the grammar of record (below, held by the `ThinglishGrammar` class — SC8 keeps them equal) + `ThinglishParser` method **stubs** (`parse(text): ClassModel`, `toPIM(…)`, `compile(language)`); the parser bodies are the following spec iteration.

**Example (Tron's):**
```
namespace com.ceruleanCircle.Web4MDA.MOF.M2

dependency com.ceruleanCircle.Web4MDA.MOF.M3.M3Element.prod      // prod = a version
dependency com.ceruleanCircle.Web4MDA.MOF.M3.M3Attribute.latest

class DemoComponent
  extends UcpComponent<DemoModel>
  implements Displayable {

  attribute ...          // like the TypeScript DemoModel attributes
  property ...           // getter/setter belonging to an interface
      get { .... }
      set(value) { .... }
  relationship ...       // a reference to another component        → ONE IOR in a scenario
  collection ...         // a reference to other components, array  → an IOR ARRAY in a scenario

  someMethod()           // methods with parameters
  {
      body....
  }
}
```

**Grammar of record (EBNF):**
```ebnf
unit              = namespace , { dependency } , ( class | interface ) ;
namespace         = "namespace" , qualifiedName ;
dependency        = "dependency" , qualifiedName , "." , version ;
class             = [ "abstract" ] , "class" , Name , [ typeParams ] , [ "extends" , type ] , [ "implements" , type , { "," , type } ] , [ "nesting" , type ] , [ "instanceOf" , type , { "," , type } ] , "{" , body , "}" ;
interface         = "interface" , Name , [ typeParams ] , [ "extends" , type , { "," , type } ] , [ "nesting" , type ] , "{" , body , "}" ;
body              = { attribute } , { relationship } , { collection } , { property } , { method } ;
attributeModifier = "static" | "private" | "protected" | "override" | "readonly" ;
methodModifier    = "abstract" | "static" | "private" | "protected" | "override" | "async" ;
attribute         = { attributeModifier } , "attribute" , name , [ ":" , type ] , [ "=" , expr ] ;
property          = { methodModifier } , "property" , name , ":" , type , [ "get" , ( block | ";" ) ] , [ "set" , "(" , name , ")" , ( block | ";" ) ] ;
relationship      = "relationship" , name , ":" , type , [ "|" , "null" ] , [ kind ] , [ "redefines" , name ] ;
collection        = "collection" , name , [ "?" ] , ":" , type , [ kind ] , [ "redefines" , name ] ;
kind              = "contains" | "containedBy" | "references" | "instanceOf" ;
method            = { methodModifier } , name , [ typeParams ] , "(" , [ params ] , ")" , [ ":" , type ] , ( block | ";" ) ;
params            = param , { "," , param } ;
param             = [ "..." ] , name , [ "?" ] , [ ":" , type ] , [ "=" , expr ] ;
block             = "{" , { TypeScriptStatement } , "}" ;
version           = "latest" | "prod" | tag ;
```

> **Tron, 2026-10-01 (verbatim, SC8 clause-2 fork):** "M3Relationship, latest/prod are instances of Version ucpcomponents" — then, asked whether that answered `dependency` or `namespace`: **"1 yes as recommended"** = it answered `dependency`; `namespace` → instances of the existing `Namespace` UcpComponent.

| Keyword | M3 element | M2 PIM | In a scenario ([scenario.md](scenario.md)) |
|---|---|---|---|
| `namespace` | ~~(Namespace)~~ ~~**OPEN — asked Tron 2026-10-01:** `M3Relationship` or a new `M3Package`~~ **none directly — a namespace is an INSTANCE of the existing `Namespace` UcpComponent** (Tron 2026-10-01: "1 yes as recommended" — by symmetry with `Version`; his earlier "M3Relationship" answered `dependency` only; NO `M3Package` is minted — check-before-create) | `ClassModel.namespace` | part of the component IOR |
| `dependency` | ~~(versioned component)~~ **`M3Relationship`** (Tron 2026-10-01) | `ImportModel` | a component IOR → **compiles to an import** |
| `latest` / `prod` | **none directly — they are INSTANCES of the `Version` UcpComponent** (Tron 2026-10-01): values of the `version` production, whose class `Version` is an M1 UcpComponent (metaclass `M3Class`) | the version of a component IOR | the version segment of a component IOR |
| `class` / `interface` | M3Class | `ClassModel` (`isInterface`) | the `ior` (type) |
| `extends` / `implements` | M3Relationship | `generalization` / `realization` | — |
| `attribute` | M3Attribute | `AttributeModel` | a key of `model` |
| `property` (`get` / `set`) | M3Method | getter/setter `MethodModel`s | — |
| `relationship` | M3Relationship (`0..1` / `1`) | `RelationshipModel` | ONE IOR |
| `collection` | M3Relationship (`0..n` / `1..n`) — *extends* relationship | `RelationshipModel` | an IOR ARRAY |
| method | M3Method | `MethodModel` | — |
| `abstract` (class) | an ATTRIBUTE of **M3Class**: `isAbstract`. ~~`entry` (class) → `isEntry`~~ — **`entry` REMOVED (Tron, 2026-10-02 plan mode): "remove the entry keyword entirely. its not needed at all."** `isEntry` is a TS/JS/OOSH translation fact — each language renders its own entry call (TS/JS `<Name>.start();`, OOSH `<name>.start "$@"`) | `ClassModel` | — |
| `abstract` / `static` / `private` / `protected` / `override` / `async` (method, property) | an ATTRIBUTE of **M3Method**: `isAbstract` / `isStatic` / `visibility` / `isOverride` / `isAsync` | `MethodModel` | — |
| `static` / `private` / `protected` / `override` / `readonly` (attribute) | an ATTRIBUTE of **M3Attribute**: `isStatic` / `visibility` / `isOverride` / `isReadonly` | `AttributeModel` | — |
| `contains` / `containedBy` / `references` / `instanceOf` / `dependency` / `nesting` | an ATTRIBUTE of **M3Relationship**: `kind` (`generalization` / `realization` are `extends` / `implements`; `nesting` — the header clause of a nested class, oopPO RULING 8668ce9a0 + fcaa1236c). ~~`packagedIn`~~ removed 2026-10-05 (Tron: DRY with `namespace` — rule 13) | `RelationshipModel` | — |
| `redefines` | an ATTRIBUTE of **M3Relationship**: `redefines` | `RelationshipModel` | — |

> **Tron, 2026-10-02 (verbatim):** "add to the src also a thinglish folder and serialize the model in pure thinglish with extensions like name.interface.thing and name.class.thing" — asked: modifiers → **"Grammar keywords"**; bodies → **"typescript blocks"**; then the plan of record [plans/2026-10-02-thinglish-target-and-spec-sweep.md](plans/2026-10-02-thinglish-target-and-spec-sweep.md) **approved as-is** (G1–G5). A modifier or kind keyword maps to an **attribute of an existing M3 element, per member kind** — never a new M3 element. `...`, `?` are TypeScript-shaped punctuation (G3), not keywords.

**HELD (G5) — not rendered, not invented, reported by the gate:**

| Model fact | Why held |
|---|---|
| `TypeAliasModel` (type aliases) | no M3 element — a keyword would need one (Tron's call) |
| `ImportModel.isTypeOnly` (type-only imports) | a TypeScript emit concern of a type alias; held with it |
| `ModelUnit.uuid` (every element's uuid) | the IDENTITY of the unit (its IOR / scenario unit), not PIM syntax (Step B F3, oopPO ruling) |
| ~~`ItemModel.displayName`~~ | ~~presentation~~ **SUPERSEDED (Tron, 2026-10-02 plan mode, ruling 6): `ItemModel` renders as `interface ItemView extends View, Displayable` carrying its attributes and properties — no longer held** |
| ~~`ItemModel.icon`~~ | ~~presentation~~ **SUPERSEDED (Tron, 2026-10-02 plan mode, ruling 6): `ItemModel` renders as `interface ItemView extends View, Displayable` carrying its attributes and properties — no longer held** |
| ~~`ItemModel.badge`~~ | ~~presentation~~ **SUPERSEDED (Tron, 2026-10-02 plan mode, ruling 6): `ItemModel` renders as `interface ItemView extends View, Displayable` carrying its attributes and properties — no longer held** |
| ~~`ItemModel.description`~~ | ~~presentation~~ **SUPERSEDED (Tron, 2026-10-02 plan mode, ruling 6): `ItemModel` renders as `interface ItemView extends View, Displayable` carrying its attributes and properties — no longer held** |

**~~F6~~ SUPERSEDED (Tron, 2026-10-02 plan mode, ruling 2):** an interface's `isAbstract` is not a Thinglish fact at all — it is a translation fact.

**Step B rulings (oopPO, 2026-10-02, under G3 "TypeScript-shaped"; flagged to Tron):** ~~**F1** — a type annotation is OPTIONAL (`attribute x = 0`, `param` without `: T`), exactly as TypeScript lets it be inferred: omitting it says "untyped", nothing is lost.~~ **SUPERSEDED for ATTRIBUTES by [§6](#6-relationships-are-valueoftype--null-attributes-are-primitive-tron-2026-10-14) (Tron 2026-10-14): every attribute is explicitly typed and primitive; a `param` may still omit its type.** ~~**F2** — multiplicity's LOWER bound is TypeScript's optional marker: `relationship parent?: Tree` = `0..1`, `relationship owner: X` = `1`,~~ **SUPERSEDED for RELATIONSHIPS by [§6](#6-relationships-are-valueoftype--null-attributes-are-primitive-tron-2026-10-14) (Tron 2026-10-14): `relationship parent: Tree | null` = `0..1` (an empty association is `null`, never `undefined` — TypeScript's `?` means `undefined` and is therefore not used); `relationship owner: X` = `1`.** For COLLECTIONS (unchanged, a collection is never null): `collection children?: T` = `0..n`, `collection items: T` = `1..n` — no new keyword. **F4 / F5 (oopPO, 2026-10-02, flagged to Tron):** a role-less `containedBy` (classifier ownership — Tron's UPDATE-14 ruling: role-less, non-navigable) and an `instanceOf` metaclass link are **classifier-level** relationships, like `extends` / `implements` — rendered as **class header clauses** with the existing G4 kind keywords (`class BrowserFile extends DefaultFile containedBy DefaultFile`, `abstract class M2AbstractClass … instanceOf M3Class`), never as member lines with invented names. No new keyword. **Derived, not rendered** (TH3 counts them as present): `RelationshipModel.source` (= the owning class), `ClassModel.level` (from the namespace), `ImportModel.isInterface` (from the target's kind), `typeArguments` (from the `extends` type text).


## Pure Thinglish serialization — `<Component>/latest/src/thinglish/` (Tron, 2026-10-02) — built (not ruled DONE)

Every component's `<Component>/latest/src/` gains a **`thinglish/`** folder beside `ts/`, `js/`, `thinglish.ts/`, `thinglish.js/`, `puml/`, `mmd/`: the model **serialized in pure Thinglish** (the grammar above), one type per file — **`<Component>/latest/src/thinglish/EAM/<layer>/<Name>.class.thing`** or **`<Name>.interface.thing`** — rendered from the **model** by the M2 target **`M2ThingClass`** (never parsed from source), generated and committed like every target.

### Pure Thinglish vs translation conventions (Tron, 2026-10-02 — plan of record [plans/2026-10-02-pure-thinglish-interfaces-and-inline-models.md](plans/2026-10-02-pure-thinglish-interfaces-and-inline-models.md), APPROVED in plan mode)

> **Tron (verbatim):** "in pure thinglish there is no need for interfaces to be abstract classes. just if we translate it to typescript and javascript … also there is no need in thinglish to separate the attributes, properties, relationships and collections into a xyzModel, but list them on top of the class/interface in that order line by line before the methods."

Pure Thinglish (`.thing`) shows the model as a modeller reads it. §1–§3 above (the `Interface` marker, interfaces as abstract classes, `static get implements()`, one type per file `X.class.*` / `X.interface.*`) and the separate `XModel` class are **translation conventions** for the TS/JS targets only. **Rendering only:** the model and every other target are byte-identical.

1. **No `entry` keyword** — neither on classes nor interfaces (`isEntry` is a translation fact).
2. **An interface is a plain `interface X`** — no `extends Interface` marker; `isAbstract` of an interface is **not a Thinglish fact** (ruling F6 below is superseded).
3. **Inherited** attributes, properties, relationships and collections are **not listed** — silently inherited. An **override** that changes a member (e.g. a new initializer) is the class's OWN fact and is listed (`override attribute displayName = 'Web4 MDA'`).
4. ~~**A model INLINES only when its single owner — a NON-MODEL class — is its ONLY referrer and nothing extends it** (a model naming another model as an attribute type is a DATA reference, not ownership: `ClassModel` → `TypeAliasModel` does not inline it — oopTester's measured precision, ruled by oopPO; result 20 inline, 13 model-interfaces, 82 `.thing` = 21 interface + 61 class) (derived rule — oopExpert's measured stop-report, ruled by oopPO 2026-10-02 as the faithful reading of rulings 4–5, flagged to Tron): its members are listed on top of the owner, whose header drops the `<XModel>` binding. A one-owner model that other classes reference as a type (`MethodModel`) or extend / bound (`TaggedComponentModel`) is shared in substance — inlining it would leave dangling types — so it follows rule 5. **When an inlined model extends a base model, its owner `implements` that base** (the base renders as an interface by rules 5–7) and inherits the base's members silently (rule 3) — lossless: `SecureTransport` inlines `SecureTransportModel` and `implements TaggedComponentModel`; every owner of an `ItemModel` subclass `implements ItemView`; `InternetProfile implements TaggedProfileModel`. A `dependency` line on the base without the matching `implements` is a defect (ruled 2026-10-02 on oopTester's D2; wording clarified in v6).~~ **SUPERSEDED 2026-10-03** (Tron, plan mode — rules 9–11)
5. ~~**A model shared by several owners or referenced beyond its owner** (`ClassModel`, `FileModel`, `RelationshipModel`, `AttributeModel` — owners are siblings; `MethodModel`, `TaggedComponentModel` — referenced) **renders as an interface** carrying its members; each owner `implements` it.~~ **SUPERSEDED 2026-10-03** (Tron, plan mode — rules 9–11)
6. ~~**`ItemModel` renders as `interface ItemView extends View, Displayable`** with its attributes and properties — file `ItemView.interface.thing` (a file is named by its type).~~ **SUPERSEDED 2026-10-03** (Tron, plan mode — rules 9–11)
7. ~~**`Model`, `TypedModel` and the standalone data models** (`ImportModel`, `ParameterModel`, `TypeAliasModel`, `TaggedProfileModel`) **render as interfaces**. (`ScenarioIndexModel` — measured one-owner, only referrer `ScenarioIndex`: it inlines, rule 4. oopPO's plan miscounted it: the binding scan matched only the `extends X<XModel>` form.)~~ **SUPERSEDED 2026-10-03** (Tron, plan mode — rules 9–11)

8. **An interface may carry method BODIES — default implementations** (Tron, 2026-10-03, verbatim: *"thinglish will allow method bodies in interfaces and they will be used as default implementations but can be overwritten and extended with super() like in typescript"*). An implementing class inherits the default, may **override** it, and may **extend** it by calling `super.<method>(…)` inside its override. A bodyless interface member (`;`) is abstract and must be implemented. Example: `ItemView` carries `ItemModel`'s `init` default. *Translation consequence (known, not yet built):* TypeScript/JavaScript `implements` does not inherit bodies — today the TS/JS targets still extend the separate model classes, so nothing changes; when Thinglish is translated as a SOURCE (the parser), default methods need a translation convention (Tron's call then).

9. **Every model is an interface in pure Thinglish** — `interface Model extends Unit`, `interface ModelUnit extends Model`, `interface ItemModel extends ModelUnit`, `interface Web4MDAModel extends ItemModel` (or its model base) — each its own `.interface.thing`, members on top. **The model law (Tron, 2026-10-03; plan [2026-10-03-modelunit-and-model-interfaces](plans/2026-10-03-modelunit-and-model-interfaces.md)):** `Model`, `ModelUnit` (ex-~~`TypedModel`~~ — it adds the uuid that makes every model a unique unit) and `ItemModel` are **interfaces**; every `XModel extends ItemModel` is, in pure Thinglish, a **pure interface** carrying its attributes, relationships, collections and properties. Its translation into TS/JS (or any future language) is, by M2 convention, a **concrete standalone entity class** — instantiable, JSON-serializable, no extra `…Entity` types — that serves as a UcpComponent's model (`class Web4MDA extends UcpComponent<Web4MDAModel>`: the component HOLDS its model, it does not implement it).
10. **The owner keeps its model binding:** `class Web4MDA extends UcpComponent<Web4MDAModel>` — no inlining, no `implements` of the model.
11. **`ItemView` is NOT a model** (Tron, 2026-10-03: *"ItemView is a unit class of UcpComponent that implements View. a layer 5 implementation. skip it for now. we will implement MVC in one of the next plans."*). `ItemModel` stays `ItemModel` and stays separate from `Displayable`.
12. **A ~~role-less `containedBy`~~ `nesting` end is a header clause on interfaces too** (oopPO 2026-10-03, extending ruling F4 from classes to interfaces; flagged to Tron): `interface FileServerModel extends ItemModel nesting DefaultFolder`. **Amended (oopPO RULING 8668ce9a0 + fcaa1236c, 2026-10-19):** the role-less owner end is the modelled kind `nesting` (UML nestedClassifier) and the header keyword IS the kind — `nesting X`, never a `containedBy` label on a `nesting` kind. Ownership stays a RELATIONSHIP UNIT as Tron ruled for the file units (plan 2026-10-01 MA3: each moved class's model carries exactly one `containedBy` to its owner) — never deleted, never derived. *Corrected 2026-10-03: oopPO had first ruled the model's `containedBy` a duplicate to delete with a derived placement rule; that would have overturned the ratified MA3.*
13. ~~**`packagedIn X` — a sub-component lives in the component X, which is thereby a Package** (Tron, 2026-10-05, plan mode: *"Ior is a UcpComponent … it becomes a Package when it contains UcpComponents next to its own version. Automatically and always."* — and, asked how the model records it: a NEW relationship kind **`packagedIn`**, a relationship UNIT). A header clause on classes and interfaces, at most one: `class RepositoryId extends UcpComponent<RepositoryIdModel> packagedIn Ior`. `ClassModel.namespace` is **DERIVED** from it (the container's namespace + the container's name) — ONE fact; a stored namespace beside a `packagedIn` is an error. Distinct from a role-less `containedBy`, which makes a UNIT (no own folder): a `packagedIn` component keeps its own folder, beside the container's own `latest` ([eamd-ucp.md](eamd-ucp.md) rule 6).~~ **SUPERSEDED — Tron, 2026-10-05, verbatim: *"why is namespace empty as it is the most important model detail for the move"* · *"so from Thinglish perspective Namespace and packagedIn seem to be a DRY violation"* · *"obviously its relative!!!! no system dependencies"*.** **ONE location fact = `ClassModel.namespace`, RELATIVE to the package, never empty:** `Web4MDA` (the package root), `Web4MDA.MOF.M3`, `Web4MDA.Ior`. No `packagedIn` clause, kind or relationship unit exists — two notations for one place is a DRY violation. ~~The system/deployment prefix (`com.ceruleanCircle`) is NEVER in the model; the layout derives it from where the package sits ([eamd-ucp.md](eamd-ucp.md) rule 2).~~ **CORRECTED 2026-10-12 (P1 of [plans/2026-10-11-namespace-root-and-component-typed-iors.md](plans/2026-10-11-namespace-root-and-component-typed-iors.md); Tron 2026-10-11 (verbatim): *"it always needs to be relative to EAMD.ucp/Components/. that the root for all namespaces."*): the prefix IS in the model — `ClassModel.namespace` is rooted at `EAMD.ucp/Components/` ([eamd-ucp.md](eamd-ucp.md) rule 2 as corrected); the layout declares every segment FROM the namespace, never re-adds a literal.** A component whose relative qualified name another component's `namespace` names IS a Package — automatically and always (Tron's words above, kept); its sub-components keep their own folders beside its `latest`. Distinct from a role-less `containedBy`, which makes a UNIT (no own folder).
14. **A `dependency` is a COLLECTION and a BIDIRECTIONAL relationship** (Tron, 2026-10-05: *"a Thinglish dependency is a Thinglish collection. it should be bidirectional navigatable and therefore it needs to be modeled as a bidirectional relationship in the MDA M3,M2 tree"*): the dependency end (what a class depends on) is the one stored fact (its imports); the opposite end — its **dependants** — is DERIVED, never stored ([mof.md](mof.md): `M3Relationship.opposite`, `M2AbstractDependency extends M2AbstractCollection`). ~~`move()` uses the dependants end to adjust every dependant.~~ **`move()` writes NO dependant (measured ruling, 2026-10-05): dependency facts name classes, never places; generate re-derives the dependants' import lines.**

~~**Member order** (grammar `body`): all `attribute` lines, then `property`, then `relationship`, then `collection`, then methods — one per line.~~ **SUPERSEDED 2026-10-03 (Tron): attribute → relationship → collection → property → method** — data members on top, properties next to the other methods.

- **TH1 one file per type, derived:** ~~every catalogued class~~ **every catalogued class that pure Thinglish shows as a type (rulings 4–7: a 1:1 model has NO own file)** has exactly one `.thing` file of the right kind in its component's `<Component>/latest/src/thinglish/EAM/<layer>/`; expected set derived from the catalog (CHECKED / SKIPPED / TOTAL, SKIPPED 0); seed a missing or wrong-kind file → RED.
- **TH2 generated from the model:** `npm start` reproduces every `.thing` with zero diff; seed a hand-edit → RED.
- **TH3 lossless except EXACTLY the held set:** every model fact appears — namespace, dependencies, kind, type params, extends/implements, attributes (type, initializer, modifiers), properties, methods (type params, params incl. `...`/`?`/defaults, return type, modifiers, TypeScript body or `;`), relationships/collections (kind, `redefines`); seed: drop any one from the renderer → RED by name.
- **TH4 only grammar keywords:** every keyword used in any `.thing` belongs to the keyword set **derived from `ThinglishGrammar`**, each mapped per SC8 (an M3 element, an instance of `Namespace`/`Version`, or an attribute of an M3 element).
- **TH5 no invention:** a model fact the grammar cannot express is reported (the held table), never made up and never silently dropped.
- **TH6 member order (NEW 2026-10-02):** in every `.thing` body the member kinds appear in grammar order; seed an out-of-order member → RED.
- **TH7 rendering only (NEW 2026-10-02):** ~~the change set touches only `*.thing`~~ **outside the NAMED builders of this change (`M2ThingClass`, `ThinglishGrammar` — their model, source and their own generated targets), this spec and the gate itself, the change set touches only `*.thing`**: every other component's targets are byte-identical (seed: another component's model/ts/puml changed → RED by name). *Corrected 2026-10-02 (oopPO): the first wording was a false claim — the builders must change.* **AMENDED 2026-10-03 (plan [2026-10-03-modelunit-and-model-interfaces](plans/2026-10-03-modelunit-and-model-interfaces.md); oopTester's flag — the 'byte-identical' wording above was false for this change):** the allowed change set is the named builders (`M2ThingClass`, `ThinglishGrammar`), the specs, the gate, and the model-base rename to `ModelUnit` (~~`M1Layout` holder rule and the `FileServerModelDefinition` deletion~~ — withdrawn 2026-10-03, rule 12), whose files must differ ONLY by the rename (a rename-normalised diff is empty). Everything else stays byte-identical.
- Parsing `.thing` back (`ThinglishParser`, F6) is out of scope — these files are its input.

**Increments** (plan of record): **A** = this grammar + keyword rows + held table, `ThinglishGrammar` model, oopTester's SC8 extension — ONE atomic push. **B** = `M2ThingClass` + `<Component>/latest/src/thinglish/` for every component + TH1–TH5, with the target-listing tests' expectations as oopTester's patches.
