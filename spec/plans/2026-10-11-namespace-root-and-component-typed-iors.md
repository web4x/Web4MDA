# Plan — ONE namespace rooted at `EAMD.ucp/Components/`, and IORs typed by the UcpComponent, not the model (Web4MDA, 2026-10-11)

> **Status: NEXT — ✅ APPROVED by Tron 2026-10-11** (verbatim: *"no work outside the project is the rule. so approved"*), committed unchanged but for this line. Q1–Q3 taken as RECOMMENDED (Q1 A, Q2 B — keeps Tron's `M2AbstractClass` as the IOR type, Q3 as proposed); Tron may override at any increment. **Starts when the CURRENT plan is DONE** (Tron 2026-10-11: *"do not mark the current plan as paused. add yours as next plan"*). Execution: P0–P1 (oopPO: plan, specs) → P2–P4 (oopExpert, oopBashExpert measures) → P5 (oopPO re-rules S4b) → P6 (oopTester) → Tron rules DONE.
> **Follows** the CURRENT plan [2026-10-10 sub-scenarios by IOR](2026-10-10-subscenarios-by-ior.md), ~~which runs to its end unchanged~~ **(2026-10-12: its S4c is DROPPED and its S5 merges with P6 into one end audit — see the ruling below)**. Its S4b carrier and S4c are built on the ruling this plan reverses; P5 below reworks what they built (see "Effect on the CURRENT plan").


> **★ RULING 2026-10-12 (Tron, verbatim):** *"yes drop it. it was miscommunication"* — **S4c is DROPPED**, superseded by the next plan's P2 (the Components-rooted namespace carries the domain; S4c's package `domain` attribute and interim-root deletion would only be built to be removed in P5). Closure class: SUBSUME. **And (Tron, 2026-10-12): verification moves AFTER the progressive tasks of BOTH plans** — Phase 1 build: fix round 2 → P1 specs (parallel, no CPU) → P2 → P3 → P4 → P5; Phase 2 verify ONCE: one combined audit = S5 + P6 (incl. the round-2 re-gate) → F5 chain regression → oopPO re-run → Tron rules DONE on both plans. Non-negotiable throughout: every push is whole-suite green on a fresh clone by its author (main never red).

## Context

Tron, 2026-10-11, reviewing "EAMD.ucp/Scenario/type/com/ceruleanCircle/Web4MDA/ClassModel/latest/Folder.64e8e121-9b4b-4f2a-871a-07c3bdeecd9d.scenario.json" (the link AS IT WAS then — quoted, a record, not a live citation; **P4 relocated it to** `EAMD.ucp/Scenario/type/com/ceruleanCircle/Web4MDA/MOF/M2/M2AbstractClass/latest/Folder.64e8e121-9b4b-4f2a-871a-07c3bdeecd9d.scenario.json`), whose IOR is `ior:instance://localhost:8080/Web4MDA.ClassModel.latest/64e8e121-…`:

> *"I was once asked by the oopPO how i want the iors to be relative to. i answered wrongly."* · *"it always needs to be relative to EAMD.ucp/Components/. that the root for all namespaces."*
> *"it shall not reference the model, but the UcpComponent class incorporating that model. so instead of ClassModel, M2AbstractClass and instead of RelationshipModel it then would be…"*

**Two defects, one IOR.** The type part `<ns>.<Name>` of every stored IOR is wrong twice:
1. **`<ns>` is package-relative** (`Web4MDA`), not Components-relative (`com.ceruleanCircle.Web4MDA`). Origin: the I4c CORRECTION of 2026-10-05 read Tron's *"obviously its relative!!!! no system dependencies"* as "relative to the PACKAGE" and made it a rule. *"No system dependencies"* still holds with the Components root: `EAMD.ucp/Components/` is itself relative to the repository (bootstrap rule 8), never a host path.
2. **`<Name>` is the MODEL** (`ClassModel`), not the UcpComponent incorporating it. A model lives in `Web4MDA/latest/src/ts/EAM/layer3/` — it is not a component folder. With both fixes the type part names a folder that EXISTS: `com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractClass.latest` = `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2AbstractClass/latest/`.

Target, the same unit:
```
ior:instance://localhost:8080/com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractClass.latest/64e8e121-9b4b-4f2a-871a-07c3bdeecd9d
```

