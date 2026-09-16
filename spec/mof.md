# MOF — the meta-levels of Web4MDA

*⚠ Spec 2 describes the FIRST cut (`b91fc72`), which Tron corrected: the hierarchy is inverted and keywords are strings. The target is planned in [howto-mda.md](howto-mda.md); this file is rewritten when that plan is executed.*

*Spec 2 — how classes are modelled at M3 / M2 / M1 in `src/MOF/`. Every class here follows [radical-oop.md](radical-oop.md) §3 and is gated by `RadicalOopGate`. Tests live in `test/`, mirroring `src/`.*

## The levels

| Level | Meaning | Owning class | Instances are… |
|-------|---------|--------------|----------------|
| **M3** | the **minimal** meta-metamodel (Tron): `M3Element` (abstract; owns generic construction `instantiate(ctor, model?)`) ← `M3Class` (the class of classes), `M3Attribute`, `M3Method`, `M3Relationship` (`<source> <kind> <target>`, `RelationshipModel`). The only M3 relationship so far is **contains**: `new M3Class().init().contained` = `M3Class contains M3Attribute`, `M3Class contains M3Method`, `M3Class contains M3Relationship` — relationships are elements with a uuid, not bare arrays; targets are named by the elements themselves, never literals — **depends on nothing in M2** | `src/MOF/M3/` | the M2 class / attribute / method / relationship concepts, which create themselves via `M2X.create()` → `M3X.instantiate` |
| **M2 attributes** | one `AttributeModel` (uuid, name, type, visibility, initializer, override), rendered per language: `M2AbstractAttribute` (language-independent: `model: Model = {}`) ← `M2TypescriptAttribute` (`private model: Model = {};`) · `M2ES2020Attribute` (`model = {};`) · `M2PlantUmlAttribute` (`-model: Model = {}`) · `M2MermaidAttribute` (`-Model model`). The language classes ask these for every attribute line — **built the right way round** (abstract = language-independent parent). | `src/MOF/M2/M2*Attribute.ts` | — |
| **M2 relationships** | a relationship END, language-independent: `M2AbstractRelationship` (`name: Target multiplicity`, `0..1` by default — one other thing or none; `isMany`, `isOptional`) ← `M2AbstractCollection` (`0..n` by default — many). Tron: *"a children collection which is a relationship with multiplicity 0..n — so collection extends relationship"*. Instances of `M3Relationship`. The languages render an end through them: TS interface `abstract get parent(): Tree \| undefined` / `abstract get children(): Tree[]`, TS class `parent: Tree \| undefined = undefined` / `children: Tree[] = []`, ES2020 field or nothing (abstract), Thinglish.js throwing getter, PlantUML `+parent: Tree [0..1]`, Mermaid `+List~Tree~ children`. | `src/MOF/M2/M2Abstract{Relationship,Collection}.ts` | — |
| **M2** | a language's class concept (metamodel) | `src/MOF/M2/M2ES2020Class.ts` → `M2TypescriptClass` → `M2AbstractClass`; `M2ThinglishTypescriptClass` (`gen/thinglish.ts/*.class.ts|*.interface.ts`) and `M2ThinglishClass` (`gen/thinglish.js/*.class.js|*.interface.js`) — [thinglish.md](thinglish.md); diagram languages `M2PlantUmlClass` (`.puml` + derived `.svg` via `PlantUmlServer`), `M2MermaidClass` (`.mmd`) | M1 classes, rendered in that language |
| **M1** | a concrete class of this repository (model). `src/UcpComponent.ts` (abstract, `implements Displayable`) is the base of every class with a model; `src/Unit.ts`, `Displayable.ts`, `Component.ts`, `View.ts`, `Tree.ts` are **Thinglish interfaces**: abstract classes `extends Interface` (`isInterface`, abstract members) — TS renders them as such, PlantUML `interface`, Mermaid `<<interface>>`, ES2020 the bare abstract class; `implements` (`interfaces[]` → header clause + generated `static get implements()`), `protected`, `override`, `abstract`; imports are `ImportModel`s | `src/MOF/M1/M1Class.ts`; the catalogue of what exists: `src/MOF/M1/M1Catalog.ts` | runtime objects (M0) |

