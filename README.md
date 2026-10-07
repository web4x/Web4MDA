# Web4MDA

Web4 Model-Driven Architecture — TypeScript / Node.js.

The model is the source of truth: classes are described by their own `ClassModel`, and the code you read under each component's `latest/src/` is reproduced from those models into every target, each in its component beside the TypeScript. A class is not a file that happens to exist — it is a model that renders.

## Specification

Every binding rule lives in [`spec/`](spec/index.md) — **the index lists all of them**, and it is the entry point rather than this file: a list duplicated here would rot the moment a spec is added. Gated by `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/Spec.test.ts` — every spec must be referenced by the index, this file must point at the index, and every npm script named here must exist in `package.json`.

Start with [How to create radical OOP code](spec/radical-oop.md); the rest of the index covers the MOF meta-levels, the Thinglish conventions, UCP, the model JSON, the OOSH target, the bootstrap and ONCE.

## What is built, and what is only specified

Honest separation, because a reader cannot tell from prose alone. Every row cites its evidence in backticks — the class (`<Owner>/latest/src/**/Name.ts`), the generated path, the gate test, or the spec and the artifact that does not exist yet — so the table itself is checked against the tree, never trusted from memory.

| | State |
|---|---|
| Catalogued classes generated into TypeScript, ES2020, both Thinglish dialects, PlantUML (+ rendered SVG), Mermaid | **built and gated** — `M1Catalog`, `M2TypescriptClass`, `M2ES2020Class`, `M2ThinglishClass`, `M2ThinglishTypescriptClass`, `M2PlantUmlClass`, `M2MermaidClass`, `PlantUmlServer` → `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA` (every target in its component, the layout below); gates `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/test/M1Catalog.test.ts`, `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2TypescriptClass/latest/test/M2TypescriptClass.test.ts`, `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2ES2020Class/latest/test/M2ES2020Class.test.ts`, `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2ThinglishClass/latest/test/M2ThinglishClass.test.ts`, `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2PlantUmlClass/latest/test/M2PlantUmlClass.test.ts`, `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2MermaidClass/latest/test/M2MermaidClass.test.ts`, `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/PlantUmlServer/latest/test/PlantUmlServer.test.ts` |
| Pure Thinglish serialization — the model in the grammar of record, one `.class.thing` / `.interface.thing` per class in every component's `<Component>/latest/src/thinglish/` | **built and gated by its own unit tests — NOT ruled DONE** — `M2ThingClass` → `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA` (every target in its component); unit test `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2ThingClass/latest/test/M2ThingClass.test.ts`; spec `spec/thinglish.md` (grammar, held table, TH1–TH5 — the TH gates are oopTester's). |
| OOSH as a generation target | **built and gated** — `M2OoshClass` → `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA` (every target in its component, the layout below); gates `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2OoshClass/latest/test/M2OoshClass.test.ts`, `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2OoshClass/latest/test/M2OoshGate.test.ts`. The forward MODEL → *idiomatic* OOSH direction (local bindings per parameter, …) is **planned, not built** (`spec/oosh-mda.md` §5). |
| **OoshUnit** — the §4a READER: a `.env` scenario unit ↔ Model, both directions | **built and gated, NOT ruled DONE** — `OoshUnit` (`EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/OoshUnit/latest/src/ts/EAM/layer2/OoshUnit.ts`); gate `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/OoshUnit/latest/test/OoshUnit.test.ts` covers AC-R1…R6 of `spec/oosh-mda.md` §4a, each arm failable. Stamp-ready for Tron; **Tron has not ruled it DONE**. Standalone: no generation step calls it yet, and the one-store (iii) it would feed stays **HELD** **except `ScenarioIndex.put`/`get`/`has` (released 2026-10-07 by the Tron-approved references-by-IOR plan)**. |
| Class graphs and the M0 sample folder | **built and gated** — `M1Graph`, `M1Sample` → `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA` (every target in its component, the layout below); gates `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/test/M1Graph.test.ts`, `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/test/M1GraphFocus.test.ts`, `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Sample/latest/test/M1SampleObjectDiagram.test.ts` |
| **EAMD.ucp layout** — generation writes EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/…: each component in its own folder, `latest/src/<language>/EAM/<layer>/`, layer and grouping derived from the model, import specifiers derived relative from the tree | **built and gated** (increment 3 of `spec/eamd-ucp.md`) — `M1Layout`, `Namespace`, `Version` → `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA`; gates `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Layout/latest/test/M1Layout.test.ts`, `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/Version/latest/test/Version.test.ts`, `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/Namespace/latest/test/Namespace.test.ts` |
| One entry point with a stage-0 bootstrap; `package.json` generated from its own model; every component answering `type()` with its own `ClassModel` | **built and gated** (increments 1–3 of `spec/bootstrap.md`) — `Web4MDA`, `NpmPackage`, `UcpComponent`, `Mof`; gates `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/Web4MDA.test.ts`, `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/NpmPackage/latest/test/BootstrapSeed.test.ts`, `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/NpmPackage/latest/test/NpmPackage.test.ts`, `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/Type.test.ts` |
| **ONCE** — the byte-stream loader that registers and starts generated components | **specified only — not built** — `spec/once.md` (spec, acceptance criteria, measured mechanism on record). The loader class does **not** exist: `spec/once.md` rule 1 fixes it as `Once` in `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/Once/latest/src/ts/EAM/layer2/Once.ts`, and no such file exists yet. Do not infer an implementation from the spec's presence. |
| **Typed IOR — I1–I3** (typed parts + parse; no bare IOR string in code; CORBA extensions): an IOR as a graph of typed units, CORBA-shaped | **built and gated by their own unit tests, NOT ruled DONE** (spec 14 I1–I3; acceptance IOR1–IOR7 + IOR3b is oopTester's, the ruling Tron's) — `spec/ior.md`. I1: `RepositoryId`, `ObjectKey`, `TaggedProfile` (abstract), `InternetProfile`, `TaggedComponent` (abstract); `Ior` holds `typeId` / `profiles` as relationship ends, renders `toString()` from them, `parse()` builds them (a port is 1–65535, no leading zeros). I2: `ScenarioUnit` holds `ior` / `ownerIor` as `Ior`, `links` as `Link` (a remote `Ior` OR a local ln link: folder + name, the relative path derived, never stored), `copies` as `Ior`; its JSON is unchanged; `typePath` is derived from the typed parts; the scenario index holds an `InternetProfile` instead of a loose host/port. Imported by `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/Ior/latest/test/Ior.test.ts` and `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/ScenarioUnit/latest/test/ScenarioUnit.test.ts`. I3: every created IOR is typed (an instance IOR names its type before its uuid; a legacy untyped instance string parses untyped, `isTyped` false, byte-identical — never typed by invention); several `InternetProfile`s = corbaloc address list `h1:p1,h2:p2`; `SecureTransport` (tag 20) the first concrete `TaggedComponent`, an unknown tag preserved as `UnknownTaggedComponent` — both serialized in the scenario-unit JSON as `iorComponents` NEXT TO the IOR string, absent when there are none; each port defect has its own named parse-error message; `Link` has its own test folder. I3 unit tests: `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/Ior/latest/test/Ior.test.ts`, `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/Ior/SecureTransport/latest/test/SecureTransport.test.ts`, `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/Ior/UnknownTaggedComponent/latest/test/UnknownTaggedComponent.test.ts`, `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/Link/latest/test/Link.test.ts`. |