### Where the wrong ruling lives (measured 2026-10-11)
| # | Place | What it says today |
|---|---|---|
| 1 | `spec/plans/2026-10-05-ucpcomponent-move-ior-package.md` ★ CORRECTION — I4c + row I4c | `ClassModel.namespace` RELATIVE to the package; gates "no system prefix", "every namespace rooted at `Web4MDA`" |
| 2 | `spec/eamd-ucp.md` rule 2, "TWO namespaces, never merged" | model namespace (`Web4MDA…`) ≠ folder namespace (`com.ceruleanCircle.Web4MDA.latest`); the model never stores the prefix |
| 3 | `spec/thinglish.md` rule 13 | "The system/deployment prefix (`com.ceruleanCircle`) is NEVER in the model" |
| 4 | `spec/mof.md` `packagedIn` row + deterministic-identity bullet | location = the ClassModel's *relative* namespace |
| 5 | `spec/ior.md` rule 8 | `<ns>.<Name>` = `ClassModel.namespace` + `ClassModel.name` — of the MODEL's class |
| 6 | `spec/ior.md` rule 9 | registry key `<namespace>.<Name>`; a Model class is rehydrated as itself (ruling D) |
| 7 | `spec/model-json.md` "Storage form: BY REFERENCE" (B) | references stored in the rule-8 form |
| 8 | `spec/scenario.md` §1 `type/` path | `type/<ns folders>/<Type>/…` → today `type/Web4MDA/ClassModel/…` |
| 9 | `spec/plans/2026-10-10-subscenarios-by-ior.md` rulings 3 + 4, row S4 | part IOR = `<ns>.<PartModel>.<version>`; `<PartType>` = the model class; S4b P1 special case, interim root find, S4c `domain` on the package model |
| 10 | code: `M1Layout.ts:73` | `Namespace.declare('com.ceruleanCircle', components)` — the prefix re-added as a literal |

**The spec already contradicts itself:** `spec/ior.md` canonical examples and `spec/scenario.md` §2 use the full form (`com.ceruleanCircle.Web4MDA.…`) — the form this plan makes true.

### Which UcpComponent incorporates which stored model (measured 2026-10-11)
Stored unit types today (`EAMD.ucp/Scenario/type/Web4MDA/`): 7 models, 1865 links.

| Stored model | Units | Incorporating UcpComponent at M2 | Status |
|---|---|---|---|
| `ClassModel` | 106 | **`M2AbstractClass`** (Tron) | exists — but see Q2 |
| `RelationshipModel` | 151 | **`M2AbstractRelationship`** (`extends UcpComponent<RelationshipModel>`) | exists, the root of `M2AbstractCollection` → `M2AbstractDependency` |
| `AttributeModel` | 133 | **`M2AbstractAttribute`** (`extends UcpComponent<AttributeModel>`) | exists |
| `MethodModel` | 594 | — (only `M3Method extends M3Element<MethodModel>`) | **missing — Q1** |
| `ParameterModel` | 462 | — | **missing — Q1** |
| `ImportModel` | 411 | — | **missing — Q1** |
| `TypeAliasModel` | 8 | — | **missing — Q1** |

## Rulings (oopPO proposal; Tron may override at approval)

1. **ONE namespace, rooted at `EAMD.ucp/Components/`.** `ClassModel.namespace` holds the full dotted path below `Components` (`com.ceruleanCircle.Web4MDA`, `com.ceruleanCircle.Web4MDA.MOF.M3`, `com.ceruleanCircle.Web4MDA.Ior`). Model namespace, folder namespace (minus the Version segment) and IOR namespace are the SAME fact. "TWO namespaces, never merged" is struck. Never empty, never an absolute path, never a host.
2. **The deployment prefix is data, not a literal.** It lives in the namespaces themselves; `M1Layout` declares every segment from the namespace under `Components`, and the `'com.ceruleanCircle'` literal dies. There is no separate `domain` attribute (the `domain` attribute S4c adds is removed again in P5).
3. **An IOR's type is the UcpComponent incorporating the model** — `ior:instance://<host>:<port>/<component namespace>.<Component>.<version>/<uuid>`. A stored `ClassModel` unit is typed `…MOF.M2.M2AbstractClass.latest`; `RelationshipModel` → `…MOF.M2.M2AbstractRelationship.latest`; `AttributeModel` → `…MOF.M2.M2AbstractAttribute.latest`. The uuid stays the MODEL's uuid (identity unchanged; the Index file names do not change).
4. **The model → component map is ONE authored fact per model, DERIVED nowhere else, never a name convention.** A model has ONE incorporating component for typing (oopExpert designs the form — e.g. a required authored reference end on the model's Definition naming its component, or the component's generic binding marked as the typing one; NOT `'M2Abstract' + name`, NOT a hand list in code). Gate: every stored model type maps to exactly one catalogued component that binds `UcpComponent<ThatModel>` (directly or by inheritance); 0 or >1 → RED by model name.
5. **`Ior.resolve()` rehydrates the COMPONENT**: `new M2AbstractClass().init(model)` — chosen ONLY by the IOR, as today (rule 9). `ScenarioIndex.get(uuid)` callers that want the model read `.model`; the stored-and-resolved model stays JSON-equal to the catalog (`M1Catalog.test.ts:549` keeps its strength). Ruling D (a model rehydrated as itself) is struck for stored part units.
6. **No legacy reading.** The store is regenerated, never migrated in place; an old `Web4MDA.ClassModel.latest` IOR met anywhere after P4 → `resolve` refuses BY NAME (it names an unknown `<ns>.<Name>`), never guesses the new type.
7. **`move()` stays a one-value change** — now `com.ceruleanCircle.Web4MDA` → `com.ceruleanCircle.Web4MDA.Ior`; chained moves still compose.

