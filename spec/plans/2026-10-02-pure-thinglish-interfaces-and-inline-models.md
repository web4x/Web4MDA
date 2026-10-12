# Plan — pure Thinglish: plain interfaces, no `entry`, inline models, ordered members

> **⚠ PARTLY SUPERSEDED 2026-10-03** by [2026-10-03-modelunit-and-model-interfaces.md](2026-10-03-modelunit-and-model-interfaces.md) (Tron, plan mode): inlining, the model-interface split and `ItemView` are retired — every XModel is a Thinglish interface, the owner keeps `<XModel>`; member order is now attribute → relationship → collection → property → method; `TypedModel` → `ModelUnit`. Kept: no `entry`, interfaces without marker, inherited members silent, rule 8.

*oopPO, 2026-10-02. **✅ APPROVED by Tron in plan mode** (rulings 1–7 given in plan mode; supersedes the PROPOSED draft `73391b2`). Plan of record.*

## Context
Tron reviewed the generated `.thing` files (Web4MDA `44080bb`) on 2026-10-02: *"in pure thinglish there is no need for interfaces to be abstract classes. just if we translate it to typescript and javascript … also there is no need in thinglish to separate the attributes, properties, relationships and collections into a xyzModel, but list them on top of the class/interface in that order line by line before the methods."* In plan mode he then ruled seven decisions (below). The abstract-class-extends-`Interface` form and the separate `XModel` class are **TS/JS translation conventions**; pure Thinglish shows the model as a modeller would read it.

**Scope = RENDERING ONLY (Tron).** Only `latest/src/thinglish/**/*.thing` changes. The model (`M1Catalog`, `src/`) and the other targets (`ts`, `js`, `thinglish.ts`, `thinglish.js`, `puml`/`svg`, `mmd`, `oosh`) stay **byte-identical**.

## Tron's rulings (2026-10-02, plan mode)
1. **No `entry` keyword at all** — neither `entry class` nor `entry interface`. Interfaces are plain `interface X`. (`isEntry` becomes a translation fact.)
2. **Interfaces drop the `extends Interface` marker** in `.thing` (marker stays in TS/JS). An interface's `isAbstract` is not a Thinglish fact → **ruling F6 superseded**.
3. **Inherited** attributes, properties, relationships and collections are **not listed** — silently inherited.
4. **A model bound by exactly ONE owner** (~~21 models~~ **20** — see *Refinements*): no own `.thing`; its members are listed on top of the owner; the owner header drops `<XModel>`.
5. **A SHARED model** (`ClassModel` ×5 owners, `FileModel` ×3, `RelationshipModel` ×2, `AttributeModel` ×2 — measured: the owners are siblings, no base owner exists) **becomes an interface** carrying its members; each owner `implements` it and inherits them silently.
6. **`ItemModel` → `interface ItemView extends View, Displayable`** carrying its attributes and properties.
7. **`Model`, `TypedModel` and the ~~5~~ **4** standalone data units** (`ImportModel`, `ParameterModel`, `TypeAliasModel`, `TaggedProfileModel`, ~~`ScenarioIndexModel`~~) **become interfaces**.

Member order inside every class/interface, one per line: **attributes → properties → relationships → collections → methods**.

