# Plan — Sub-scenarios by IOR: every contained part is its own ScenarioUnit (Web4MDA, 2026-10-10)

> **Status: CURRENT — ✅ APPROVED by Tron in plan mode 2026-10-10** (committed at approval, identical to the plan-mode file). Execution: S0 (oopPO, specs) → S1–S4 (oopExpert) → S5 (oopTester) → Tron rules DONE.

## Context

Tron reviewed `EAMD.ucp/Scenario/Index/1/9/4/2/0/19420b3c-…scenario.json` (the Web4MDA ClassModel) and ruled (verbatim): *"the scenario should reference sub scenarios as scenarioUnits via IOR so the collections becomes an array of iors and relationships an ior…plan that change"*; on placement: *"link them only in Web4MDA/latest/model/scenarios and each other corresponding UcpComponent model/scenario folder"*.

Today every stored ClassModel embeds its parts **by value**: `imports[]`, `attributes[]`, `methods[]` (each nesting `parameters[]`), `relationships[]`, `typeAliases[]` — each a full uuid-carrying unit inside another unit. The by-reference rule (`spec/model-json.md` "Storage form: BY REFERENCE", AC12) covers only the 14 **reference ends** (`contains` ends to `UcpUnit`s); containment parts are plain attributes the rule never sees. Measured (exploration, 2026-10-10):

- **The 7 part members** (derived, not guessed): `ClassModel.imports/attributes/methods/relationships/typeAliases`, `MethodModel.parameters`, `ModelUnit.references` (empty everywhere today). Rule: an attribute of a Model class whose type names a catalogued `ModelUnit` subclass that is NOT a `UcpUnit`.
- **1733 part objects** in the 106 files (411 imports, 131 attributes, 581 methods, 451 parameters, 151 relationships, 8 typeAliases) → Index grows 106 → ~1837.
- **2 duplicate part uuids** (parameters copy-pasted between `Namespace/latest/model/NamespaceDefinition.ts:115` and `Version/latest/model/VersionDefinition.ts:82`) — as units they would overwrite each other silently.
- **`Model.toJSON` must NOT change**: the generators build class models from its shallow form (`M2ES2020Class.ts:105-107`, `M2AbstractClass.ts:22-25`); by-IOR parts there would break all generation. The switch lives in the **store path** only.
- Only `M1Catalog.storedClass` (tests) reads the store; `OoshUnit` and all generators read the in-code catalog — no production reader breaks.
- Naming inside one component's `model/scenarios`: flat, there would be 1 exact + 31 case-only collisions (e.g. import `Model` vs attribute `model` — breaks on the macOS peer's case-insensitive disk), but **all are ACROSS types — within one part type there are 0** (exact and case-folded), hence a type folder per part type; 126 names contain `/` or a space.

**Outcome:** the Index holds the class AND each part as separate scenario units; a class's file holds IOR arrays/strings instead of embedded parts; every unit (class and part) is linked in `Scenario/type/` as `<name>.<uuid>.scenario.json`, and each part also in its owning component's `latest/model/scenarios/<PartType>/`; `get(classUuid)` still returns the full typed ClassModel, JSON-equal to the catalog.

## Rulings (oopPO; Tron may override at approval)

