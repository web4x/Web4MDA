# How to create radical OOP code

*Spec 1 — binding for every TypeScript file in Web4MDA. Source doctrine: Tron, 2026-09-06. First enforcement in this repo: commit `017a8e3` (2026-09-14), where the scaffold's `index.ts` + module-level entry code were corrected into `Web4MDA.ts` + `static start()`.*

## 0. The one law

> **Every domain concept IS A CLASS that owns its DATA and its BEHAVIOUR. Callers ASK THE OBJECT.**

Everything below is a consequence of that sentence. A free function, a helper, a service, a util, a top-level `if` — any code that answers a question about a thing *without living on that thing's class* — is **a defect the moment it is written**, regardless of whether its tests are green.

## 1. File = class

One class per file; the file is named after the class, exactly.

```
EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/Web4MDA.ts            → export class Web4MDA
EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/Web4MDA.test.ts                     → tests for Web4MDA
EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/ScenarioUnit/latest/src/ts/EAM/layer2/ScenarioUnit.ts → export class ScenarioUnit
```

- **Never `index.ts`, `utils.ts`, `helpers.ts`, `types.ts`, `common.ts`.** Those names announce that the content has no owner.
- The test file carries the class name too, in each component's `latest/test/` mirroring its `latest/src/`: `<Component>/latest/test/<Class>.test.ts` — never next to the class.
- Barrel files (`index.ts` re-exporting everything) are not needed: importers name the class they want, `import { Web4MDA } from './Web4MDA.js'`.

## 2. No code outside a class

The only statements allowed at module level are:

1. `import` lines,
2. the `export class …` declaration,
3. at most one call that hands control to the class: `Web4MDA.start();`

Everything else — constants, `if` blocks, function declarations, arrow functions, `console.log`, `process.argv` handling — goes **inside** the class, as a method or a `static`/`readonly` member.

**Wrong (the scaffold as first written):**

```ts
export class Web4MDA { … }

if (import.meta.url === `file://${process.argv[1]}`) {   // rogue: nobody owns this
  console.log(new Web4MDA().describe());
}
```

**Right (commit `017a8e3`):**

```ts
import { pathToFileURL } from 'node:url';
import { Model } from './Model.js';
import { Web4MDAModel } from './Web4MDAModel.js';

export class Web4MDA {
  private model: Model = {};
  private initialized = false;

  constructor() {}

  init(model: Model = new Web4MDAModel()): this {
    this.model = model;
    this.initialized = true;
    return this;
  }

  describe(): string {
    if (!(this.model instanceof Web4MDAModel)) return 'Web4MDA (uninitialized)';
    return `${this.model.name} v${this.model.version}`;
  }

  /** Constructor-of-the-process: runs when this module is the entry, no-op on import. */
  static start(argv: readonly string[] = process.argv, entry: string = import.meta.url): boolean {
    const main = argv[1];
    if (main === undefined || pathToFileURL(main).href !== entry) return false;
    console.log(new Web4MDA().init().describe());
    return true;
  }
}

Web4MDA.start();
```

## 3. Every class MUST have an empty, parameterless constructor, a private `model: Model = {}`, and `init(): this`

**Tron, 2026-09-14:** *"every class MUST have an empty parameterless constructor"* and *"every class must have a private attribute `model` of the abstract class `Model` initialized with an empty JSON `{}`. It must have an `init` method returning `this` that initializes the model and sets the private attribute `isInitialized` to true."*

**Tron, 2026-09-15 (DRY):** the shape below is written ONCE, in `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/UcpComponent.ts`. *"We need a Component base class: UcpComponent that classes with models have to extend. It implements Displayable and Model."* Every class with a model extends `UcpUnit` (the §3 machinery + `uuid`; a File is one) — every COMPONENT `extends UcpComponent` ([ucp.md](ucp.md)) — and inherits `model` (protected, typed `Partial<Model>` — `{}` is a model with nothing yet, since a `Model` is a `Unit` and a unit has a uuid, [ucp.md](ucp.md)), `init()`, `isInitialized`, and the `Displayable` getters (`name`, `displayName`, `icon`, `badge`, `description`); it overrides only `protected defaultModel()` to name its model class. `Displayable` is a Thinglish interface (`EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Displayable.ts`: an abstract class `extends Interface` with `abstract get displayName(): string` etc. — [thinglish.md](thinglish.md)), as are `Component` (the §3 contract) and `View`. **`name` defaults to the class name** (later fully qualified with its package, e.g. `com.google.EAM.layer2.GoogleMapModel`); **`displayName` defaults to `name`**. A class that repeats the machinery instead of extending `UcpComponent` is a DRY violation.

```ts
import { Model } from './Model.js';
import { RoomModel } from './RoomModel.js';
import { UcpComponent } from './UcpComponent.js';

