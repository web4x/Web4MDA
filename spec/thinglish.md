# Thinglish — JavaScript extended by convention

*Spec 4 — Tron, 2026-09-15: "JavaScript does not support interfaces. That's why we create a 'new' JavaScript dialect named Thinglish. It's pure JavaScript in execution but we extend the language by convention."*

Thinglish is **not** a transpiled language. A Thinglish file is a plain ES module, runs unchanged in Node and in a browser, and passes every ES2020 gate. What Thinglish adds is a set of **conventions** — classes and members with an agreed meaning — that give JavaScript what its grammar lacks. The MDA renders M1 classes into Thinglish through `M2ThinglishClass` (`src/MOF/M2/M2ThinglishClass.ts`) into `gen/thinglish/<Name>.js`.

## 1. Interfaces

| Concept | TypeScript (`gen/ts/`) | ES2020 (`gen/js/`) | **Thinglish** (`gen/thinglish/`) |
|---|---|---|---|
| the interface itself | `export interface Displayable { get displayName(): string; … }` | *no artifact* — the file does not exist | `Displayable.interface.js`: `export class Displayable extends Interface { … }` |
| implementing it | `class UcpComponent implements Displayable` | dropped | `UcpComponent.class.js`: `static get implements() { return [Displayable]; }` |
| importing it | `import type { Displayable } from './Displayable.js';` | dropped | `import { Displayable } from './Displayable.interface.js';` — a **value** import, the interface IS a class |

**Convention 1 — the marker.** `Interface` (`src/Interface.ts`) is an empty class: `export class Interface { constructor() {} }`. It does nothing; it marks. It is a catalogued M1 class like any other, so it exists in every language and every generated `Interface.js` is the same marker.

**Convention 2 — an interface is a class that `extends Interface`.** Its members are declared as real members whose bodies **throw** (`throw new Error('Displayable.displayName: interface member')`): an interface is a shape, never an object — if one is ever instantiated and used, it says so loudly instead of returning `undefined`. Interface inheritance is ordinary `extends` between interface classes; the root of every interface chain is `Interface`.

**Convention 3 — `implements` is a static getter.** A class declares what it implements with

```js
static get implements() {
  return [Displayable];
}
```

returning an array of Interface classes (values, hence the import). It is inherited like any static member: `Web4MDA.implements` is `[Displayable]` because `Web4MDA extends UcpComponent`. A class that implements nothing has no getter. This is the one place the convention is *introspectable at runtime* — `Object.getPrototypeOf(X) === Interface` tells you X is an interface; `Y.implements.includes(X)` tells you Y claims it.

## 2. What Thinglish does NOT change

Everything else is ES2020 as rendered by `M2ES2020Class`, which `M2ThinglishClass` extends: no types, no `private`/`protected`/`abstract`/`override`/`readonly`, bodies verbatim. The language's `directory` is `thinglish`, so it lives beside `gen/js/` without colliding.

**Convention 4 — one type per file, named by its kind (Tron).** A class is `<Name>.class.js`, an interface is `<Name>.interface.js`; never two types in one file. Imports follow: `import { Model } from './Model.class.js'`, `import { Displayable } from './Displayable.interface.js'`. The renderer knows which is which from the TypeScript source: under `verbatimModuleSyntax` an interface can only be imported `import type`, so a type-only import maps to `.interface.js` and a value import to `.class.js` (`M2ThinglishClass.importLines`, `extensionOf`).

## 3. Gates (`test/MOF/M2/M2ThinglishClass.test.ts`, all executed against generated files)

1. `M2ThinglishClass` has the §3 shape, creates itself through `M3Class`, `language` = `Thinglish`, `directory` = `thinglish`, `extensionOf` = `class.js` / `interface.js` by kind.
2. Thinglish renders **every** catalogued class, interfaces included, where ES2020 renders one class fewer.
3. `Displayable.interface.js` imports `Interface` from `./Interface.class.js`, `extends Interface`, its members throw with the agreed message; loaded as a module, `Object.getPrototypeOf(Displayable) === Interface`, an instance `instanceof Interface`, and `Interface.prototype` owns only `constructor`.
4. `UcpComponent.class.js` carries the value imports (`./Displayable.interface.js`, `./ItemModel.class.js`, none ending in bare `.js`) and the exact `static get implements()` block; loaded, `UcpComponent.implements` deep-equals `[Displayable]`, every element's prototype is `Interface`, and `Web4MDA.implements` inherits it.
5. `Model.class.js` has no `implements`; `Web4MDA` loaded from Thinglish behaves exactly as from ES2020 (`describe()`, `name`, `displayName`).
6. Failable: a seeded second interface appears in the rendered `implements` array.

## 4. Lineage

Thinglish is the Web4x / ONCE ("Thing" + English) convention layer: things are classes, and what a language will not say, a convention says. The MDA makes the convention *generated*, never hand-written.
