# Web4MDA — Specification Index

Web4MDA is **Web4 Model-Driven Architecture**: the model is a class graph, every class owns its data *and* its behaviour, and the scenario unit is the model's only representation in transport. These specs are the binding rules for every line of code in this repository.

| # | Spec | What it binds |
|---|------|---------------|
| 1 | [How to create radical OOP code](radical-oop.md) | The coding law: file = class, no code outside a class, every class has an empty parameterless constructor + `private model: Model = {}` + `init(): this`, the object owns its answer, `static start()` as the process constructor, MimeType-class-first, scenario unit as the only transport, self-healing by construction. |
| 3 | [How to MDA — refactoring plan](howto-mda.md) | **PLAN (not yet executed).** Tron's intent: M2AbstractClass = language-independent PIM (uuid + name); M2TypescriptClass/M2ES2020Class = the same class in a language; every keyword/type is an object (instance of an M3 class), never a string; one JSON → an M1 class per language. Six gated increments + decisions D1–D4. |
| 4 | [Thinglish — JavaScript (and TypeScript) extended by convention](thinglish.md) | `src/` is Thinglish.ts: an interface is an abstract class `extends Interface` (survives the build), `implements` = header clause + `static get implements()` (generated from `interfaces[]`), one type per file `X.class.*` / `X.interface.*`; `M2ThinglishTypescriptClass` → `gen/thinglish.ts/`, `M2ThinglishClass` → `gen/thinglish.js/`. Interfaces: Displayable, Component, View. |
| 5 | [UCP — Unit · Component · Package](ucp.md) | `Unit` (enforces the uuid; `Model extends Unit`), `UcpComponent` (a UNIT container — `Component extends Container<Unit>` — and a unit itself; implements Displayable + Component + Unit; four principles reserved), `Package` (the COMPONENT container: `Container<UcpComponent>` by redefinition; its name is the package path). `Container<T>` is a Thinglish template (convention 5). The empty `{}` is `Partial<Model>` — a model with nothing yet. |
| 2 | [MOF — the meta-levels](mof.md) | M3Class → M2AbstractClass / M2TypescriptClass / M2ES2020Class → the existing M1 classes; ClassModel as the unit of a class; `RadicalOopGate`; generator-reproduces-disk gate. |

## Reading order

1. `radical-oop.md` — before writing or reviewing any TypeScript here.
2. `mof.md` — before touching `src/MOF/` or adding an M1 class.

## Conventions for specs

- One spec per concern; a spec **names the owning class** for every behaviour it introduces.
- Specs are checked in with the code they bind and evolve with it — a spec that contradicts the code is a defect in one of them; fix it, never let both stand.
- Examples in a spec are real, compilable TypeScript in this repo's style (ESM, strict, `NodeNext`).

## Lineage

- Tron's RADICAL-OOP doctrine (Web4AI workspace, `session/base-skills/radical-oop-law.md`, 2026-09-06): *"ONLY RADICAL OOP IS ALLOWED FROM NOW ON … A ROOM IS A ROOM CLASS. A FILE IS A FILE CLASS. A UNIT IS A UNIT CLASS."*
- OOSH (Object-Oriented Shell): the script file IS the class; `script.start()` is the constructor; methods are `script.method()`; discovery is Tab-completion of the class's own self-description.
