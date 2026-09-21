# Web4MDA — Specification Index

Web4MDA is **Web4 Model-Driven Architecture**: the model is a class graph, every class owns its data *and* its behaviour, and the scenario unit is the model's only representation in transport. These specs are the binding rules for every line of code in this repository.

| # | Spec | What it binds |
|---|------|---------------|
| 1 | [How to create radical OOP code](radical-oop.md) | The coding law: file = class, no code outside a class, every class has an empty parameterless constructor + `private model: Model = {}` + `init(): this`, the object owns its answer, `static start()` as the process constructor, MimeType-class-first, scenario unit as the only transport, self-healing by construction. |
| 3 | [How to MDA — refactoring plan](howto-mda.md) | **PLAN (not yet executed).** Tron's intent: M2AbstractClass = language-independent PIM (uuid + name); M2TypescriptClass/M2ES2020Class = the same class in a language; every keyword/type is an object (instance of an M3 class), never a string; one JSON → an M1 class per language. Six gated increments + decisions D1–D4. |
| 4 | [Thinglish — JavaScript (and TypeScript) extended by convention](thinglish.md) | `src/` is Thinglish.ts: an interface is an abstract class `extends Interface` (survives the build), `implements` = header clause + `static get implements()` (generated from `interfaces[]`), one type per file `X.class.*` / `X.interface.*`; `M2ThinglishTypescriptClass` → `gen/thinglish.ts/`, `M2ThinglishClass` → `gen/thinglish.js/`. Interfaces: Displayable, Component, View. |
| 5 | [UCP — Unit · Component · Package](ucp.md) | `Unit` (enforces the uuid; `Model extends Unit`), `UcpUnit` (the model-backed unit base: model + uuid), `UcpComponent extends UcpUnit implements Displayable, Component, Folder` — a component IS a Folder (Design A, 2026-09-17), so it has a `parent` and holds children; `Component extends Tree` (the §3 contract + `parent`), `Container<T> extends Tree` (typed `children`; Thinglish template, convention 5) — Container is DECOUPLED from Component; `File extends Unit`, `Folder extends File implements Container<File>` (the filesystem tree); `Package extends UcpComponent implements Container<UcpComponent>` (its name is the package path); four principles reserved. The empty `{}` is `Partial<Model>` — a model with nothing yet. ~~UcpComponent as `Container<Unit>` (2026-09-15)~~ superseded. |
| 2 | [MOF — the meta-levels](mof.md) | M3Class → M2AbstractClass / M2TypescriptClass / M2ES2020Class → the existing M1 classes; ClassModel as the unit of a class; `RadicalOopGate`; generator-reproduces-disk gate. |
| 6 | [OOSH-MDA — OOSH as a Web4MDA generation target](oosh-mda.md) | OOSH (pseudo-OOP Bash) as a generation target (`M2OoshClass`, to build). Nouns=objects / verbs=methods (object.verb = the no-flag principle; a variant is a more specific method); c2 = the object answers for itself (the `# <param> <?opt> # desc` doc-comment IS the method model; `object.verb.completion.<param>()` emits a parameter's candidates); `this` + the dual-channel return (`RETURN_VALUE` status + `RESULT` value via `create.result`; sourced vs started); `config`/`init` = the OOSH model layer, the `.env` file = the scenario unit (a JSON model in sh format — pure data, NO code); `source` = the OOSH composition operator (extends + import + unit-load), the only executable operation on a unit. |
| 7 | [Model JSON — `toJSON()` + typed `init()`](model-json.md) | **Owned by oopPO.** Every `Model` has `toJSON()`; `init(json)` assigns a plain JSON TypeScript-checked against all its attributes (`Json<M>` / `Init<M>` — centrally-defaulted keys plus boolean/array/record optional, strings required). The generator EMITS every model as a **prettified** `new XModel().init({ … })` literal — the catalog is 32 of them, the proto scenario units — with central `Defaults`. Component init: `UcpComponent.init` carries the boilerplate and picks the model from the MOF; `implements`/`typeArguments` are declarative; `start()` initializes the MOF model (R1–R5). These JSONs are the foundation of the one-store law; the store itself stays **held**. |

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