## Effect on the CURRENT plan (2026-10-10 sub-scenarios)
- **S4a** (done): unchanged in shape; its links move with the `type/` path change in P4.
- **S4b** (built as planned): after this plan the carrier becomes trivial — a part's owner component is the owner class's component, whose namespace + name IS its folder below `Components/`. P5 removes the **P1 special case** (owner is the package), the **INTERIM root find** (if S4c has not already deleted it) and re-rules `ClassModel.component` as a second key.
- ~~**S4c** (built as planned): P5 removes~~ **S4c DROPPED 2026-10-12 (Tron) — never built, nothing for P5 to remove; the struck text is kept as record:** P5 removes the package `domain` attribute and the index's `package` reference end — they exist only to re-add a prefix that is now in the namespace; the no-`com.ceruleanCircle`-literal gate STAYS (P2 makes it true by the namespace).
- **S4 (b) `<PartType>` folder** = the incorporating component's name (`M2AbstractRelationship/…`), not the model's.
- **S5** runs as planned; P6 re-runs its audit on the new base.

## Increments (each: spec first, failable gate RED-first, real clone, whole suite 0 RED, one commit, push; seeds RED by NAMED guard; counts after names)
| # | What | Owner |
|---|---|---|
| **P0** | This plan + index row (NEXT, after the CURRENT plan) | oopPO |
| **P1** | **Specs** — every row of "Where the wrong ruling lives" struck-and-corrected with the date and Tron's words (dated record kept, never deleted): eamd-ucp rule 2, thinglish rule 13, mof.md, ior.md rules 8 + 9 + canonical examples (add a component-typed instance example), model-json (B), scenario.md §1/§2 (`type/com/ceruleanCircle/Web4MDA/MOF/M2/M2AbstractClass/latest/<name>.<uuid>.scenario.json`), the 2026-10-05 plan's I4c text, the 2026-10-10 plan's rulings 3/4 + S4. Measured sweep first (grep `relative to the package`, `deployment prefix`, `Web4MDA\.[A-Z]\w*Model\.`, `ClassModel.namespace`, `PartModel`), reported CHECKED / CHANGED / TOTAL. Doc gates + whole suite before push | oopPO |
| **P2** | **Namespace migration** — one-time script (never a committed producer) rewrites the 106 Definitions' `namespace` to the Components-rooted form; generated `static get namespace()` follows; `Mof.register` / `attach` / `loadedClass` keys follow; `M1Layout` declares from the namespace, literal deleted. Gates: no namespace without the root's first segment set derived from `EAMD.ucp/Components/` (seed `Web4MDA.MOF.M3` → RED by class name); folder == layout(namespace) over all 106; no `com.ceruleanCircle` literal in `src` (seed → RED by file); `move()` diff = one value; chained moves + ONE generate == pairs; 2nd generate 0 changed. **CORRECTED 2026-10-12 (P2a, oopBashExpert; oopPO Q2 ruling L2):** the design plan's row 11 (*"RepositoryId, Ior, ScenarioIndex, ScenarioUnit, Mof consume namespace as data — no logic change"*) is FALSE — the AC9 derived scan, RED-first, found 5 hand-typed Ior registry keys (`Mof.loadedClass('Web4MDA.Ior')`: `UcpUnit` ×4, `ScenarioIndex` ×1) the inventory missed; P2a derives them (`UcpUnit` by `Mof.loadedClassNamed('Ior')` — an import of `Ior` there is a real cycle; `ScenarioIndex` by a typed `Ior` import, no cycle) | oopExpert |
| **P3** | **Model → component map** (ruling 4) + **Q1's components** if approved: the four missing M2 components created like every MOF component (Definition + generated renderings), each `extends UcpComponent<XModel>`, with their Definitions. Gates: the map is total over every stored model type and unique (seed a second binder → RED by model name; seed a model with none → RED by model name); the map is never a string built from the model name (seed → RED) | oopExpert, oopBashExpert measures |
| **P4** | **IORs typed by the component** — `UcpUnit.ownIor` / `ClassModel.instanceIor` emit the component type; `Ior.resolve` rehydrates the component (ruling 5); store regenerated from the catalog; old `type/Web4MDA/` pruned by the store (a regeneration that leaves stale links behind is RED — the S3.3 O3 lesson). Gates: every stored IOR's `<ns>.<Name>.<version>` resolves to an EXISTING `Components/…/<Component>/<version>/` folder (seed a model-typed IOR → RED by uuid); resolve returns an instance of exactly the named component and its `.model` JSON-equals the catalog; a legacy `Web4MDA.ClassModel.latest` IOR → named refusal; `type/` ↔ Index bijection; 2nd store 0 changed bytes **+ S4 (b) `<PartType>` folders = the incorporating component — PULLED INTO P4 2026-10-13 by oopPO (measured coupling: the S4 (b) audit derives `<PartType>` from the stored IOR, so the store is self-consistent only when both move together; was P5)** | oopExpert |
| **P5** | **Rework what the 2026-10-10 plan built on the old rule:** remove the S4b P1 special case and any interim root find, S4c's package `domain` attribute and the index's `package` end; re-rule `ClassModel.component`; ~~`<PartType>` folders = component name~~ *(struck 2026-10-13, oopPO: PULLED INTO P4 — the store is self-consistent only at P4, the S4 (b) audit derives `<PartType>` from the stored IOR)*; S5's audit re-run | oopPO (ruling), oopExpert (build) |
| **P6** | End verify on one real clone: every gate above + whole suite cold, CHECKED / SKIPPED / TOTAL in `verdicts/` | oopTester |

