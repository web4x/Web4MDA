# Plan of record — Unit / Scenario work (approved by Tron in plan mode, 2026-10-01)

*Copy of the approved Claude Code plan (`/root/.claude/plans/toasty-knitting-token.md`). Spec of record: [../scenario.md](../scenario.md) (spec 13).*


## Context

Tron (2026-10-01) starts the held **Unit/scenario store** (ucp.md T5.2/3/5, index Future task F3). Every file gets a **scenario unit**; a unit is unique, lives in **ONE place — `Scenario/Index`** — and tracks its `ln` links and its copies. Relationships become **IORs** in a scenario. **Thinglish** becomes the minimal PIM language (EBNF grammar of M3-derived keywords). Scope now = **specs updated with all details + ScenarioUnit/index ATTRIBUTE design + method STUBS** (bodies "in the following spec iteration"); ONCE's "is it already loaded?" stays later.

Measured facts the plan rests on (Web4MDA origin `4f68c4b`):
- **`EAMD.ucp` only ever existed as `gen/EAMD.ucp/`** (deleted with gen/ in `8bbf43c`); **`Scenario` was never on disk** (eamd-ucp.md D5: empty folders live in the model). `M1Layout` still MODELS `<root>/EAMD.ucp/Components/…` (M1Layout.ts lines 12, 61–65); disk has `EAMD.ucp/Components/` at the repo root. **Tron ruled: a real `EAMD.ucp/` folder.**
- Web4RawBin reference (`/var/dev/Workspaces/web4x/Web4RawBin`): unit = `{ ior, model, ownerIor }`, `ior` = the TYPE IOR, identity = `model.uuid`; index shards by the first 5 hex chars, one dir each — `index/c1/c2/c3/c4/c5/<uuid>.scenario.json` (`ScenarioIndex.prefixPath`, ~~`src/ts/scenario/index-store.ts`~~ *(never built — struck 2026-10-12, oopPO: measured over all history by oopTester's ARM7 plan-citation gate; the dated promise is kept as record)*); readable-name trees are **relative symlinks into the index** derived from `model.unitLinks[]`; collections of relations are IOR arrays (`tests: ["ior:instance:…"]`); IOR grammar there is only `ior:class:X | ior:instance:<uuid>[@origin] | ior:file:path`.
- Web4MDA has **no symlink/link/copy operation** anywhere (DefaultFile contract = `read/write/exists/remove`, NodeJSFile adds `writeAtomic`; `node:fs` only in NodeJSFile/NodeJSFolder); `Model.toJSON()` + typed `init(json)` exist (model-json.md); `Namespace`/`Version` (`latest`, named tags) exist; no IOR, no ScenarioUnit class (only prose in radical-oop.md); `thinglish.md` has conventions 1–8 but **no grammar**.

## Target

```
<repo>/EAMD.ucp/
  EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/…        (moved from <repo>/Components, unchanged inside)
  Scenario/
    Index/<c1>/<c2>/<c3>/<c4>/<c5>/<uuid>.scenario.json      the ONE place of every unit
    type/<namespace folders, mirroring Components>/<speakable-name>.scenario.json  →  relative ln into Index
```

**scenario.json (the "little but important changes" vs Web4RawBin):**
```json
{ "ior": "ior:component://prod.wo-da.de:1234/com.ceruleanCircle.Web4MDA.MOF.M3.M3Attribute.latest",
  "model": { "uuid": "…", "name": "…", "...the component's model.toJSON()...": "",
             "links":  ["Scenario/type/…/speakable.scenario.json", "ior:instance://host:port/<uuid>"],
             "copies": ["ior:instance://other.host:1234/<uuid>"] },
  "ownerIor": "ior:instance://prod.wo-da.de:1234/276e4981-4415-4e31-af3f-c19217322725" }
```
- **IOR grammar:** `ior:component://<host>:<port>/<namespace>.<Name>.<version>` (the type — like a dependency; `version` = `latest`, `prod`, or a tag) and `ior:instance://<host>:<port>/<uuid>` (an instance). Richer than Web4RawBin (host:port + namespace + version).
- **Relationships → IORs:** a to-one relationship = one IOR string; a **collection** (a relationship with multiplicity `0..n`/`1..n`) = an IOR array (like Web4RawBin's `tests`); ownership (`containedBy` / owner) = `ownerIor`. **Dependencies compile to imports.**
- **`links`** = collection of every `ln` link or remote IOR of the SAME unit pointing at its ONE index location; **`copies`** = collection of local/remote copies to keep synchronized. Both live inside `model` (Tron: `model { …other, links: [], copies: [] }`).

## New / changed classes (catalogued M1 classes → generated in all languages, held TS in their component)

- **`Ior`** (UcpComponent, model `IorModel`: `scheme: 'component'|'instance'`, `host`, `port`, `namespace`, `name`, `version`, `uuid`) — derived `toString()`; `static parse(text)` **stub**. An IOR is a class, not a string (radical-oop); the JSON carries its string form.
- **`ScenarioUnitModel extends ItemModel`**: `ior: string`, `ownerIor: string`, `model: Json` (the wrapped component model, incl. `links: string[]`, `copies: string[]`).
- **`ScenarioUnit extends UcpComponent<ScenarioUnitModel>`** — getters: `ior`, `ownerIor`, `uuid` (= `model.model.uuid`), `links`, `copies`, **`indexPath`** (derived `c1/…/c5/<uuid>.scenario.json`, pure — implemented), **`typePath`** (derived from namespace + speakable name, pure — implemented); **stubs**: `save()`, `load()`, `link(at)`, `unlink(at)`, `copyTo(ior)`, `sync()`, `resolve()`.
- **`ScenarioIndex extends DefaultFolder`** (component in its own dir; the store over `EAMD.ucp/Scenario/Index`, model carries `host`, `port`) — implemented: `pathOf(uuid)` (5-char shard); **stubs**: `put(unit)`, `get(uuid)`, `has(uuid)`, `remove(uuid)`, `list()`, `link(uuid, typePath)`, `unlink(…)`, `copy(uuid, ior)`, `sync(uuid)`, `unitFor(file)` (one unit per file). All I/O through the DefaultFile/DefaultFolder units (NodeJSFile/NodeJSFolder on Node).
- **DefaultFile contract** gains `link(target: DefaultFile): Promise<this>` (relative `ln -s`) and `copyTo(target: DefaultFile): Promise<this>`: `DefaultFile` refuses (as today), **`NodeJSFile` stubs** (next iteration; it stays the only `node:fs` user). `BrowserFile` refuses.
- **`UcpComponent`** gains `get scenario(): ScenarioUnit` and `initFromScenario(unit: ScenarioUnit): this` — **stubs** (export = `ior` + `ownerIor` + `model.toJSON()` + `links`/`copies`; init = the inverse; ONCE later decides loaded-vs-load).
- **`ThinglishGrammar`** + **`ThinglishParser`** (~~component under `MOF/`~~ **TOP-LEVEL components, namespace `''` — like `RadicalOopGate` / `PlantUmlServer`. CORRECTED 2026-10-01 by oopPO on oopExpert's measured conflict: "under MOF/" contradicted Tron's rule that MOF holds only M1/M2/M3; a grammar and a parser are tooling, not meta-level classes — oopTester's MOF gates (MofLayoutAC5, INC 4b, E) are right**): the EBNF as a model attribute (text of record = spec/thinglish.md); parser **stubs** `parse(text): ClassModel`, `toPIM(…)`, `compile(language)`.
- **Every stub** throws one named error, e.g. `SpecIteration.next('ScenarioIndex.put')` → message `"ScenarioIndex.put: implemented in the following spec iteration (spec/scenario.md)"`, and carries the comment saying so — so nothing can be half-implemented silently and a gate can assert it.

## Thinglish PIM grammar (spec/thinglish.md, new section; keywords = M3 elements)

```ebnf
unit        = namespace , { dependency } , ( class | interface ) ;
namespace   = "namespace" , qualifiedName ;
dependency  = "dependency" , qualifiedName , "." , version ;          (* compiles to an import *)
class       = "class" , Name , [ typeParams ] , [ "extends" , type ] , [ "implements" , type , { "," , type } ] , "{" , { member } , "}" ;
member      = attribute | property | relationship | collection | method ;
attribute   = "attribute" , name , ":" , type , [ "=" , expr ] ;              (* M3Attribute *)
property    = "property"  , name , ":" , type , [ "get" , block ] , [ "set" , "(" , name , ")" , block ] ;
relationship= "relationship" , name , ":" , type ;                           (* M3Relationship, 0..1 → one IOR *)
collection  = "collection"   , name , ":" , type ;                           (* extends relationship, 0..n → IOR array *)
method      = name , "(" , [ params ] , ")" , [ ":" , type ] , block ;       (* M3Method *)
```
Compiles to an **M2 PIM** (the existing ClassModel/AttributeModel/RelationshipModel/MethodModel) and from there to every language (e.g. Thinglish.ts). `dependency …M3Element.prod` = a versioned component IOR = an import.

## Increments (oopPO ranks + sizes on fresh panels; oopExpert builds; oopTester gates; Tron rules DONE)

0. **S0 — specs (oopPO):** NEW `spec/scenario.md` (spec 13: everything above + ACs), `spec/plans/2026-10-01-scenario-units.md` (this plan of record); amend in place: `ucp.md` T5 (HELD → spec 13), `eamd-ucp.md` (real `EAMD.ucp/`, `Scenario/Index` + `Scenario/type`, D5 amended — the index holds files), `model-json.md` (scenario export = `ior` + `ownerIor` + `model.toJSON()` + links/copies), `thinglish.md` (PIM language + EBNF + keyword→M3 map + compile targets), `radical-oop.md` (ScenarioUnit prose → spec 13), `index.md` (spec 13 row, Plans row, Future tasks: F3 → in progress; new: Thinglish compiler bodies, scenario store bodies, ONCE loaded-vs-load). Doc gates + FileUnitsMigration before push.
1. **S1 — restore EAMD.ucp (pure move):** `git mv Components EAMD.ucp/Components`; create `EAMD.ucp/Scenario/Index` + `Scenario/type` (tracked by one minimal marker each — oopExpert's call); rewrite every root-relative path (M1Layout root, NodeShell.packageRoot, scripts/bootstrap, M1Catalog.load root, FileServer jail root, tests, spec path citations — atomically with the move). Whole suite + reproduce + AC3 46/46 by name.
2. **S2 — Thinglish:** `ThinglishGrammar` (EBNF of record) + `ThinglishParser` stubs.
3. **S3 — IOR + ScenarioUnit + ScenarioIndex + contract stubs:** the classes above; implemented = attributes, derived getters (`indexPath`, `typePath`, `pathOf`, `Ior.toString`); everything else = named stubs.

## Acceptance criteria (each failable: seed → RED by name → revert GREEN; isolated clone; cold whole suite)

- **SC1 layout:** `EAMD.ucp/Components`, `EAMD.ucp/Scenario/Index`, `EAMD.ucp/Scenario/type` exist; no bare `Components/` at the repo root ~~(S1's mechanical path rewrite had turned this into "no `EAMD.ucp/Components/`", contradicting the first clause; restored by oopPO 2026-10-01 on oopTester's finding)~~; `M1Layout` root == disk (no virtual level).
- **SC2 index path:** `pathOf(uuid)` = 5 single-hex-char dirs + `<uuid>.scenario.json` (seed: 4 chars → RED); identical rule to Web4RawBin.
- **SC3 scenario shape:** a ScenarioUnit's JSON has exactly `ior`, `model`, `ownerIor`; `model.links`/`model.copies` are arrays (seed: links outside model → RED).
- **SC4 IOR grammar:** `Ior.toString()` yields `ior:component://host:port/<ns>.<Name>.<version>` / `ior:instance://host:port/<uuid>` (seed: missing port → RED).
- **SC5 stubs are honest:** every declared stub throws the named spec-iteration error (derived list of stubs from the models, seed: a stub returning silently → RED).
- **SC6 no fs leak:** `node:fs` still only in NodeJSFile/NodeJSFolder (AC2 derived).
- **SC7 catalogued + generated:** every new class is a catalogued M1 class generated in all languages; reproduce holds; class count = 74 + new.
- **SC8 Thinglish grammar of record:** the EBNF in `ThinglishGrammar` equals the block in spec/thinglish.md (one source → seed a divergence → RED); its keywords map 1:1 to M3 elements.

## Reuse
`Model.toJSON` / typed `init(json)` (layer3/Model.ts); `Namespace.declare`, `Version.latest/named` (Namespace/, Version/); `NodeJSFile.writeAtomic`, `NodeJSFolder.create/list`, `NodeJSFile.whereIs` (realpath/lstat — link-aware); `M1Layout` (root + `classFolder`); `M1Catalog.load` (model discovery); the File/Folder `containedBy` unit mechanism (if a new class is a unit of another component); Web4RawBin `ScenarioIndex.prefixPath`/`syncLinks` as the behavioural reference for the NEXT iteration (bodies), not code to import.

## Verification
Per increment: isolated clone of the pushed sha; cold `npm test` (default PATH, AC19 path) → EXIT 0, count > 0; SC1–SC8 each RED on seed / GREEN on revert, CHECKED/SKIPPED/TOTAL asserted; `npm start` reproduces with zero diff; AC3 46/46 by name after S1; oopPO verifies every sha on disk and marks the plan of record; Tron rules DONE per increment.
