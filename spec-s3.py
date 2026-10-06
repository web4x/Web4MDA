import os
root = '/var/dev/Workspaces/web4x/Web4MDA'
p = os.path.join(root, 'spec/radical-oop.md'); s = open(p).read()
old_start = s.index("## 3. Every class MUST have an empty, parameterless constructor")
old_end = s.index("## 4. `static start()` — the process constructor")
new = '''## 3. Every class MUST have an empty, parameterless constructor, a private `model: Model = {}`, and `init(): this`

**Tron, 2026-09-14:** *"every class MUST have an empty parameterless constructor"* and *"every class must have a private attribute `model` of the abstract class `Model` initialized with an empty JSON `{}`. It must have an `init` method returning `this` that initializes the model and sets the private attribute `isInitialized` to true."*

This is the shape of **every** class in Web4MDA:

```ts
import { Model } from './Model.js';
import { RoomModel } from './RoomModel.js';

export class Room {
  private model: Model = {};           // the model — empty JSON until init()
  private isInitialized = false;

  constructor() {}                     // empty, parameterless — always

  init(model: Model = new RoomModel()): this {
    this.model = model;                // state enters HERE, never through the constructor
    this.isInitialized = true;
    return this;                       // chainable: new Room().init(...)
  }

  static from(unit: ScenarioUnit): Room {   // a factory is init() over a unit
    return new Room().init(RoomModel.from(unit));
  }
}
```

The three parts:

1. **`constructor() {}`** — `new X()` must always succeed and yield a valid, empty instance. **No constructor parameters, ever**: no `constructor(readonly id: string)` parameter-properties, no constructor injection. Write it explicitly even though TypeScript would synthesize it, so a later "just add one parameter" shows up in the diff.
2. **`private model: Model = {}`** — the model is the object's data, i.e. its scenario unit (§7). Its declared type is the **abstract class `Model`** (`src/Model.ts`); its initial value is the **empty JSON `{}`**. `Model` deliberately has no required members, which is exactly what makes `{}` a legal empty `Model`. A concrete class pairs with a concrete model class, `XModel extends Model`, that carries the typed fields (`Web4MDAModel` → `name`, `version`).
3. **`init(model: Model = new XModel()): this`** — assigns the model, sets `private isInitialized = true`, returns `this`. All state enters through `init()`; every factory (`static from(unit)`) is `new X().init(...)` underneath. Behaviour that needs the model narrows it (`this.model instanceof XModel`) and answers honestly when uninitialized.

Why this is law, not style:

- **The scenario unit is the model** (§7). An object must be constructible *empty* and then rehydrated from its unit; constructor arguments would be a second, competing way to build the object — a DRY violation between `new X(a, b)` and `X.from(unit)`.
- **Generic construction.** Factories, registries, deserializers and the traceability graph (§9) instantiate classes by name — `new (ctor)().init(model)` — without knowing their arguments. A class needing constructor arguments cannot participate.
- **Self-healing by construction** (§10): an empty instance with `{}` as its model is always a valid starting point to rebuild from; `isInitialized` tells the object (and its owner) whether it has been rebuilt yet.

Rules:

- Fields other than `model`/`isInitialized` get safe empty defaults (`''`, `[]`, an explicit `undefined` type) so the empty instance is type-valid.
- `model` and `isInitialized` are **`private`** — the outside world talks to behaviour, not to the model. Expose `get initialized(): boolean` if a caller legitimately needs to know.
- `init()` is idempotent in shape: calling it again replaces the model. It never throws on an empty model.

Reference implementation: `src/Model.ts`, `src/Web4MDAModel.ts`, `src/Web4MDA.ts` (tests: `Model.test.ts`, `Web4MDA.test.ts`).

'''
s = s[:old_start] + new + s[old_end:]

def rep(old, new):
    global s
    assert old in s, old[:60]
    s = s.replace(old, new)

rep('''import { pathToFileURL } from 'node:url';

export class Web4MDA {
  readonly name = 'Web4MDA';
  readonly version = '0.1.0';

  constructor() {}

  describe(): string {
    return `${this.name} v${this.version}`;
  }
''', '''import { pathToFileURL } from 'node:url';
import { Model } from './Model.js';
import { Web4MDAModel } from './Web4MDAModel.js';

export class Web4MDA {
  private model: Model = {};
  private isInitialized = false;

  constructor() {}

  init(model: Model = new Web4MDAModel()): this {
    this.model = model;
    this.isInitialized = true;
    return this;
  }

  describe(): string {
    if (!(this.model instanceof Web4MDAModel)) return 'Web4MDA (uninitialized)';
    return `${this.model.name} v${this.model.version}`;
  }
''')
rep("    console.log(new Web4MDA().describe());\n    return true;\n  }\n}\n\nWeb4MDA.start();\n```\n\n## 3.",
    "    console.log(new Web4MDA().init().describe());\n    return true;\n  }\n}\n\nWeb4MDA.start();\n```\n\n## 3.")
rep("It constructs the root object and asks it to do its job: `new Web4MDA().describe()`.",
    "It constructs the root object, initializes it, and asks it to do its job: `new Web4MDA().init().describe()`.")
rep('''export class Room {
  #id = '';
  readonly #children: Unit[] = [];

  constructor() {}

  init(id: string): this {
    this.#id = id;
    return this;
  }

  add(unit: Unit): this {''', '''export class Room {
  private model: Model = {};
  private isInitialized = false;

  constructor() {}

  init(model: Model = new RoomModel()): this {   // RoomModel carries id + children
    this.model = model;
    this.isInitialized = true;
    return this;
  }

  add(unit: Unit): this {''')
rep("3. Does every class have an explicit `constructor() {}` with **no parameters**? (§3)",
    "3. Does every class have an explicit `constructor() {}` with **no parameters**, a `private model: Model = {}`, and an `init(): this` that sets the model and `isInitialized = true`? (§3)")
rep("assert **every exported class has a parameterless constructor** (`new X()` succeeds for each class the graph knows).",
    "assert **every exported class has a parameterless constructor** (`X.length === 0`, `new X()` succeeds), a `model` property equal to `{}` before `init()`, and an `init()` that returns the same instance and flips `initialized` to `true`.")
open(p, 'w').write(s)

p = os.path.join(root, 'spec/index.md'); s = open(p).read()
rep("every class has an empty parameterless constructor, the object owns its answer,",
    "every class has an empty parameterless constructor + `private model: Model = {}` + `init(): this`, the object owns its answer,")
open(p, 'w').write(s)
print("spec updated")