## Open questions for Tron (answered at approval)
- **Q1 — the four models without an M2 component** (`MethodModel`, `ParameterModel`, `ImportModel`, `TypeAliasModel`). **(A, recommended)** create `M2AbstractMethod`, `M2AbstractParameter`, `M2AbstractImport`, `M2AbstractTypeAlias` as UcpComponents in `MOF/M2`, mirroring the three that exist — every stored unit then has a component folder; **(B)** type `MethodModel` by `M3Method` (exists) and the other three by new components — mixes M3 and M2 in one projection; **(C)** keep those four model-typed for now — two typing rules in one store.
- **Q2 — `M2AbstractClass` for EVERY ClassModel?** Measured: `M2AbstractClass extends M2TypescriptClass extends M2ES2020Class`, documented as "the metaclass of `Model`"; the root `UcpComponent<ClassModel>` at M2 is `M2ES2020Class`, and `M2TypescriptClass` is "the metaclass of this repository's concrete M1 classes". Typing a concrete class (e.g. `NodeJSFile`) as `M2AbstractClass` reads as "abstract". **(A, as Tron said)** `M2AbstractClass` for all, its doc comment widened to "the class concept incorporating ClassModel"; **(B)** the hierarchy inverted so `M2AbstractClass` is the root (`extends UcpComponent<ClassModel>`, `M2ES2020Class extends M2AbstractClass`), matching `M2AbstractRelationship` / `M2AbstractAttribute` which ARE roots — recommended if the name is to mean "abstract base", not "abstract class"; **(C)** type by the class's actual M2 metaclass (`isAbstract` → `M2AbstractClass`, else `M2TypescriptClass`).
- **Q3 — non-MOF models** (`IorModel`, `FileModel`, `ScenarioUnitModel`, …): not stored as units today. Proposed rule for when they are: the same — typed by their incorporating component (`Ior`, `DefaultFile`, `ScenarioUnit`).

## Verification (plan end)
- No stored IOR names a `…Model` type; every stored IOR's type part is an existing component folder below `EAMD.ucp/Components/` (derived over all ~1865 units).
- `Scenario/type/` starts at `com/` — no `type/Web4MDA/` left.
- No `com.ceruleanCircle` literal in `src`; no "relative to the package" rule live in `spec/`.
- `get(uuid).model` JSON-equals the catalog for every class; `npm start` twice = 0 changed bytes.
- Tron reviews the same file again — `type/com/ceruleanCircle/Web4MDA/MOF/M2/M2AbstractClass/latest/Folder.64e8e121-….scenario.json` — and rules DONE.