1. **Store path only** — `ScenarioIndex.putModel` / `modelOf` own "a model is stored as units"; `Model.toJSON` (in-memory, generators) is untouched.
2. **Part members are DERIVED**, generated as a static getter on each Model class (`partEnds`, same pattern as `referenceEnds`, `M1Catalog.ts:779-797`) — never a hand list.
3. **Part IOR** = rule-8 `ior:instance://<profile>/<ns>.<PartModel>.<version>/<uuid>` via `ClassModel.instanceIor` (`ClassModelDefinition.ts:230`); **`ownerIor` = the owning unit's IOR** (scenario.md §2 key, finally filled).
4. **Links — two projections of the ONE Index, both relative `ln`:**
   - **(a) `EAMD.ucp/Scenario/type/` — EVERY unit, classes AND parts** (Tron 2026-10-10, verbatim: *"in eamd.ucp scenario type avoid conflicts by using name.uuid.scenario.json as ln name"*): `type/<ns folders>/<Type>/<version>/<name>.<uuid>.scenario.json` — unique BY CONSTRUCTION (the uuid), so the type view needs no collision refusal; one rule for the whole projection ⇒ the 106 class links of R7b are RENAMED to `<ClassName>.<uuid>.scenario.json` (scenario.md §1 amended; R7b's collision gate becomes a uniqueness-by-construction check).
   - **(b) the owning component** (Tron, earlier the same day): each PART also in `<owning component>/latest/model/scenarios/<PartType>/<partPath>.scenario.json`.
   (b) in detail: **Scenarios are unique BY TYPE** (Tron asked; measured 2026-10-10: within every class, 0 exact and 0 case-only collisions inside one part type — all 32 earlier collisions were ACROSS types, e.g. import `Model` vs attribute `model`), so a **type folder** separates them, mirroring the `type/<Type>/` view — no name suffix. `<PartType>` = the part's model class (`ImportModel`, `AttributeModel`, `MethodModel`, `ParameterModel`, `RelationshipModel`, `TypeAliasModel`); `partPath` = the name qualified by its owner chain inside the class (`start`, `start.argv`); `/` and space → `_` (deterministic, in both projections); empty name → the uuid alone. Every unit's `model.links` lists ALL its links (a class: 1; a part: 2).
5. **Rehydration is eager**: `get(classUuid)` resolves every part IOR (recursively) back into typed instances, so the stored-and-resolved class is JSON-equal to the catalog (existing gate `M1Catalog.test.ts:549` keeps its strength).

## Increments (each: spec first, real clone, whole suite 0 RED, one commit, push; SM fresh panel + rewind-before-heavy; seeds RED by NAMED guard)

| # | Increment | Owner |
|---|---|---|
| **S0** | **Specs:** `model-json.md` new storage rule **C — containment parts are their own units** (store path only; contrasted with rule A2 IOR parts that stay class-tagged JSON); `scenario.md` §1/§2 (part units, `ownerIor`, the two link projections of rule 4 — `type/…/<name>.<uuid>.scenario.json` for every unit, replacing `<unitname>.scenario.json`, and parts' `model/scenarios/<PartType>/` — Tron verbatim, both words); `component-model.md`/`eamd-ucp.md`: `latest/model/scenarios/` is a declared folder (check layout/placement gates that scan `latest/model/`); commit THIS plan as `spec/plans/2026-10-10-subscenarios-by-ior.md` + index row. Doc gate in my own clone before push. | oopPO |
| **S1** | **Unique unit uuids:** re-mint the 2 duplicated parameter uuids at their source Definition; gate DERIVED over the whole catalog tree: every unit uuid distinct (seed a duplicate → RED by both owners). | oopExpert |
| **S2** | **Part members derived:** `M1Catalog.partEnds()` by the rule above, rendered as a generated static getter; gate: derived set == the 7 members today; seed a new `*Model[]` attribute → it appears; seed a `UcpUnit`-typed one → it does not. | oopExpert |
| **S3** | **Store as units:** `putModel` recurses (parts first, each with its own IOR + `ownerIor`; owner stored with IOR arrays/strings); `get` resolves recursively to typed instances. Gates: resolved == catalog JSON for all 106; NO embedded unit object (any object with `uuid`) inside any Index file's `model` (derived scan); Index count == classes + distinct parts (derived, ~1837); every part's `ownerIor` resolves to its owner; 2nd start 0 changed bytes. Seeds: one part embedded by value → RED; one part put dropped → RED by `Owner.member`; wrong `ownerIor` → RED. The one-file-per-class assumptions in `M1Catalog.test.ts` (539, 559, 616-669, 744) are re-derived as classes vs parts, never deleted. | oopExpert |
| **S4** | **Links (both projections):** (a) `type/…/<Type>/<version>/<name>.<uuid>.scenario.json` for every unit — the 106 class links renamed, ~1731 part links added; `type/` ↔ Index bijection both ways (~1837 each); (b) each part also in `<component>/latest/model/scenarios/<PartType>/<partPath>.scenario.json`, per-component bijection, unique BY TYPE checked case-FOLDED per type folder (macOS peer; seed two same-type names differing only in case → RED by both names; the same name in two type folders stays GREEN). Every link relative + resolving; every unit's `model.links` lists exactly its links; 2nd start 0 changed. Seeds: drop a part's (a) link → RED; drop its (b) link → RED; a `type/` link without the uuid → RED. | oopExpert |
| **S5** | **Plan-end audit**, red-first: every S1–S4 seed RED by name then GREEN; whole suite twice in real clones, porcelain identical; GarbageSweep 0; CHECKED/SKIPPED/TOTAL; verdict file. | oopTester |

## Verification (end-to-end)

- `npm start` twice on a fresh real clone: Index = 106 classes + ~1731 parts, 0 changed bytes on the 2nd run.
- Open `19420b3c-….scenario.json`: `imports`/`attributes`/`methods`/`relationships` are IOR arrays; each IOR's file exists, names its `PartModel` type, its `ownerIor` = the Web4MDA class IOR; `methods[i]` file holds `parameters` as IORs.
- `ls EAMD.ucp/Scenario/type/Web4MDA/MethodModel/latest/` shows `start.<uuid>.scenario.json` once per owning class (no collision), and `…/ClassModel/latest/Web4MDA.19420b3c-….scenario.json` for the class itself.
- `ls -R EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/model/scenarios/` shows `MethodModel/start.scenario.json`, `ParameterModel/start.argv.scenario.json`, `ImportModel/Model.scenario.json`, `AttributeModel/model.scenario.json`, … all relative links resolving into the Index.
- `M1Catalog.storedClass(uuid)` for every class is JSON-equal to the catalog; generators' output byte-identical (`gen/` and `src/` unchanged — toJSON untouched).
- oopPO re-runs the whole suite on his own real clone of the final sha before bringing the plan to Tron for DONE.