Every level's data is a `ClassModel extends ItemModel` (`src/ClassModel.ts` — **every model derives from `ItemModel`, never bare `TypedModel` (Tron, 2026-09-15): a class, an attribute, a method, a parameter, a relationship, a server are all displayable (uuid, name, displayName, icon, badge, description)**; the model classes `ClassModel`, `AttributeModel`, `MethodModel`, `ParameterModel`, `RelationshipModel` — and the tooling `PlantUmlServer`/`PlantUmlServerModel`, `RadicalOopGate` — live in `src/`, NOT under `MOF/` (Tron): every `src/` class is an M1 class of this repository, catalogued and regenerated; `MOF/` holds ONLY the meta-machinery `M3/`, `M2/`, `M1/`. Fields: name, level, language, isAbstract, isEntry, superclass, imports, `AttributeModel[]`, `MethodModel[]` with `ParameterModel[]`, `RelationshipModel[]` — name, kind, source, target, multiplicity `0..1|0..n|1|1..n`, `redefines`; `typeParameters`, `typeArguments` for Thinglish templates). The class *is* the behaviour; the `ClassModel` *is* its scenario unit.

## What creates what

```
M2AbstractClass.create()   → new M3Class().init().instantiate(M2AbstractClass)   (M2 uses M3; M3 never imports M2)
M2TypescriptClass.create() → …instantiate(M2TypescriptClass)
M2ES2020Class.create()     → …instantiate(M2ES2020Class)
M2PlantUmlClass.create() / M2MermaidClass.create() likewise

new M2TypescriptClass().init().createExisting() → M1Class[]  Model · Web4MDAModel · Web4MDA
new M2AbstractClass().init().createExisting()   → M1Class[]  Model
new M2ES2020Class().init().createExisting()     → M1Class[]  the same three, as plain ECMAScript
new M2PlantUmlClass().init().createExisting()   → M1Class[]  as PlantUML class diagrams; language.derived(m1, root) → gen/svg/<Name>.svg
new M2MermaidClass().init().createExisting()    → M1Class[]  as Mermaid classDiagram

m1.toSource()   → the class's source, rendered by its metaclass in the metaclass's language
```

- An M2 class **creates** an M1 class from a `ClassModel` (`create(classModel): M1Class`) and **owns the rendering** of its language (`sourceOf(classModel): string`). `M1Class.toSource()` asks its metaclass — the object owns its answer, the language belongs to the metaclass.
- `M2TypescriptClass extends M2ES2020Class` (a TypeScript class *is* an ES2020 class plus types, visibility, `abstract`); `M2AbstractClass extends M2TypescriptClass` (and forces `isAbstract`).
- `M1Catalog` holds the models of the classes that **currently exist** at M1 (`src/Model.ts`, `src/Web4MDAModel.ts`, `src/Web4MDA.ts`).

## Gates (all failable, in `test/` mirroring `src/`)