export class Room extends UcpComponent {
  constructor() {
    super();                           // empty, parameterless — always
  }

  protected override defaultModel(): Model {
    return new RoomModel();            // the only thing a class says about its model's birth
  }
}
```

The machinery that `UcpComponent` carries for it (this is what every class USED to spell out):

```ts
import { Model } from './Model.js';
import { RoomModel } from './RoomModel.js';

export class Room {
  private model: Model = {};           // the model — empty JSON until init()
  private initialized = false;

  constructor() {}                     // empty, parameterless — always

  init(model: Model = new RoomModel()): this {
    this.model = model;                // state enters HERE, never through the constructor
    this.initialized = true;
    return this;                       // chainable: new Room().init(...)
  }

  static from(unit: ScenarioUnit): Room {   // a factory is init() over a unit
    return new Room().init(RoomModel.from(unit));
  }
}
```

The three parts:

1. **`constructor() {}`** — `new X()` must always succeed and yield a valid, empty instance. **No constructor parameters, ever**: no `constructor(readonly id: string)` parameter-properties, no constructor injection. Write it explicitly even though TypeScript would synthesize it, so a later "just add one parameter" shows up in the diff.
2. **`private model: Model = {}`** — the model is the object's data, i.e. its scenario unit (§7). Its declared type is the **abstract class `Model`** (`EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Model.ts`); its initial value is the **empty JSON `{}`**. `Model` deliberately has no required members, which is exactly what makes `{}` a legal empty `Model`. **The attributes every model always has — `uuid`, `name` — live on the typed abstract class `ModelUnit extends Model`** (`EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/ModelUnit.ts`; Tron, D1 2026-09-14): `uuid: string = crypto.randomUUID()` (every model is identified at birth; a rehydrated one carries its stored uuid), `name = ''`. A concrete class pairs with a concrete model class, `XModel extends ModelUnit`, that carries the class-specific fields and overrides the name (`Web4MDAModel` → `override name = 'Web4MDA'`, `version`). Nothing typed ever goes on `Model` itself.
3. **`init(model: Model = new XModel()): this`** — assigns the model, sets the private `initialized` to `true` (read via `get isInitialized(): boolean`), returns `this`. All state enters through `init()`; every factory (`static from(unit)`) is `new X().init(...)` underneath. Behaviour that needs the model narrows it (`this.model instanceof XModel`) and answers honestly when uninitialized.

Why this is law, not style:

- **The scenario unit is the model** (§7). An object must be constructible *empty* and then rehydrated from its unit; constructor arguments would be a second, competing way to build the object — a DRY violation between `new X(a, b)` and `X.from(unit)`.
- **Generic construction.** Factories, registries, deserializers and the traceability graph (§9) instantiate classes by name — `new (ctor)().init(model)` — without knowing their arguments. A class needing constructor arguments cannot participate.
- **Self-healing by construction** (§10): an empty instance with `{}` as its model is always a valid starting point to rebuild from; `isInitialized` tells the object (and its owner) whether it has been rebuilt yet.

Rules:

- Fields other than `model`/`initialized` get safe empty defaults (`''`, `[]`, an explicit `undefined` type) so the empty instance is type-valid.
- `model` and `initialized` are **`private`** — the outside world talks to behaviour, not to the model. The private attribute is `initialized`; the public **boolean getter is `isInitialized`** — a boolean getter is named `isX` (Tron). Callers read `obj.isInitialized`; nothing outside can write it.
- `init()` is idempotent in shape: calling it again replaces the model. It never throws on an empty model.

Reference implementation: `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Model.ts` → `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/ModelUnit.ts` → `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Web4MDAModel.ts`; `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/Web4MDA.ts` (tests: `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/Model.test.ts`, `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/Web4MDA.test.ts`).

```
Model            abstract, memberless                                 — what `{}` is before init()
└─ ModelUnit    abstract, uuid + name                                — what every model IS once it exists
   ├─ ItemModel  abstract, + displayName, icon, badge, description    — every model of a thing a user can SEE (Tron 2026-09-14)
   │  └─ Web4MDAModel                                                — concrete
   └─ XModel     concrete, class-specific                             — ClassModel, AttributeModel, …
