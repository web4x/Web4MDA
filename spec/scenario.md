# Scenario units — the ONE store (Scenario/Index), IORs, ScenarioUnit

*Spec 13 — Tron, 2026-10-01. Plan of record: [plans/2026-10-01-scenario-units.md](plans/2026-10-01-scenario-units.md) (approved in plan mode). Releases the held Unit/scenario store of [ucp.md](ucp.md) T5.2/3/5. **This iteration = attribute design + derived paths + method STUBS; method bodies are the FOLLOWING spec iteration.***

## Tron's directive (verbatim, 2026-10-01)

> "by the model migration we lost the EAMD.ucp main folder and the Scneario folder next to Componetns for the start of the unit/scenario work. … for each file there will be a scenario unit created. a unit is already defined. its uniqe and lives in ONE place and keeps track of its ln links and copies. the ONE place is the Scenario/Index. That folder and Scenario should be implimeted in the same structure as the /var/dev/Workspaces/web4x/Web4RawBin/scenario/index/0/0/0/0/0/00000000-0000-4000-8000-000000000001.scenario.json directory and scenario.json, with little but important changes. Obviously we need a SceanrioUnit UcpComponent. all UcpComponents can export a scenario.json, by adding a ior and an ownerIor to the model attribute in a json. the model is the json of the UcpComponents model. in a scenario relationships become the scenario.iors like the tests in …/005dbd3e-….scenario.json the tests are a collection which is a relationship with a multiplicity higher than 1. … So in Scenarios relarionships and collections become IORs. Iors reference the UcpComponent like dependencies. e.g. ior:component://prod.wo-da.de:1234/com.ceruleanCircle.Web4MDA.MOF.M3.M3Attribute.latest … instances are then "ownerIor": "ior:instance://prod.wo-da.de:1234/276e4981-4415-4e31-af3f-c19217322725" dependencies then compile to imports. … ScenarioUnit have a collection of links where ln links or even remote IOR links of the SAME ScenarioUnit are pointing to the ONE location in the index they also have a collection of copies wehich have to be syncroniyed local or remotly these collections are part of the ScenarioUnitModel with ior,model { ...other, links: [], copies []},ownerIor. UcpComponents will have getters for their scenarios and can be initialiyed by a scenario. Once later will have to find out if the scenarios referenced component is already loaded or has to be loaded. focus currently on the attribute design and prepare the method stubs for all of these and metion in comments that they will be implemented in the following spec iteration. use the DefaultFile infrastructure to manage the ScenarioUnit index storage and retrieveel and linking and copying. EAMD.ucp/Scenario/type/. there will be a reflection of the component namespaces and under eg. com.ceruleanCircle.Web4MDA.MOF.M3.M3Attribute there will be a ln link to the ScenarioUnit.jason in the index with a speakable name."

Rulings (AskUserQuestion, 2026-10-01): **a real `EAMD.ucp/` folder** (Components moves into it); **Thinglish grammar + parser stub now** (see [thinglish.md](thinglish.md) §PIM grammar).

## 1. Layout — EAMD.ucp restored

Measured: `EAMD.ucp` only ever existed as ~~`gen/EAMD.ucp/`~~ **[the top-level `gen` tree, deleted with it in `8bbf43c`]**; `Scenario` was never on disk. `M1Layout` still models `<root>/EAMD.ucp/Components`. Target:

```
<repo>/EAMD.ucp/
  EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/…                        unchanged inside (moved from <repo>/Components)
  Scenario/
    Index/<c1>/<c2>/<c3>/<c4>/<c5>/<uuid>.scenario.json          the ONE place of every unit
    type/~~<namespace folders, mirroring Components>/<speakable>.scenario.json~~ ~~<namespace>/<component>/<version>/<unitname>.scenario.json~~ <namespace>/<Type>/<version>/<name>.<uuid>.scenario.json   → relative ln into Index, EVERY unit (AMENDED 2026-10-08 + 2026-10-10, Tron; CORRECTED 2026-10-12: `<namespace>` rooted at `EAMD.ucp/Components/`, `<Type>` = the incorporating UcpComponent — e.g. type/com/ceruleanCircle/Web4MDA/MOF/M2/M2AbstractClass/latest/<name>.<uuid>.scenario.json, never type/Web4MDA/ClassModel/…)
  Components/…/<Component>/latest/model/scenarios/<Class>/<PartType>/<partPath>.scenario.json   → relative ln into Index, every PART of that component's classes (2026-10-10, Tron; class folder RULED B 2026-10-11)
```

