# How to MDA — the refactoring plan for the MOF component tree (`EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/`)

*Spec 3 — a PLAN, not yet code. Written 2026-09-14 after Tron corrected the first MOF cut (`b91fc72`). Nothing below is implemented until each increment's gate is green; the increments are the work order.*

## 0. Tron's intent (verbatim, the source of every line below)

> "the M2 abstract class is a class that is yet language independent. the M2TypescriptClass is the same class in the Typescript language. each keyword in Typescript must be an instance of a M3 class. not just strings. … the M2 abstract class has a uuid and a name. all classes have a uuid. the abstract class has a name. the same model.name json will produce different M1classes with that name in different languages."

In MDA terms: the **M2AbstractClass is the PIM** (platform-independent model of a class); **M2TypescriptClass / M2ES2020Class are PSMs** (the same class bound to a platform/language); **M1 classes are the generated code**, one per language from **one** JSON model; and the language itself — its keywords, its types — is **modelled as objects at M3/M2, never as string literals inside a generator**.

## 1. What `b91fc72` got wrong (measured against §0)

| # | As built | As intended | Consequence |
|---|----------|-------------|-------------|
| W1 | `M2AbstractClass extends M2TypescriptClass extends M2ES2020Class` — "abstract" was a *TypeScript feature* (the `abstract` keyword). | `M2AbstractClass` is the **language-independent** class; `M2TypescriptClass` and `M2ES2020Class` are **that class in a language**. The hierarchy is **inverted**. | The PIM depends on a PSM. Wrong direction of dependency; cannot add a language without touching "abstract". |
| W2 | Keywords are string literals inside `sourceOf()` / `classHeader()` (`'export '`, `'abstract '`, `'private '`, `'static '`, `'get '`, `'constructor() {}'`). | **Every keyword is an object** — an instance of an M3 class (`M3Keyword`) with uuid, name, language — owned by the language, composed (not concatenated) into source. | The language is not modelled; only its output is. Not MDA. |
| W3 | No uuids anywhere. `ClassModel` has `name` only. | **All classes have a uuid.** The abstract class has uuid + name. Keywords, types, attributes, methods, parameters: uuid each. | No traceability; duplicates cannot be detected (radical-oop §9). |
| W4 | `M1Catalog` hand-builds `ClassModel`s in TypeScript code, with TypeScript-specific content (`imports` as TS lines, `private` visibility, TS type strings). | The model of a class is **one JSON unit** (`{ uuid, name, … }`), language-independent; the **same JSON** goes to every language's M2 class and yields an M1 class *of that name* per language. | The model is contaminated by one platform; a second language cannot consume it. |
| W5 | Types are strings (`'Model'`, `'readonly string[]'`, `'boolean'`). | Types are objects (instances of `M3Type`), bound per language (`this` / `boolean` in TS; nothing in ES2020). | Same disease as W2. |

W1 is the root; W2–W5 follow from treating "the TypeScript output" as the thing being modelled.

## 2. Target meta-architecture

```
M3  the meta-metamodel — what a class, a keyword, a type, an attribute, a method, a parameter ARE
    M3Class      instances → M2AbstractClass, M2TypescriptClass, M2ES2020Class
    M3Keyword    instances → every keyword of every language (export, class, extends, abstract, private, static, get, constructor, import, from, return, this, new, …)
    M3Type       instances → every type of every language (string, boolean, this, void, readonly string[], <a class name>…)
    M3Attribute  instances → the attributes of a class (uuid, name, type-ref, visibility-ref, initializer)
    M3Method     instances → the methods of a class (uuid, name, parameters, return-type-ref, body, isStatic, isGetter)
    M3Parameter  instances → the parameters of a method

M2  the metamodel — the class, language-independent AND per language
    M2AbstractClass                 uuid + name + attributes + methods. NO keywords, NO language types. The PIM.
    M2Language (abstract)           owns its keyword instances and type instances; knows how to render an M2AbstractClass
      M2TypescriptLanguage          keywords: export class abstract extends private public protected static get readonly constructor import from return this new …
      M2ES2020Language              keywords: export class extends static get constructor import from return this new   (no abstract / private / readonly / types)
    M2TypescriptClass extends M2AbstractClass   the same class, bound to M2TypescriptLanguage
    M2ES2020Class     extends M2AbstractClass   the same class, bound to M2ES2020Language
    M2Keyword   an instance of M3Keyword: { uuid, name, language }   — a keyword IS an object
    M2Type      an instance of M3Type:    { uuid, name, language }

M1  the model — concrete classes of this repository, one per (json, language)
    M1Class     { uuid, name, language, source }  produced by an M2 language class from ONE json
    M1Catalog   the JSON units of the classes that exist:  model/<Name>.class.json  { uuid, name, … }
```