```

`ItemModel` (`EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/ItemModel.ts`) enforces the presence of `uuid`, `name` (via ModelUnit), `displayName`, `icon`, `badge`, `description` on every visible item's model; a concrete model overrides them with its values (`override displayName = 'Web4 MDA'`).

**The model law (Tron, 2026-10-03; plan [2026-10-03-modelunit-and-model-interfaces](plans/2026-10-03-modelunit-and-model-interfaces.md)):** `Model`, `ModelUnit` (ex-~~`TypedModel`~~ — it adds the uuid that makes every model a unique unit) and `ItemModel` are **interfaces**; every `XModel extends ItemModel` is, in pure Thinglish, a **pure interface** carrying its attributes, relationships, collections and properties. Its translation into TS/JS (or any future language) is, by M2 convention, a **concrete standalone entity class** — instantiable, JSON-serializable, no extra `…Entity` types — that serves as a UcpComponent's model (`class Web4MDA extends UcpComponent<Web4MDAModel>`: the component HOLDS its model, it does not implement it).

## 4. `static start()` — the process constructor

**Amended by [bootstrap.md](bootstrap.md) rule 6 (2026-09-24):** `static start()` is additionally the **type-initialisation point** — after it, the class answers `type()` with its own `ClassModel`. It stays ONE method: type-init plus the entry guard through `super.start(argv, entry)`; only `Web4MDA` self-starts its work, every other class's `start()` is invoked after its code is loaded.

This is the OOSH `script.start()` pattern carried into TypeScript. Rules:

- Exactly one class per executable holds `static start()`. Library classes have none.
- `start()` takes its environment as **parameters with defaults** (`argv = process.argv`, `entry = import.meta.url`) so a test can call it with fake values — it must be **failable** in a test, not just "runs in prod".
- `start()` **returns** whether it ran (`boolean`) or the object it built; it never swallows its outcome.
- `start()` contains no domain logic. It constructs the root object, initializes it, and asks it to do its job: `new Web4MDA().init().describe()`. Anything longer than a few lines is domain behaviour that belongs on an instance method.
- Compare entry paths with `pathToFileURL(argv[1]).href`, never by string-concatenating `file://`.

## 5. The object owns its answer

Before writing any function, ask: **"What is this a question about?"** The answer names the class the code belongs on.

| You are about to write | It belongs on |
|------------------------|---------------|
| `isBinary(mimeType: string)` | `MimeType#isBinary` |
| `parseUnit(json: string)` | `ScenarioUnit.from(json)` — a static factory over `new ScenarioUnit().init(...)` (§3) |
| `renderRoom(room: Room)` | `Room#render()` |
| `fileSize(path: string)` | `File#size` |
| `validate(x)` | `X#validate()` |

