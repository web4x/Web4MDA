# Web4MDA — Specification Index

> **`gen/` RETIRED 2026-09-30 at `8bbf43c` (spec 12 inc 6, Tron ruling (a), oopPO):** every generated target now lives in its component at <Owner>/latest/src/<language> (ts, js, thinglish.ts, thinglish.js, puml, svg, mmd, oosh, sample); `gen/EAMD.ucp` is deleted. Read every `gen/` reference below as that component-home path; references kept as history, normative lines marked in place.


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
| 8 | [Bootstrap — ONE entry point, npm units, `type()` reflection](bootstrap.md) | **Owned by oopPO.** Tron: *"no user should ever know more than npm start about a project"*. `package.json` carries exactly ONE script (`start`); `npm start` needs no prior `npm i` and no ~~`npm run build`~~; the former 11 scripts and the 4-step generate chain become **OOP methods** on the owning class, every step awaited. `package.json` comes **under unit management** — its model is truth, the file is GENERATED behind a minimal committed seed, dependencies are units. Only `Web4MDA` self-starts; every other component declares `static start()`, invoked after its class code loads, performing **all type initialisation**. **Every class holds a reference to its own `ClassModel`, reached through the `type()` getter on `UcpComponent`** — closing the measured gap where `Mof` knew only {implements, typeArguments, modelClass} and the catalog's models were never attached to any class. All paths root-relative via `.git`. Amends `mof.md` §6/§6a, `radical-oop.md` §4, `model-json.md` R5, `thinglish.md` conv. 8. AC1–AC9, AC15. |
| 9 | [ONCE — the loader, and the OS Web4MDA starts](once.md) | **Owned by oopPO.** Tron: *"a loader named ONCE, which is itself a UcpComponent and will be the OS that Web4MDA starts to load the components that are genereated under gen through a bytestream and register them with the js runtime"*. A NEW ONCE inside Web4MDA (ruled), ESM- and **bytestream**-native: reads a generated component **as bytes** (a path-import is not an implementation of the rule), registers every class it obtains with the JS runtime, and calls each `static start()` **exactly once**. A byte-loaded class is indistinguishable from an imported one — it answers `type()` with its own `ClassModel`. Borrows ONCE 4.3.0's vocabulary and lifecycle (`Namespace.declare`, `declarationListPerScript` → `startClass()`, `canLoad()` bidding) and **shares none of its code**; **4.3.0 is left untouched**. ACCEPTED RISK on the record: two ONCEs, a DRY tension Tron accepted for now. AC10–AC13. |
| 10 | [EAMD.ucp — the repository layout](eamd-ucp.md) | `gen/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/…`: Namespace (a Folder; idempotent `Namespace.declare`), Version (`latest` = git HEAD), every UcpComponent class its own component folder, `src|test/<lang>/EAM/layerN/` (1 ONCE · 2 classes · 3 interfaces+models · 4 Processes · 5 views); paths are derived getters, never stored; no loose file under `src/MOF/`. |
| 11 | [The self-describing MOF](mof-self.md) | Releases mof.md §B for the MOF classes: one-time reader import → the catalog is the source, `src/MOF` reproduced; no factories (`new X().init(modelJSON)` only — `static create()` and `instantiate()` removed); `instanceOf` as a model relationship; MOF browser-clean by dynamic import; `ClassModel.namespace` places MOF components at `Web4MDA/latest/MOF/<Mx>/<Component>/latest/`; generated whole-MOF and M2AbstractClass diagrams. |
| 12 | [Component-owned models and file units](component-model.md) | `DefaultFile` contract → `NodeJSFile`/`NodeJSFolder` (the only `node:fs` users) → `BrowserFile`/`FileServer` (127.0.0.1, root-jailed) — **CORRECTION PLANNED 2026-10-01 (Tron): these KEEP their classes (`extends DefaultFile`/`DefaultFolder` — UcpUnits by inheritance) but move INSIDE `DefaultFile`/`DefaultFolder` (layer 2 / layer 4) instead of separate component directories; `FileServer` keeps its class, relocated into `DefaultFolder` as an interim → [migration plan](plans/2026-10-01-file-units-integration.md)**; each component owns `model/` that generates its `src/`; `M1Catalog` aggregates; repo mirrors the EAMD layout. |
| 13 | [Scenario units — the ONE store, IORs, ScenarioUnit](scenario.md) | `EAMD.ucp/` restored as a real folder (Components + Scenario); `Scenario/Index/<c1..c5>/<uuid>.scenario.json` = the ONE place of every unit; `Scenario/type/` = namespace reflection of speakable `ln` links; scenario.json = `{ior, model(+links, copies), ownerIor}`; relationships → IORs (`ior:component://host:port/ns.Name.version`, `ior:instance://host:port/uuid`; collection → IOR array); `ScenarioUnit`, `ScenarioIndex` (DefaultFolder), `Ior`; this iteration = attributes + derived paths + STUBS. Thinglish PIM grammar in [thinglish.md](thinglish.md). |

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