**Dependency direction (the fix for W1):** `M2TypescriptClass → M2AbstractClass`, `M2TypescriptClass → M2TypescriptLanguage → M2Keyword/M2Type → M3Keyword/M3Type`. Nothing in `M2AbstractClass` imports a language.

**The one-json-many-languages invariant (§0, last sentence):**

```ts
const json = JSON.parse(readFileSync('model/Web4MDA.class.json'));   // { uuid, name: 'Web4MDA', … }
const pim  = new M2AbstractClass().init(json);                        // language-independent
const ts   = new M2TypescriptClass().init(json).create();            // M1Class 'Web4MDA' in TypeScript
const es   = new M2ES2020Class().init(json).create();                // M1Class 'Web4MDA' in ES2020
ts.name === es.name === pim.name === 'Web4MDA'
ts.uuid === es.uuid === pim.uuid                                      // same class, same identity
ts.toSource() !== es.toSource()                                       // different language, different code
```

## 3. Invariants (every increment must keep them)

0. **M3 MUST NOT depend on M2 (Tron, 2026-09-14). ~~M2 may use M3 to instantiate itself.~~** (**SUPERSEDED 2026-09-29, [mof-self.md](mof-self.md): no factories; `new X().init(modelJSON)` only — the static-create part of this line is void, M3-imports-nothing-from-M2 stands.**) ~~`src/MOF/M3/*`~~ **[now: `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M3/**`]** imports nothing from `M2/`; every M2 class has `static create()` = `new M3Class().init().instantiate(M2X)`. Gate: import-line scan of ~~`src/MOF/M3`~~ **[now: `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M3`]** = 0 references to `/M2/` (failable: the same scan finds `M3Class` in every M2 file). Done `52d8b68`→next commit.
1. **Every class has a uuid.** `uuid` is a property of the class's model at every level (M3 keyword/type/class, M2 class, M1 class). Minted once (`crypto.randomUUID()` via a `Uuid` class — an object, not a helper), stored in the JSON, never re-minted for an existing name (check-before-create, radical-oop §9).
2. **The abstract class has a name.** `M2AbstractClass.model = { uuid, name, attributes, methods }`. No keyword, no visibility literal, no language type string may appear in it.
3. **Keywords and types are objects.** A renderer emits `keyword.render()`, never `'export '`. Gate: `grep -c "'export\|'class \|'abstract\|'private\|'static\|'get '"` over ~~`src/MOF/M2/*.ts`~~ **[now: `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/**/latest/src/ts/**/*.ts`]** = **0** outside the keyword-instance declarations of the language classes (the owning class excepted positionally, radical-oop §12).
4. **One JSON → n languages.** The same file yields an M1 class per language with equal `uuid`/`name` and different `source`.
5. **Everything still follows radical-oop §3** (`constructor() {}`, `private model: Model = {}`, `init(): this`, `isInitialized`) and is gated by `RadicalOopGate`. `RadicalOopGate` itself gains the uuid check once D1 is decided.
6. **The generator still reproduces disk** (mof.md gate 3) for TypeScript — this is the regression net during the whole refactoring. It may go red only inside an increment, never at an increment's end.

## 4. Refactoring increments (work order; each ends green + committed + pushed)