- **Signature smell**: `fn(ref, …)` where the first argument is *the thing* → make it a method on the thing.
- **Duplicate smell**: the same behaviour implemented in two places → collapse both into the owning class and **delete** the duplicates. Never shim, never "fix it everywhere" — that is the DRY violation Tron named.
- **Type-string smell**: `if (contentType === 'image/png')` at a call site → the content-type is a `MimeType` object; ask it (`mimeType.isImage`), never parse the string where it is used.

## 6. Data + behaviour together

A class is not a struct with functions next to it.

```ts
// wrong: anaemic data + external behaviour
interface Room { id: string; children: Unit[] }
function addChild(room: Room, unit: Unit): Room { … }
function render(room: Room): string { … }

// right: the Room knows how to gain a child and how to render itself
export class Room {
  private model: Model = {};
  private initialized = false;

  constructor() {}

  init(model: Model = new RoomModel()): this {   // RoomModel carries id + children
    this.model = model;
    this.initialized = true;
    return this;
  }

  add(unit: Unit): this {
    this.#children.push(unit);
    return this;
  }

  render(): string { … }
}
```

- Prefer `readonly` fields and `#private` state; expose behaviour, not setters.
- `interface`/`type` are allowed for *contracts* (what a class promises) — never as a substitute for the class that fulfils them.

## 7. The scenario unit is the model — and the only transport

- The scenario-unit JSON **is** the model; it is the only thing that crosses a process boundary (REST, files, queues). REST = *REpresentational State Transfer*: the unit is the representation. **There is no invented wire format, no DTO layer, no mapper.**
- *(2026-10-01: the concrete ScenarioUnit, its JSON shape and the ONE store are specified in [scenario.md](scenario.md), spec 13.)*
- A class that is part of the model can turn itself into a unit and be rebuilt from one: `toUnit(): ScenarioUnit` / `static from(unit: ScenarioUnit): X` (= `new X().init(...)`, §3). Those two live **on the class**, not in a serializer.
- **Ingress exemption**: a native binary (multipart upload) may enter as bytes **only at the edge**, and is converted into a scenario unit immediately by its `MimeType` class. The binary never propagates inward.

## 8. MimeType-class-first

A mime type is a class. It owns `isBinary`, `parser`, `load`, `saveAsScenarioUnit`. All content dispatch goes through the `MimeType` object; the natural content classes are `WebItem`, `Image`, `Email`, `Contact`, `CalendarEntry`. If a call site branches on a content-type string, the branch is in the wrong place.

## 9. Every class has traceability + check-before-create

- A class without a traceability unit does not exist for the graph.
- **Before minting a class, check it is not already there.** A duplicate class is a traceability defect, not a naming quirk.

## 10. Self-healing emerges by construction

If you find yourself writing a recovery protocol, retry-handshake, or "resync" step, the model is wrong: the object that owns the state should own its recovery as an ordinary method. Tron: *"reevaluate it oop, then it cannot not self heal."*

## 10a. Dependencies point upward only — a meta level never knows its instances

**Tron, 2026-09-14: "M3 MUST NOT have any dependencies to M2!!! ~~M2 may use M3 to instantiate itself.~~"** — the second sentence is **SUPERSEDED 2026-09-29** ([mof-self.md](mof-self.md), Tron: "no arbitary factories other than the new x.init(modelJSON)"); the first stands.