- **Index sharding** = Web4RawBin's rule: the first 5 hex characters of the uuid (dashes removed), one directory per character.
- **Tron, 2026-10-08 (verbatim):** "my understanding was that by now /var/dev/Workspaces/web4x/Web4MDA/EAMD.ucp/Scenario/Index would have scenarios stored in it..." and "Additionally /var/dev/Workspaces/web4x/Web4MDA/EAMD.ucp/Scenario/type should be filled with <namespace>/<component>/<version>/unitname.scenario.json ln links to the original sceanrioUnit in the intex".
- **`type/` path (AMENDED 2026-10-08):** `type/<namespace folders>/<component>/<version>/<unitname>.scenario.json` — the folders are exactly the unit's type IOR parts (`<ns>.<Name>.<version>`: dotted namespace → nested folders, as in `EAMD.ucp/Components/`), the VERSION is its own folder (e.g. `latest`), `<unitname>` = the unit's `model.name`. The file is a **relative symlink** to the unit's ONE `Index/…/<uuid>.scenario.json` (relative, so a clone or a moved repo still resolves). The type view is a PROJECTION the Index owns — rebuilt from it, never edited by hand, never a second store. Two units of the same type+version with the same name is a collision: `put` **refuses by name**, never overwrites a link.
- **Tron, 2026-10-10 (verbatim):** "the scenario should reference sub scenarios as scenarioUnits via IOR so the collections becomes an array of iors and relationships an ior…plan that change"; "link them only in Web4MDA/latest/model/scenarios and each other corresponding UcpComponent model/scenario folder"; "in eamd.ucp scenario type avoid conflicts by using name.uuid.scenario.json as ln name". Plan [2026-10-10-subscenarios-by-ior](plans/2026-10-10-subscenarios-by-ior.md).
- **Sub-scenarios (AMENDED 2026-10-10):** every contained PART of a stored model — the members derived as `partEnds` (today `ClassModel.imports/attributes/methods/relationships/typeAliases`, `MethodModel.parameters`, `ModelUnit.references`) — is its OWN scenario unit in the Index, with its own IOR (rule 8, ~~its part model class~~ **CORRECTED 2026-10-12 (P1 of [plans/2026-10-11-namespace-root-and-component-typed-iors.md](plans/2026-10-11-namespace-root-and-component-typed-iors.md); Tron 2026-10-11 (verbatim): *"it always needs to be relative to EAMD.ucp/Components/. that the root for all namespaces."* · *"it shall not reference the model, but the UcpComponent class incorporating that model."*): the UcpComponent incorporating its part model, from the ONE authored model→component map — e.g. a `RelationshipModel` part is typed `…MOF.M2.M2AbstractRelationship.latest`; the uuid stays the part model's**) and **`ownerIor` = the owning unit's IOR**. Its owner stores it as an IOR string (a `0..1` member) or an ARRAY of IOR strings (`0..n`), never by value ([model-json.md](model-json.md) rule C).
- **Link names (AMENDED 2026-10-10, supersedes the `<unitname>` rule and its collision refusal in `type/`):** **(a)** `type/<ns folders>/<Type>/<version>/<name>.<uuid>.scenario.json` for EVERY unit, classes and parts — unique by construction **(CORRECTED 2026-10-12: `<ns folders>` = the Components-rooted namespace, `<Type>` = the incorporating UcpComponent, rule 8 of [ior.md](ior.md) as corrected)**; **(b)** each PART also in its owning component's `latest/model/scenarios/<Class>/<PartType>/<partPath>.scenario.json` — `<Class>` = the class that owns the part, `<PartType>` = ~~its part model class~~ **the UcpComponent incorporating its part model (CORRECTED 2026-10-12, plan S4(b): `M2AbstractRelationship/…`, not `RelationshipModel/…`)**, `partPath` = its name qualified by its owner chain inside the class (`start`, `start.argv`), unique per `<Class>/<PartType>` folder (measured: 0 collisions), checked case-folded. **RULED B by Tron 2026-10-11 (verbatim: "B")** — the per-component `<PartType>/<partPath>` folder COLLIDED (oopExpert measured before building: 100 case-folded keys / 276 units in 10 of 48 components, e.g. `MethodModel/read` ← BrowserFile, DefaultFile, NodeJSFile); a CLASS folder makes it 0 (measured). Options were A `<PartType>/<Class>.<partPath>` vs B `<Class>/<PartType>/<partPath>`. In both, `/` and space → `_`; an empty name → the uuid alone. Every unit's `model.links` lists exactly its links (class 1, part 2).
- **`Scenario/type/`** reflects the component namespaces (same nested folders as `EAMD.ucp/Components/`); under a component's namespace folder (e.g. `…/MOF/M3/M3Attribute/`) each unit of that type has a **relative `ln` link with a speakable name** into its ONE index file.

## 2. scenario.json — the unit on disk

> **EXAMPLE values below (Tron, 2026-10-08):** `prod.wo-da.de:1234` is illustrative only. The real host:port of every stored IOR comes from `ScenarioIndexModel.profile`, a configurable model default — never this example.

```json
{ "ior": "ior:component://prod.wo-da.de:1234/com.ceruleanCircle.Web4MDA.MOF.M3.M3Attribute.latest",
  "model": { "uuid": "…", "name": "…", "…": "the component's model.toJSON()",
             "links":  ["Scenario/type/…/<speakable>.scenario.json", "ior:instance://host:port/<uuid>"],
             "copies": ["ior:instance://other.host:1234/<uuid>"] },
  "ownerIor": "ior:instance://prod.wo-da.de:1234/276e4981-4415-4e31-af3f-c19217322725" }
```

- Exactly three keys, as in Web4RawBin: **`ior`** = the component (TYPE) IOR, **`model`** = the unit's model `toJSON()` — a UcpComponent's model, or **the Model itself when the unit IS a model** (a catalogued `ClassModel`, R7; AMENDED 2026-10-08, ruling D) — plus `links` and `copies`; never a wrapper's JSON with the model nested inside ([model-json.md](model-json.md)), **`ownerIor`** = the owner's instance IOR. Identity = `model.uuid`.
- **The important changes vs Web4RawBin:** (1) IORs carry **host:port + dotted namespace + version** (`ior:component://…/<ns>.<Name>.<version>`, `ior:instance://<host>:<port>/<uuid>`) instead of `ior:class:X` / `ior:instance:<uuid>[@origin]`; (2) **`links`** and **`copies`** are first-class collections inside `model` (Web4RawBin tracks only `unitLinks`, and copies only for federation).
- **`links`** — every `ln` link (relative path) or remote IOR of the SAME unit, all pointing at its ONE index location. **`copies`** — every local or remote copy that must be kept synchronized.

## 3. IORs — relationships become IORs

| Model element | In a scenario |
|---|---|
| a relationship (multiplicity `0..1` / `1`) | ONE IOR string |
| a **collection** (a relationship with multiplicity `0..n` / `1..n`) | an IOR **array** (like Web4RawBin's `tests`) |
| ownership (`containedBy`, the owner) | `ownerIor` |
| the unit's type | `ior` (`ior:component://…`) |
| a dependency (`dependency …M3Element.prod`) | a versioned component IOR → **compiles to an import** |

`version` = `latest` (git HEAD), `prod`, or a tag ([eamd-ucp.md](eamd-ucp.md) Versions). An IOR is a **class** (`Ior`), never a bare string in code; the JSON carries its string form.

## 4. Classes (catalogued M1 classes, generated in every language)

| Class | Kind | Implemented now | Stubs (following spec iteration) |
|---|---|---|---|
| `Ior` (+ `IorModel`: ~~`scheme`, `host`, `port`, `namespace`, `name`, `version`, `uuid`~~ **→ typed parts per [ior.md](ior.md) spec 14: `RepositoryId` + `TaggedProfile` 1..n, flat strings retire in I1**) | UcpComponent | derived `toString()` | `static parse(text)` (**implemented in spec 14 I1**) |
| `ScenarioUnitModel extends ItemModel` | model | `ior`, `ownerIor`, `model` (incl. `links: string[]`, `copies: string[]`) | — |
| `ScenarioUnit extends UcpComponent<ScenarioUnitModel>` | UcpComponent | getters `ior`, `ownerIor`, `uuid`, `links`, `copies`, derived `indexPath`, `typePath` | `save`, `load`, `link`, `unlink`, `copyTo`, `sync`, `resolve` (all still stubs — **`ScenarioUnit.resolve` stays a stub: the ONE resolver is `Ior.resolve()`, [ior.md](ior.md) rule 9**) |
| `ScenarioIndex extends DefaultFolder` (model: `host`, `port`) | UcpComponent over `EAMD.ucp/Scenario/Index` | derived `pathOf(uuid)` | **`put`, `get`, `has` — BODIES RELEASED 2026-10-07 (below)**; still stubs: `remove`, `list`, `link`, `unlink`, `copy`, `sync`, `unitFor(file)` |
| `DefaultFile` contract | existing | — | `link(target)` (relative `ln -s`), `copyTo(target)`: DefaultFile + BrowserFile refuse; **NodeJSFile stubs** (stays the only `node:fs` user) |
| `UcpComponent` | existing | — | `get scenario(): ScenarioUnit`, `initFromScenario(unit): this` |

- **RELEASED 2026-10-07 — `ScenarioIndex.put` / `get` / `has`** (Tron approved the references-by-IOR plan in plan mode: *"cleanup done, reference by ior plan to be started"*; that approval lifts the store hold for these three ONLY — [plans/2026-10-06-references-by-ior.md](plans/2026-10-06-references-by-ior.md) R4):
  - `put(unit)` writes the unit's scenario JSON — its references **BY REFERENCE** as IOR strings ([model-json.md](model-json.md), "Storage form") — to `pathOf(uuid)` = `EAMD.ucp/Scenario/Index/<5 shards>/<uuid>.scenario.json`, through `DefaultFile` / `NodeJSFile` (never `node:fs` directly);
  - `get(uuid)` reads it back and rehydrates an instance of the **EXACT class** its IOR names through the namespaced class registry ([ior.md](ior.md) rule 9); absent uuid → named error, never `undefined`, never a guessed class;
  - `has(uuid)` answers whether `pathOf(uuid)` exists.
  - **Signatures (ruled 2026-10-08 by oopPO on oopExpert's R4 s1 flag):** `put(unit: UcpUnit)` and `get(uuid): Promise<UcpUnit>` — the store holds and returns THE UNIT itself in its exact class, never a `ScenarioUnit` wrapper (a `ScenarioUnit`-typed `put` was uncallable: `UcpComponent.scenario` is still a held stub). `ScenarioUnit` keeps its role for the still-held members (`link`/`copy`/`sync`).
  - Gates write scratch ONLY in a component's own `latest/test/gen` (never the live `EAMD.ucp/Scenario/Index`). The `UnitReferencesInc2` HELD gate is narrowed to the members still held — seed a `sync` body → RED.
- **Every OTHER stub throws ONE named error** (e.g. `"ScenarioIndex.put: implemented in the following spec iteration (spec/scenario.md)"`) and carries that comment — no silent half-implementation.
- **All storage, retrieval, linking and copying go through the DefaultFile/DefaultFolder units** (NodeJSFile/NodeJSFolder on Node).
- **Later (named, not now):** ONCE decides whether a scenario's referenced component is already loaded or must be loaded; one unit per file is created by `ScenarioIndex.unitFor(file)`.

## 5. Increments

**Status:** S0 ✅ specs `652dc1f` · **S1 ✅ QA-GREEN, awaiting Tron's DONE** — `0137520` (move: 684 files into `EAMD.ucp/Components`, `Scenario/Index` + `Scenario/type`, ~410 paths, 5 re-pins ratified by oopTester) + `ef61ccc` (oopTester's SC1 gate); oopTester on pushed `ef61ccc`, tree `508ac5b1`: cold default PATH 493+2/495, AC3 46/46 by name, `npm start` zero diff; **disclosed weakest literal:** SC1's `layout == disk` on-disk half cannot be driven RED by SC1's own name — every such fault fails closed EARLIER (module-not-found / M1Layout placement), so the suite goes RED, never a false green · S2 building · S3 next.

S0 specs (oopPO) → S1 restore `EAMD.ucp/` (pure move, all root-relative paths rewritten atomically) → S2 Thinglish grammar + parser stubs → S3 `Ior` + `ScenarioUnit` + `ScenarioIndex` + contract stubs. oopPO ranks + sizes on fresh panels; oopExpert builds; oopTester gates; Tron rules DONE.

## 6. Acceptance criteria (each failable: seed → RED by its named reason → revert → GREEN; on the named sha in the shared checkout, inside the repo, in an SM-coordinated window (~~isolated clone~~ — forbidden by the scratch-location law, H7 2026-10-06); cold whole suite)

- **SC1 layout:** `EAMD.ucp/Components`, `EAMD.ucp/Scenario/Index`, `EAMD.ucp/Scenario/type` exist; no bare `Components/` at the repo root ~~(S1's mechanical path rewrite had turned this into "no `EAMD.ucp/Components/`", contradicting the first clause; restored by oopPO 2026-10-01 on oopTester's finding)~~; `M1Layout`'s root == disk.
- **SC2 index path:** `pathOf(uuid)` = 5 single-hex-char directories + `<uuid>.scenario.json` (seed: 4 chars → RED).
- **SC3 scenario shape:** a ScenarioUnit's JSON has exactly `ior`, `model`, `ownerIor`; `model.links` / `model.copies` are arrays (seed: `links` outside `model` → RED).
- **SC4 IOR grammar:** `Ior.toString()` = `ior:component://<host>:<port>/<ns>.<Name>.<version>` / `ior:instance://<host>:<port>/<uuid>` (seed: missing port → RED).
- **SC5 stubs are honest:** every declared stub throws the named spec-iteration error; the stub list is DERIVED from the models (seed: a stub that returns silently → RED).
- **SC6 no fs leak:** `node:fs` still only in NodeJSFile / NodeJSFolder (AC2, derived).
- **SC7 catalogued + generated:** every new class is a catalogued M1 class generated in all languages; reproduce holds; class count = 74 + the new classes.
- **SC8 Thinglish grammar of record:** the EBNF held by `ThinglishGrammar` equals the block in [thinglish.md](thinglish.md); every keyword maps to an M3 element (seed a divergence → RED). **AMENDED 2026-10-01 (Tron's ruling, [thinglish.md](thinglish.md) keyword table):** the version values `latest` / `prod` are not mapped to an M3 element — they are **instances of the `Version` UcpComponent**; the gate derives that set from the grammar's `version` production (never a hand list) and asserts each is an instance of `Version`. `dependency` → `M3Relationship`. ~~`namespace` is **OPEN** until Tron rules (M3Relationship or M3Package).~~ **`namespace` → instances of the existing `Namespace` UcpComponent (Tron, "1 yes as recommended")**; no keyword is held any more, so the gate's held set must be EMPTY.