### inc-1 — uuid everywhere (W3) — ✅ DONE (D1 ruling; no store yet, so the JSON persistence part waits)
- ~~`TypedModel extends Model`~~ `ModelUnit extends Model` with `uuid: string = crypto.randomUUID()` + `name = ''`; `ClassModel`/`AttributeModel`/`MethodModel`/`ParameterModel`/`Web4MDAModel` extend it. (`Uuid` helper class not needed — `crypto.randomUUID()` is a browser+Node global; a class would own nothing.)
- `M1Catalog` keeps the once-minted uuids of the four existing classes **in code** (Tron: no scenario store yet); JSON units come with the store.
- **Gate (green):** every catalogued class has a valid v4 uuid; all distinct; a second catalog yields the *same* uuids; the generated JS model carries a uuid at birth.

### inc-2a — attributes modelled per language — ✅ DONE (built the right way round from the start)
- `M3Element` (abstract; ~~generic `instantiate(ctor, model?)`~~ removed 2026-09-29 by [mof-self.md](mof-self.md) — no factories) ← `M3Class`, `M3Attribute`. `M2AbstractAttribute` (language-independent) ← `M2Typescript/ES2020/PlantUml/MermaidAttribute`; language classes delegate every attribute line. Gate: one `AttributeModel` → 5 distinct renderings, same uuid; M3 still imports nothing from M2.
- **The hierarchy is relationships (2026-09-17):** `ClassModel.superclass` / `interfaces` are derived from `generalization` / `realization` `RelationshipModel`s (mof.md 10c). Strings for extends/implements are gone.
- **Imports are objects (2026-09-15):** `ClassModel.imports: ImportModel[]` (`name`, `from`, `isInterface`), resolved by `M1Catalog.import()`; languages render the specifier they need (Thinglish files kinds apart). Strings are gone.
- **Minimal M3 (Tron, 2026-09-14: "do minimal M3. there will be a M3 relationship like class contains attributes or methods")**: `M3Method` + `M3Relationship` (`RelationshipModel`: kind/source/target) added; `M3Class.init()` establishes `M3Class contains M3Attribute` and `M3Class contains M3Method`. Keyword/Type/Parameter stay out of M3 until asked (inc-3/4).

### inc-2 — flip the hierarchy (W1) — classes still pending (attributes done in inc-2a)
- `M2AbstractClass` becomes the base: `init(json)` → uuid + name + attributes + methods; `get uuid`, `get name`; **no** rendering, **no** language.
- `M2TypescriptClass extends M2AbstractClass`, `M2ES2020Class extends M2AbstractClass`. The TypeScript-`abstract`-keyword concept moves where it belongs: an attribute of the class model (`isAbstract`) that only a language with an `abstract` keyword renders.
- `M3Class.createM2AbstractClass()` returns the base; `createM2TypescriptClass()` / `createM2ES2020Class()` return the bound subclasses.
- **Gate:** `import` graph — `M2AbstractClass.ts` imports nothing from `M2Typescript*`/`M2ES2020*`/any language (assert with a `readFileSync` + regex test, failable by seeding an import); mof.md gate 3 still green.

### inc-3 — keywords as objects (W2)
- `M3Keyword` (M3): `create(name, language): M2Keyword`. `M2Keyword` (§3 shape): `{ uuid, name, language }`, `render(): string`.
- `M2Language` (abstract, M2): owns its keyword instances as **typed attributes** (`readonly export: M2Keyword`, `readonly class: M2Keyword`, …) created by `M3Keyword` in `init()`; `keywords(): M2Keyword[]`.
- `M2TypescriptLanguage`, `M2ES2020Language`: each declares exactly its keyword set (see §2). ES2020 has **no** `abstract`, `private`, `public`, `protected`, `readonly`.
- Renderers compose tokens: `[this.language.export, this.language.class, name].map(t => t.render())`. Every string literal keyword in the MOF/M2 component tree disappears.
- **Gate:** invariant 3 grep = 0 (failable by seeding `'export '` back); every keyword of every language has a uuid and the uuids are distinct across languages (`export`@TS ≠ `export`@ES2020 — same name, different instance); mof.md gate 3 still green; `M2ES2020Language` cannot render `isAbstract` (asserts it has no `abstract` keyword and emits nothing for it).