## Plans

The approved Claude Code plans that drove spec changes, kept **in git** under [`spec/plans/`](plans/) so every link resolves on any clone. Each was approved by Tron in plan mode; their original home, `/root/.claude/plans/toasty-knitting-token.md`, is a single file that each later plan **overwrote**, so the earlier ones were recovered verbatim from the session transcript (provenance in each file's header). A plan is history; the spec is the authority.

| Date | Plan | Changed |
|---|---|---|
| 2026-09-24 | [Spec 8 + 9 — one entry point, npm units, ONCE](plans/2026-09-24-spec08-09-bootstrap-once.md) | bootstrap.md, once.md |
| 2026-09-29 | [EAMD.ucp repository layout](plans/2026-09-29-spec10-eamd-ucp.md) | eamd-ucp.md (new), bootstrap.md, once.md, mof.md |
| 2026-09-29 | [The self-describing MOF](plans/2026-09-29-spec11-mof-self.md) | mof-self.md (new), mof.md |
| 2026-09-30 | [Tree = TreeNode, File ≠ Unit, UcpUnit extends File](plans/2026-09-30-tree-treenode-unit.md) | ucp.md, thinglish.md, eamd-ucp.md |
| 2026-09-30 | [Component-owned models and file units](plans/2026-09-30-component-model-files.md) | component-model.md (new), ucp.md |
| 2026-10-01 | [File/Folder platform classes become UNITS of DefaultFile/DefaultFolder](plans/2026-10-01-file-units-integration.md) — **✅ APPROVED by Tron (plan mode, 2026-10-01): location, not type; M1 → M2 → M3 — ✅ ALL THREE QA-GREEN (M1 666a2fb, M2 03f4010, M3 2eea1c7), awaiting Tron's DONE** | component-model.md, ucp.md, index.md |
| 2026-10-01 | [Unit / Scenario work — EAMD.ucp, ScenarioUnit + Index, IORs, Thinglish grammar](plans/2026-10-01-scenario-units.md) — **✅ APPROVED by Tron (plan mode); S0 specs → S1 EAMD.ucp → S2 Thinglish → S3 ScenarioUnit/Index stubs** | scenario.md (new), ucp.md, eamd-ucp.md, model-json.md, thinglish.md, radical-oop.md, index.md |

## Future tasks

Named by Tron, **not scheduled** — Tron ranks and releases each one; nothing here is built until he does. A task moves out of this list when its plan is approved (it then appears under **Plans**).

| # | Task | Source | State |
|---|---|---|---|
| F1 | **Dedicated, full-blown HTTPS server with Router UcpComponents** — replaces the interim `FileServer` unit of `DefaultFolder` | Tron, 2026-10-01 | not specified yet |
| F2 | **ONCE** — the byte-stream loader that registers and starts generated components ([once.md](once.md), increment 4) | Tron | specified, HELD for Tron's release |
| F3 | **Unit / scenario store** — models become scenario units in ONE store ([ucp.md](ucp.md) T5.2/3/5) | Tron | **IN PROGRESS 2026-10-01 → [scenario.md](scenario.md) (spec 13): attributes + stubs now** |
| F4 | **copy-on-init** ([component-model.md](component-model.md)) | Tron | HELD |
| F5 | **Scenario store bodies** — `ScenarioUnit` / `ScenarioIndex` / `NodeJSFile.link`/`copyTo` / `UcpComponent.scenario` stubs become working methods; one unit per file (`unitFor`) | Tron, 2026-10-01 | the following spec iteration of spec 13 |
| F6 | **Thinglish compiler bodies** — `ThinglishParser.parse` / `toPIM` / `compile` | Tron, 2026-10-01 | grammar of record now; bodies next iteration |
| F7 | **ONCE loaded-vs-load** — decide whether a scenario's referenced component is already loaded or must be loaded | Tron, 2026-10-01 | named, not scheduled |

**Open questions awaiting Tron (decide before the related build):** keep the M3 family together as one rule? · are helper classes production classes (oopPO recommends keeping the pins)? · the 09-23 stash in the shared repo (oopPO recommends: drop the stash, keep its patch). ~~Is FileServer a layer-4 Process?~~ — superseded 2026-10-01: FileServer keeps its class and moves into DefaultFolder (layer unchanged) as an interim until F1.