A level imports the level *above* it, never below: M1 → M2 → M3. The same holds for any base/meta class: it must not import its subclasses or its instances by name. Construction across levels is **generic** — the meta class offers `instantiate(ctor)` = `new ctor().init()` (this is what §3's parameterless constructor is for), and the lower level asks for itself:

```ts
// M3 — knows nothing of M2
// ~~instantiate<T>(ctor: new () => T & { init(): T }): T { return new ctor().init(); }~~  REMOVED 2026-09-29 (mof-self.md): no factories

// M2 — ~~uses M3 to instantiate itself~~ SUPERSEDED 2026-09-29: constructed by new M2X().init(modelJSON)
// ~~static create(): M2AbstractClass { return new M3Class().init().instantiate(M2AbstractClass); }~~  SUPERSEDED 2026-09-29 (Tron, spec 11 mof-self.md): no factories - construct with new M2AbstractClass().init(modelJSON)
```

Smell: a base or meta class whose `import` lines list its own subclasses/instances (`M3Class` importing `M2AbstractClass`). Gate: scan the import lines of the higher level's folder for the lower level's path and assert 0 (failable by the same scanner finding the upward import in every lower-level file).

## 11. Review checklist (apply to every diff)

1. Is every file named after the one class it holds? (§1)
2. Is there any statement at module level other than imports, the class, and `X.start()`? (§2)
3. Does every class have an explicit `constructor() {}` with **no parameters**, a `private model: Model = {}`, and an `init(): this` that sets the model and flips `private initialized` (public getter `isInitialized`)? (§3)
4. Does `start()` take its environment as parameters and return its outcome? (§4)
5. Does any function take *the thing* as its first argument instead of being a method on it? (§5)
6. Is the same behaviour implemented twice? Collapse + delete. (§5)
7. Is a content-type compared as a string anywhere? (§5, §8)
8. Is there an interface/type standing in for a class, with the behaviour living elsewhere? (§6)
9. Does anything cross a boundary that is not a scenario unit (past the ingress edge)? (§7)
10. Does the new class already exist under another name? (§9)
11. Is there a bolted-on recovery/handshake? (§10)
12. Does any base/meta class import its subclasses or instances — does any level import a level below it? (§10a)
13. Does any gate walk a hand-written list of files/classes where its title claims every/all/anywhere? Derive it (readdirSync / catalog / graph); a literal may only pin a derived set. (§12)
14. Does any gate's coverage depend on an incidental fact of this box (ambient toolchain, a server being up, a file happening to exist)? Add an environment-independent complement (an injectable decision, unit-tested) beside the visible-skip arm. (§12)

A "yes" on any line is a defect to fix before the diff is green — tests passing does not override this list.

## 12. Gating this spec

A tester gates the **hazard**, not the actors: count implementations of a behaviour *outside* its owning class and assert **0** (the owning method excepted positionally, never by a self-describing phrase); assert no content-type-as-string; assert no non-unit payload past the ingress edge; assert **every exported class has a parameterless constructor** (`X.length === 0`, `new X()` succeeds), a `model` property equal to `{}` before `init()`, and an `init()` that returns the same instance and flips `isInitialized` to `true`. Each gate must be **failable** — seed a real violation and watch it go red before trusting the green.

**A gate's scan list is DERIVED from ground truth, never hand-written** (standing rule, oopPO 2026-09-21 — the third time this class bit: key order asserted-not-proven, catalog-vs-hand-list, a "no two-step init anywhere" arm that scanned a literal list of 6 of 57 files). The set a gate walks — files, classes, interfaces, models, nodes — comes from `readdirSync`, the catalog (`classes()`, `interfaceClasses()`, `concreteClasses()`), the graph, or the model at hand; a literal list may only PIN a derived set (`expect(derived).toEqual([...])`, so the pin itself is checked), never BE the scan. A title that says "every" / "all" / "anywhere" is a claim about the derived set; the assertion must walk that set. Review line 13.

**Extension (oopPO, 2026-09-21, same family, twice in one session): a gate's coverage must never depend on an INCIDENTAL fact** — not a hand-written list, and not the ambient toolchain either. The preflight's fail-fast arms ran only because this box happens to have node 16 ambient; on a node-22-only box they skip (honestly), leaving the customer-symptom guard unproven exactly where it matters. Either DERIVE the coverage from ground truth, or COMPLEMENT the environment-dependent arm with an environment-independent proof: make the decision injectable (a pure function of its inputs — `preflight(version, script)`), unit-test it with the old and the new inputs on whatever node runs, and keep the ambient arm as the environment proof that skips visibly. A visible skip is honest; a guard that is only ever verified by accident is not a guard. Review line 14.