## Measured baseline (`44080bb`)
- 102 `.thing` = 94 class + 8 interface; interfaces already in layer3; 33 `XModel` files.
- Grammar (~~`MOF/M2/ThinglishGrammar/latest/model/ThinglishGrammarModelDefinition.ts`~~ *(that path never existed — only the basename matched; the real file is* `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/ThinglishGrammar/latest/model/ThinglishGrammarModelDefinition.ts` *— struck-and-corrected 2026-10-12, oopPO, measured by oopTester's ARM7 under the strict rule (kept only if the path existed at a commit AFTER the line); the dated text is kept as record)*): `class = ["abstract"], ["entry"], "class", …`; `interface = "interface", Name, …`; `member = attribute | property | relationship | collection | method` (unordered).
- Renderer: `M2ThingClass` (`MOF/M2/M2ThingClass/latest/…`); gate `MOF/M2/M2ThingClass/latest/test/ThinglishTarget.test.ts` (TH1–TH5, DERIVED list of 5 incl. F6).
- Shared-model owners' headers measured: all `extends UcpComponent<XModel>` or `M3Element<XModel>` — siblings.

## Increments (each: build → failable gate → oopPO verifies on an isolated clone → Tron DONE)
| # | What | Owner |
|---|---|---|
| I0 | Replace the PROPOSED doc `spec/plans/2026-10-02-pure-thinglish-interfaces-and-inline-models.md` (`73391b2`) with this approved plan of record; index row → APPROVED | oopPO |
| I1 | `spec/thinglish.md`: split **pure Thinglish** vs **translation conventions**; rulings 1–7; EBNF: drop `"entry"`; `interface` without marker; `body = {attribute},{property},{relationship},{collection},{method}` | oopPO (spec), landed WITH I2 (grammar spec + model + gate in ONE push — oopTester F4, SC8 one-source) |
| I2 | Grammar model + `M2ThingClass`: render rulings 1–7 and the order; model-interfaces in layer3; inline 1:1 models into owners | oopExpert |
| I3 | Gates in `ThinglishTarget.test.ts`: TH1 listing re-derived (fewer files: 21 inlined, 12 models → interfaces); TH3 facts found on the owner / model-interface, DERIVED list updated explicitly (F6 out; `isEntry`, `<XModel>` binding, `isAbstract` of interfaces = translation facts); TH4 keywords (no `entry`); **TH6 member order** (seed out-of-order → RED); **TH7 scope** (git-stat of the change touches only `*.thing`; every other target byte-identical) | oopTester |

## Verification
- Whole suite, `--maxWorkers=1`, on an isolated clone of the exact sha — by oopTester before hand-off, and again by oopPO before any push GO.
- Each new rule seeded both ways (RED on seed, GREEN on revert); TH7 proves rendering-only.
- `npm start` zero diff outside `*.thing`.
- Spot-read by oopPO: `Web4MDA.class.thing` (inlined model, no `entry`), `ClassModel` as interface + one owner `implements` it, `ItemView` (`extends View, Displayable`), `Tree` (no `extends Interface`).
- Tron reviews the regenerated `.thing` and rules DONE.

## Refinements ruled during execution (oopPO, 2026-10-02 — each from a peer's MEASURED stop-report; flagged to Tron for veto)

The executed rules live in [spec/thinglish.md](../thinglish.md) (spec v6). Where this plan's sets differ, the spec governs:

- **Inline rule is DERIVED:** a model inlines only when its single owner — a **non-model** class — is its **only referrer** and nothing extends it; otherwise it renders as an interface the owners implement (oopExpert S1–S3; owner = non-model class from oopTester). Measured: **20 inline, 13 model-interfaces, 82 `.thing` = 21 interface + 61 class** (was 102).
- **`ScenarioIndexModel` inlines** (one non-model owner `ScenarioIndex`) — my baseline scan matched only the `extends X<XModel>` binding form and miscounted it as unbound.
- **`MethodModel` and `TaggedComponentModel` become interfaces** — one owner each, but referenced as a type / extended and type-bound by others; inlining would have left dangling types.
- **An inlined model's base is IMPLEMENTED by its owner** (`Web4MDA implements ItemView`, `SecureTransport implements TaggedComponentModel`) — lossless; members inherited silently (ruling 3).
- **`ItemView.interface.thing`** — a file is named by its type.
- **TH7 scope** = everything outside `spec/thinglish.md`, the named builders (`M2ThingClass`, `ThinglishGrammar`) and the gate files stays byte-identical (the first wording "only `*.thing` changes" was a false claim).

**Landed:** Web4MDA `55f7b35` (I1 spec v6 + I2) + `f75cefc` (I3 gates), one push; oopPO-verified on a clone: 600 passed + 2 skipped / 602. **Open for Tron:** DONE; vetoes on the refinements above; ~~whether an interface may carry a method WITH a body~~ **ANSWERED by Tron 2026-10-03: yes — default implementations, overridable and extendable with `super()` (spec/thinglish.md rule 8).**
