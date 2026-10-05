# Plan — UcpComponent.move(): the IOR sub-components move into Ior, which becomes a Package

*oopPO, 2026-10-05. **✅ APPROVED by Tron in plan mode** (rulings given in plan mode: IOR set without Link; a component containing components IS a Package beside its own version; move() = pure JSON state change; dependency = bidirectional relationship in M3/M2; full spec review). Plan of record.*

## Context
The typed-IOR work (spec 14, plan 2026-10-01) created components that exist only because of IORs, scattered across the Web4MDA package (own folders, and the Web4MDA root for abstract classes and four models). Tron, 2026-10-05: *"move them into IOR as a package. add a UcpComponent method move, that moves a ucpComponent across the whole model. plan that"* · *"not a static method"* · *"the move method should rely on changing the model … so that a new generate moves the component"*. In plan mode he ruled:

- **Scope:** the IOR set **without `Link`** (Link is a scenario-store concept that may hold an Ior).
- **Package = a component that contains components (verbatim):** *"Ior is a UcpComponent … it becomes a Package when it contains UcpComponents next to its own version. Automatically and always. update the spec to make that part of your knowledge about the Ucp structure and eam repository structure. so you USE the existing Ior UcpComponent folder to move the subcomponents there."*
- **Persistence (verbatim):** *"move needs to update the jsons that are used to define the model inside of <Component>/latest/model/*Definition.ts … its a pure state change of the jsons. later the exact same jsons can be a <Component>/latest/model/scenario/ tree of …scenario.json ln links to the scenarioUnit index that make up the <Component>/latest/model/*Definition.ts"*.
- **Dependants (verbatim):** *"for move its important to identify the components that are dependant on the IORs subcomponents and thats the reverse direction of a Thinglish dependency. a Thinglish dependency is a Thinglish collection. it should be bidirectional navigatable and therefore it needs to be modeled as a bidirectional relationship in the MDA M3,M2 tree. all dependent dependencies have to be adjusted to the new locations."*

## Measured baseline (Web4MDA `de25aee`)
- **Placement is model-derived** (`M1Layout.ownerOf` L105-115, `parentOf` L218-221): `ClassModel.namespace` picks the folder (`MOF.M3` → `Web4MDA/MOF/M3/`); a role-less `containedBy` makes a class a unit of another component; abstract classes and unbound models fall back to the package root.
- **Held sources do NOT follow the model:** `model/*Definition.ts`, `src/ts/*.ts` (held language, never regenerated) and `test/*.test.ts` carry hand-written relative imports; `M1Catalog.load` finds Definitions by walking folders; `M1Layout.load` imports classes from the DERIVED folder. The 2026-10-01 file-units migration was therefore done by hand (27 files outside the moved folders).
- **No move/relocate method exists.** `UcpComponent` has no whole-model operation; `Mof` is a name registry.
- **IOR set to move** (8 components + models): `Ior` (stays — it is the package), `RepositoryId`(+Model), `ObjectKey`(+Model), `TaggedProfile` (abstract)+Model, `InternetProfile`(+Model), `TaggedComponent` (abstract)+Model, `SecureTransport`(+Model), `UnknownTaggedComponent`. Today: own folders for 5; root for the 2 abstract classes and 4 models.
- **Non-IOR dependants (measured):** `ScenarioUnit` (→ Ior), `Link` (→ Ior), `ScenarioIndex`/`ScenarioIndexModel` (→ InternetProfile); generator tests use TaggedProfile/TaggedComponent/SecureTransport as fixtures (`M2AbstractClass.test.ts`, `M2ThingClass.test.ts`).
- **IOR type ids derive from the namespace** (`spec/ior.md` L24/33): moving changes the `RepositoryId` of moved types.