## Running it

**There are exactly two npm scripts — one to start, one to test** — by rule ([bootstrap.md](spec/bootstrap.md) rule 1, amended by Tron 2026-09-28) and gated. Both are generated from the package model, and neither has an `npm install` precondition:

```sh
npm start
npm test
```

Both resolve a Node ≥ 22 and provision the project's own npm units through the **same** stage-0 path (`scripts/bootstrap.mjs`), then hand over to `Web4MDA.start()`. `npm start` generates every target; `npm test` runs the suite and exits with the test runner's own code, writing nothing to the tree (`npm test -- <path/to/X.test.ts>` runs selected files). Everything else that used to be an npm script is a **method on the owning class** — `install()`, `generate()`, `build()`, `typecheck()`, `test()` — so the behaviour is in code that can be gated, not in `package.json`.

Generation runs four steps in order (the catalogued classes, the OOSH target, the class graphs, the sample) and writes every target INTO ITS COMPONENT, `EAMD.ucp/Components/…/<Owner>/latest/src/<language>/` beside the TypeScript (spec 12 rule 6), which **is committed**: the generated output is readable on GitHub, and a model change shows up as a diff of its own output.

The suite and the typechecker are invoked through the same Node-22 shim:

```sh
node scripts/node22.mjs 'npx vitest run'
node scripts/node22.mjs 'npx tsc -p tsconfig.json --noEmit'
```

## Toolchain

- **Node ≥ 22.12** (`.nvmrc` → 22). `scripts/node22.mjs` finds a Node ≥ 22 (e.g. `/opt/node22/bin` where the system `node` is older) and re-runs the command with it; a plain shell just works, and only a box with no Node 22 at all is told so and stopped.
- **TypeScript 7** · ESM (`"type": "module"`, `NodeNext`) · `strict`.
- **Tests**: vitest, in each component's `<Component>/latest/test/` beside its `latest/src/` (spec/component-model.md AC4b; cross-cutting gates and helpers in the Package's own `latest/test/`). Dev runner: tsx.
- **Diagrams**: a `plantuml/plantuml-server` reachable at `PLANTUML_SERVER` (default `http://localhost:8089`). Without it the `.puml` and `.mmd` outputs are still written and the `.svg` step **skips visibly** — a missing server never passes silently.