### inc-4 — types as objects (W5)
- `M3Type` (M3) → `M2Type` instances per language (`string`, `boolean`, `this`, `void`, `Model`, `readonly string[]`… for TypeScript; **none** for ES2020).
- `AttributeModel.type`, `MethodModel.returnType`, `ParameterModel.type` become **type references** (uuid/name of an M2Type, language-independent where possible: `string`/`boolean` are abstract types that each language binds; `this` is a TS binding).
- **Gate:** no type string literal in renderers; the TS renderer resolves every type-ref to an `M2Type` of *its* language; the ES2020 renderer emits no types; mof.md gate 3 still green.

### inc-5 — one JSON, many languages (W4)
- `M1Catalog` reads `model/*.class.json` (the units) — no hand-built models in TypeScript. Imports are modelled as **references to classes by uuid** (`requires: [uuid…]`), not as TypeScript `import` lines; each language renders the import syntax from the reference (`import { X } from './X.js'` in both TS and ES2020 — the keyword instances `import`/`from` of that language).
- `M2TypescriptClass.create()` and `M2ES2020Class.create()` consume the same JSON.
- **Gate (the intent gate):** for each JSON unit: TS and ES2020 M1 classes have equal `uuid` and `name`, different `source`; the TS source equals disk (gate 3); the ES2020 source is valid ECMAScript (parse with `new Function` or `acorn`-free check: `node --check` on a temp file via `Uuid`-named path, cleaned up).

### inc-6 — write it back (M1 as real files)
- `M1Class.save(dir)` writes `toSource()` to `<dir>/<name>.<ext>` (`.ts` / `.js` per language). Regenerate each component's `latest/src/ts/*.ts` from `model/*.class.json` and **diff = 0** (normalized) — the repository is now produced by its own model.
- **Gate:** regeneration reproduces the tree — ~~`git diff --exit-code src/` is clean after `npm start`~~ **[now: `git diff --exit-code EAMD.ucp/Components` is clean after `npm start`]**.

## 5. Decisions for Tron (block the increment they are named in; everything else proceeds)

- **D1 — DECIDED by Tron 2026-09-14: "all attributes like uuid and name go into the empty model as a typed abstract class extending Model."** → `Model` stays memberless (`{}` legal); ~~`TypedModel extends Model`~~ `ModelUnit extends Model` carries `uuid: string = crypto.randomUUID()` and `name = ''`; every ~~`XModel extends TypedModel`~~ `XModel extends ModelUnit`. Done in ~~`…/layer3/TypedModel.ts`~~ `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/ModelUnit.ts`, models rebased, catalog uuids minted once and kept in code (no store yet). None of my three options — Tron's is cleaner: the typing lives in a class, not in optionality.
- **D2 (inc-1) — JSON unit location + name.** `model/<Name>.class.json` (by name, human-readable) vs `scenario/<uuid>.json` (by uuid, Web4RawBin's one-store convention). Recommended: `model/<Name>.class.json` now; the file carries the uuid inside.
- **D3 (inc-3) — keyword set per language.** Proposed sets in §2. ES2020 class fields (`model = {}`) are ES2022 syntax strictly; keep calling the language ES2020 as Tron named it, or rename to ES2022? Recommended: keep the name, note the fact.
- **D4 (inc-3) — `M2Language` as its own class (recommended) vs. keywords declared directly on `M2TypescriptClass`.** A language class lets several class-kinds (class, interface, enum later) share one keyword set and gives the keywords one owner.

## 6. Out of scope (deliberately)
- Interfaces, enums, generics, decorators — the M3 gets `M3Class`/`M3Keyword`/`M3Type`/`M3Attribute`/`M3Method`/`M3Parameter` only.
- A parser (code → model). This plan is model → code. The disk-equality gate is the substitute for a parser until Tron asks for one.
- Any language beyond TypeScript and ES2020.

## 7. Done-when
All six increments green, `spec/mof.md` rewritten to describe the target (its §2 diagram replaced by this file's §2), this file marked **EXECUTED** at the top with the commit hashes per increment, and the component tree regenerable from `model/`.