## Design
1. **A component that contains components IS a Package — derived, automatic** (Tron). Folder: `Web4MDA/Ior/latest/` = Ior's own version; sub-components beside it: `Web4MDA/Ior/<Sub>/latest/{model,src,test}`. The placement fact of a sub-component is a model relationship to its containing component (oopExpert designs the exact form; distinct from the role-less `containedBy` that makes a UNIT). Abstract classes and models of the IOR set land inside the Ior package, never the Web4MDA root.
2. **A Thinglish `dependency` becomes a BIDIRECTIONAL relationship in M3/M2** (Tron): the dependency end (a collection: what I depend on) and its opposite end (my dependants) are ONE relationship navigable both ways — the dependant end is derived from the dependency facts, never stored twice (one fact, two navigations).
3. **`move(target)` — an INSTANCE method on `UcpComponent`** (never static): a **pure state change of the model JSONs** — it sets the moved component's placement fact in the JSON inside its `model/*Definition.ts`, navigates its **dependants** through the bidirectional relationship and adjusts every dependency that names its location, persisting each as the JSON literal of the owning Definition. It touches no other file.
4. **Generate realises the move** (Tron: "a new generate moves the component"): for every component whose derived folder differs from where its held sources sit, generate relocates `model/`, `src/ts`, `test/` to the derived folder, re-derives their import specifiers from the model (`ImportModel` + `M1Layout.specifier`) — import lines only, bodies untouched — re-derives the import lines of every dependant's held files, regenerates the 6 derived languages and removes the emptied old folder. A run with no move changes nothing.
5. **Future (recorded, not built):** the same JSONs become `<Component>/latest/model/scenario/` — `scenario.json` links into the scenario-unit index (the ONE store).

## Increments (each: build → failable gate → oopPO verifies on an isolated clone → push → Tron DONE)
| # | What | Owner |
|---|---|---|
| I0 | This plan of record in `spec/plans/` + index row | oopPO |
| I1 | Specs: `ucp.md` (P — a component containing components is a Package, automatically, beside its own version; Tron verbatim), `eamd-ucp.md` (rule 6 / layout: sub-components beside `latest`), `thinglish.md` (`dependency` = a collection, bidirectional), `mof.md` (bidirectional dependency relationship in M3/M2), `component-model.md` (`move()` = JSON state change; generate realises it; future scenario tree) | oopPO |
| I1b | **FULL SPEC REVIEW — every `spec/*.md` + `README.md` read against the new understanding** (not only the predicted files): component-contains-components = Package (derived, beside its own version); `dependency` bidirectional; `move()` = JSON state change realised by generate; the IOR sub-components' NEW paths (`Web4MDA/Ior/<Sub>/latest/…`) everywhere their old paths are cited (spec/ior.md, scenario.md, index, plans' live text); any statement that a Package is only the Web4MDA root or that dependencies are one-way. Measured sweep list first (grep for every moved class name + 'Package' + 'dependency'), each hit read and classified (live → corrected; dated record → struck-and-corrected), reported as CHECKED / CHANGED / TOTAL. Lands WITH the code (path citations resolve only after the move — ARM5); doc gates + whole suite before push. A review-only finding that needs Tron's word is listed, never silently decided | oopPO |
| I2 | M3/M2: model `dependency` as a bidirectional relationship (dependant end derived); renderers unchanged in output | oopExpert |
| I3 | Layout + generate: component-in-component placement (Package derived); generate relocates held sources and re-derives import lines of moved + dependant held files | oopExpert |
| I4 | `UcpComponent.move(target)` instance method: JSON state change of the component + dependants, persisted into the Definitions' JSON | oopExpert |
| I5 | Apply: move the 8 IOR sub-components (+ models) into `Ior` via `move()` + one generate; spec/ior.md + IOR type-id consequence recorded | oopExpert, ruled by oopPO |
| I6 | Gates (per increment) | oopTester |

## Verification (gates, all failable)
- **No-move generate = zero diff** (seed a stray held-file move → RED).
- **Dependants complete:** after `move()`, every dependant's dependency resolves to the new location; the dependant set equals the reverse of the dependency collection (derived; seed a missing dependant → RED).
- **Round-trip:** `move(X → Ior)` then `move(X → back)` + generate = byte-identical to the start.
- **move() touches only JSON state:** the diff of a `move()` call alone is confined to the JSON literals of Definitions (seed a code edit → RED).
- **IOR package layout derived:** all 8 sub-components + their models under `Web4MDA/Ior/<Sub>/latest/` (abstract/models inside the Ior package, none in the Web4MDA root); `Ior/latest/` unchanged as Ior's own version; `Link` unmoved.
- **Behaviour unchanged:** whole suite serial on a clone (only declared expectation changes: paths, layout listings, IOR type ids of moved types); `npm start` zero diff on a fresh clone after the move commit.
- Tron reviews and rules DONE.
