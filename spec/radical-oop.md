# How to create radical OOP code

*Spec 1 — binding for every TypeScript file in Web4MDA. Source doctrine: Tron, 2026-09-06. First enforcement in this repo: commit `017a8e3` (2026-09-14), where the scaffold's `index.ts` + module-level entry code were corrected into `Web4MDA.ts` + `static start()`.*

## 0. The one law

> **Every domain concept IS A CLASS that owns its DATA and its BEHAVIOUR. Callers ASK THE OBJECT.**

Everything below is a consequence of that sentence. A free function, a helper, a service, a util, a top-level `if` — any code that answers a question about a thing *without living on that thing's class* — is **a defect the moment it is written**, regardless of whether its tests are green.

## 1. File = class

One class per file; the file is named after the class, exactly.

```
src/Web4MDA.ts        → export class Web4MDA
src/Web4MDA.test.ts   → tests for Web4MDA
src/ScenarioUnit.ts   → export class ScenarioUnit
```

- **Never `index.ts`, `utils.ts`, `helpers.ts`, `types.ts`, `common.ts`.** Those names announce that the content has no owner.
- The test file carries the class name too: `<Class>.test.ts`.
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

export class Web4MDA {
  readonly name = 'Web4MDA';
  readonly version = '0.1.0';

  constructor() {}

  describe(): string {
    return `${this.name} v${this.version}`;
  }

  /** Constructor-of-the-process: runs when this module is the entry, no-op on import. */
  static start(argv: readonly string[] = process.argv, entry: string = import.meta.url): boolean {
    const main = argv[1];
    if (main === undefined || pathToFileURL(main).href !== entry) return false;
    console.log(new Web4MDA().describe());
    return true;
  }
}

Web4MDA.start();
```

## 3. Every class MUST have an empty, parameterless constructor

**Tron, 2026-09-14: "every class MUST have an empty parameterless constructor."**

`new X()` must always succeed and produce a valid, empty instance. State arrives *afterwards* — through `init(...)`, through a scenario unit, through method calls — never through constructor arguments.

```ts
export class Room {
  #id = '';
  readonly #children: Unit[] = [];

  constructor() {}                       // empty, parameterless — always

  init(id: string): this {               // state comes in through a method…
    this.#id = id;
    return this;
  }

  static from(unit: ScenarioUnit): Room { // …or from the unit (the model)
    return new Room().init(unit.id);
  }
}
```

Why this is law, not style:

- **The scenario unit is the model** (§7). An object must be constructible *empty* and then rehydrated from its unit; constructor arguments would be a second, competing way to build the object — a DRY violation between `new X(a, b)` and `X.from(unit)`.
- **Generic construction.** Factories, registries, deserializers and the traceability graph (§9) instantiate classes by name — `new (ctor)()` — without knowing their arguments. A class needing arguments cannot participate.
- **Self-healing by construction** (§10): an empty instance is always a valid starting point to rebuild from.

Rules:

- Write `constructor() {}` explicitly — even when TypeScript would synthesize it — so the guarantee is visible and a later "just add one parameter" shows up in the diff.
- **No constructor parameters, ever.** No `constructor(readonly id: string)` parameter-properties, no dependency injection through the constructor.
- Initialisation with data is a method that returns `this` (`init(...)`) or a static factory built on it (`static from(unit)`), so calls chain: `new Room().init('r1')`.
- Fields get safe empty defaults (`''`, `[]`, `undefined` with an explicit type) so the empty instance is type-valid.

## 4. `static start()` — the process constructor

This is the OOSH `script.start()` pattern carried into TypeScript. Rules:

- Exactly one class per executable holds `static start()`. Library classes have none.
- `start()` takes its environment as **parameters with defaults** (`argv = process.argv`, `entry = import.meta.url`) so a test can call it with fake values — it must be **failable** in a test, not just "runs in prod".
- `start()` **returns** whether it ran (`boolean`) or the object it built; it never swallows its outcome.
- `start()` contains no domain logic. It constructs the root object and asks it to do its job: `new Web4MDA().describe()`. Anything longer than a few lines is domain behaviour that belongs on an instance method.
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
  #id = '';
  readonly #children: Unit[] = [];

  constructor() {}

  init(id: string): this {
    this.#id = id;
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
- A class that is part of the model can turn itself into a unit and be rebuilt from one: `toUnit(): ScenarioUnit` / `static from(unit: ScenarioUnit): X` (= `new X().init(...)`, §3). Those two live **on the class**, not in a serializer.
- **Ingress exemption**: a native binary (multipart upload) may enter as bytes **only at the edge**, and is converted into a scenario unit immediately by its `MimeType` class. The binary never propagates inward.

## 8. MimeType-class-first

A mime type is a class. It owns `isBinary`, `parser`, `load`, `saveAsScenarioUnit`. All content dispatch goes through the `MimeType` object; the natural content classes are `WebItem`, `Image`, `Email`, `Contact`, `CalendarEntry`. If a call site branches on a content-type string, the branch is in the wrong place.

## 9. Every class has traceability + check-before-create

- A class without a traceability unit does not exist for the graph.
- **Before minting a class, check it is not already there.** A duplicate class is a traceability defect, not a naming quirk.

## 10. Self-healing emerges by construction

If you find yourself writing a recovery protocol, retry-handshake, or "resync" step, the model is wrong: the object that owns the state should own its recovery as an ordinary method. Tron: *"reevaluate it oop, then it cannot not self heal."*

## 11. Review checklist (apply to every diff)

1. Is every file named after the one class it holds? (§1)
2. Is there any statement at module level other than imports, the class, and `X.start()`? (§2)
3. Does every class have an explicit `constructor() {}` with **no parameters**? (§3)
4. Does `start()` take its environment as parameters and return its outcome? (§4)
5. Does any function take *the thing* as its first argument instead of being a method on it? (§5)
6. Is the same behaviour implemented twice? Collapse + delete. (§5)
7. Is a content-type compared as a string anywhere? (§5, §8)
8. Is there an interface/type standing in for a class, with the behaviour living elsewhere? (§6)
9. Does anything cross a boundary that is not a scenario unit (past the ingress edge)? (§7)
10. Does the new class already exist under another name? (§9)
11. Is there a bolted-on recovery/handshake? (§10)

A "yes" on any line is a defect to fix before the diff is green — tests passing does not override this list.

## 12. Gating this spec

A tester gates the **hazard**, not the actors: count implementations of a behaviour *outside* its owning class and assert **0** (the owning method excepted positionally, never by a self-describing phrase); assert no content-type-as-string; assert no non-unit payload past the ingress edge; assert **every exported class has a parameterless constructor** (`new X()` succeeds for each class the graph knows). Each gate must be **failable** — seed a real violation and watch it go red before trusting the green.