1. Every MOF class passes `RadicalOopGate` (§3 shape: 0-arity constructor, `model` is `{}` before `init()`, `init()` returns `this` and flips `isInitialized`).
2. `M1Catalog` lists **exactly** the class files in `src/` — measured with `readdirSync`, not remembered.
3. `M2TypescriptClass.createExisting()` renders each M1 class to the source **on disk** (`src/<Name>.ts`, comment and blank lines stripped) — the generator reproduces the repository. A seeded change to a model breaks it (proven).
4. `M2AbstractClass.createExisting()` yields only `Model`, rendered `export abstract class Model { constructor() {} }`.
5. `M2ES2020Class` output contains no type annotations, no `private`/`abstract`/`readonly`.
6. `M2PlantUmlClass` / `M2MermaidClass` output carries each class by name + uuid, abstract/extends/visibility/static/getter in the diagram syntax; the `.svg` is a real rendering (`<svg`, contains the class name, not the server's welcome page) — run only when a PlantUML server is reachable, skipped visibly otherwise.
7. `PlantUmlServer` encodes like plantuml.com, reports unreachable honestly, throws on a failed render. It lives in `src/` (NOT under `MOF/` — Tron): like every `src/` class it is catalogued and regenerated, which forces it to be environment-agnostic (`TextEncoder` + `CompressionStream('deflate-raw')` + `fetch`, no `node:` import) — the generated JS `encode()` is executed and must equal the TS one.
7a. `RadicalOopGate` is a catalogued `src/` class too (no exclusion by name): no type alias outside the class, method bodies in plain ES2020 — the generated JS gate is executed against the generated `Web4MDA` and against a seeded broken class.
7b. `MethodModel` carries `visibility` (`public`/`private`) and `isAsync`; TypeScript renders `private `/`async `, ES2020 only `async `, PlantUML/Mermaid `-`/`+`.
8. The SAME `AttributeModel` renders to five different strings in the five attribute classes, all carrying the model's uuid (`test/MOF/M3/M3Attribute.test.ts`).
10. `M1Graph` (`src/MOF/M1/M1Graph.ts`): the class graph of the **MODEL** — every class the catalog models as a node, every `extends` / `implements` those models declare as an edge — generated top-down (M3 makes the PlantUML language, `M2PlantUmlClass.graphSource` renders the M1 models) into `gen/puml/Web4MDA.puml` + `gen/svg/Web4MDA.svg` via `npm run generate:graph` (chained into `generate`, §6). **Never from a scan of `src/`** (Tron, 2026-09-16: parsing source to draw the graph inverts MDA — the model is the truth, source is its output; the first cut did exactly that and was corrected). Whatever the model does not describe is not drawn: the graph *measures the model's completeness*. Gate: nodes/edges equal the catalog's models; roots, generics, kinds; the producer contains no `readFileSync`/`readdirSync`/`parseDeclaration`; each modelled class's declaration on disk says what its model says (a gate may read the prod surface, a producer may not); committed `.puml` == model-rendered; svg real (visible skip); failable: node drop, isolated implements-edge drop, isolated extends-edge drop, wrong kind, committed drift (`test/MOF/M1/M1Graph.test.ts`). Measured 2026-09-16: **24 modelled classes** (6 interfaces, 5 abstract, 13 concrete), 22 extends + 3 implements — of **47 classes on disk**: see "B — the self-describing MDA".
9. `M3Class` contains exactly `M3Attribute`, `M3Method` and `M3Relationship` as `M3Relationship`s of kind `contains`, each with its own uuid; nothing is contained before `init()`; a foreign `RelationshipModel` is not a containment (`test/MOF/M3/M3Relationship.test.ts`).

## Adding an M2 target — the wire-in contract (team standing rule, ratified by oopPO 2026-09-15)

Tron flagged that wiring a new language "fights the reproduce gate". It must not, and the gate is never the thing that gives (R1). The contract (§6 added 2026-09-15 after the gen/oosh regression):

1. **A target is new files under `src/MOF/M2/` only** — `M2<Lang>Class` (+ `M2<Lang>Attribute` / `Method` / `Relationship` as the language needs), each `static create()` through `M3Class`, each importing from `/M3/` (the M2 gate). Nothing under `MOF/` is catalogued, so a target has **zero** reproduce impact by construction.
2. **A target may enrich shared models only ADDITIVELY**: a new field with a default that leaves every existing rendering unchanged (e.g. `ParameterModel.isOptional = false` for OOSH `<?name>`). Never a semantic change of an existing field, never a removal.
3. **Every such field is mirrored as ONE line in that model's own catalog entry** (`M1Catalog.<model>Class()`), because the model classes are themselves catalogued M1 classes. The reproduce gate's diff names the exact missing line; that is the gate *working*, bounded and mechanical — not a fight.
4. **Languages are objects, not an enum.** `ClassModel.language` is a plain string; each `M2<Lang>Class` owns its language name in `defaultModel()`. Adding a target therefore edits no shared model at all in the common case.
5. **A language reads its own syntax where it writes it**: a parser from `<Lang>` source into `ClassModel` lives with the language (`M2<Lang>Class.parse`), never under `M1/`, and is gated by the round trip `render(parse(x)) == x`.
6. **Every committed `gen/` artifact is produced by `npm run generate`** — so `clean` + `generate` is idempotent for the whole tree. A target that generates from sources other than the catalog (OOSH generates from parsed hand-written scripts, `M2OoshClass.generate`, not from `M1Catalog.languages()`) registers its own step (`generate:oosh`) inside `generate`. A missing source is a **visible** skip (logged and returned; the gate `ctx.skip`s with the reason and computes its expected-file list from the same probe), never a silent green. Before committing a regenerate: `git status --short gen` must show no deletions — a deletion on regenerate is a producer that is not wired in, not cleanup. (Learned the hard way: `e822a9f` dropped `gen/oosh/*` because the pipeline did not cover the OOSH target.)
7. **The reproduce gate stays** (gate 3): generated TS equals `src/` for every catalogued class. Direction of truth today: `src/` is hand-written Thinglish.ts and the catalog mirrors it. The correct-by-construction endgame — models as scenario units in ONE store, `src/` generated from them, reproduce = generator output == committed `src/` — is surfaced to Tron for a program-level go (sequence recommended by oopPO: OOSH ships first, then the TS reader `M2TypescriptClass.parse` as the bridge, then the store). Until then this contract keeps the sync bounded.

## B — the self-describing MDA (design, build HELD for Tron's program-level word)

The graph drawn from the model has 24 nodes; `src/` holds 47 classes. The 23 missing are the MOF machinery — `M3Element/M3Class/M3Attribute/M3Method/M3Relationship`, the 16 `M2*` classes, `M1Class`, `M1Catalog`, `M1Graph`. They are deliberately **not catalogued** (contract §1: a target has zero reproduce impact), so **Web4MDA does not yet model itself**. Making it self-describing means the machinery becomes M1 `ClassModel`s too, the reproduce gate covers `src/**`, and the whole 47-graph — every language, every metaclass — generates purely from the model. This is the one-store endgame seen from the graph, and it supersedes "MOF is not catalogued".

What it takes (measured against the 23 files, not guessed):
1. **Renderer/model deltas** the machinery needs and the 24 do not: `import type` (`ImportModel.isTypeOnly`); `static override` / `abstract override` methods (`MethodModel.isOverride` and `isAbstract` exist — the static-and-override combination must render); method-level generics (`instantiate<T>(ctor: Instantiable<T>, …)` → `MethodModel.typeParameters`); `export type Instantiable<T> = …` in `M3Element.ts` is a type alias outside a class (radical-oop §2) and must become a class or an inline type first.
2. **Catalog entries for 23 classes with full method bodies** — never by hand: the TypeScript language's reader (`M2TypescriptClass.parse`, the (ii) bridge; today `parseDeclaration` + an off-repo body emitter) imports them ONCE into the store; from then on the model is primary and `src/MOF/**` is output like everything else.
3. **The store** ((iii), held): with a hand-maintained TS catalog, self-description would turn every M2 change into a two-place edit — the exact unbounded sync the wire-in contract forbids. Therefore B is sequenced **after** (ii) and (iii): OOSH ships → reader → store → self-description. Not before.
4. **Gate**: "`M1Graph` nodes == classes on disk" (47, the number the first cut measured by scanning) becomes a *model-completeness* gate that goes GREEN only when B is done — until then it is reported as a number (24 of 47), never faked green.

## Adding an M1 class

1. Write `src/<Name>.ts` per radical-oop.md §3.
2. Add its `ClassModel` to `M1Catalog` (gate 2 fails until you do; gate 3 fails until the model matches the file).
