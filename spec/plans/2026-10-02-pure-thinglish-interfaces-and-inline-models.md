# Plan — pure Thinglish: `entry interface`, inline models, ordered members

*oopPO, 2026-10-02. **PROPOSED — awaiting Tron's approval** (plan of record only once approved). Baseline measured at Web4MDA `44080bb`.*

## Tron's word (verbatim, 2026-10-02, after reviewing the generated Thinglish)

> "i reviewed the generated thinglish. in pure thinglish there is no need for interfaces to be abstract classes. just if we translate it to typescript and javascript. so interfaces are "entry interface …" in layer3.
> also there is no need in thinglish to separate the attributes, properties, relationships and collections into a xyzModel, but list them on top of the class/interface in that order line by line before the methods. plan to improve this in the thinglish spec."

## What it means

**Pure Thinglish** (`.thing`, `latest/src/thinglish/`) is the language itself. The abstract-class-extends-`Interface` form and the separate `XModel` class are **translation conventions** for TypeScript/JavaScript (the `ts`, `js`, `thinglish.ts`, `thinglish.js` targets), where a type must survive the build and the model must be a separate scenario-unit class (radical-oop §3). Pure Thinglish needs neither.

## Measured baseline (`44080bb`)

| Fact | Today |
|---|---|
| `.thing` files | 102 = 94 class + 8 interface (layer2 59, layer3 41, layer4 2) |
| Interfaces | all 8 already in **layer3**; header `interface X … extends Interface` — carries the TS/JS marker; never `entry` |
| `entry` keyword | grammar allows it on **class only**, meaning the process entry point (`entry class Web4MDA`) |
| Member kinds | grammar already has `attribute`, `property`, `relationship`, `collection`, `method` — **no order enforced** |
| Models | 33 `XModel.class.thing`, mostly in layer3, the owner in layer2 as `extends UcpComponent<XModel>` |
| Model ↔ owner | **21 models bound by exactly one owner**; **4 shared**: `ClassModel` ×5, `FileModel` ×3, `RelationshipModel` ×2, `AttributeModel` ×2; **8 unbound**: `Model`, `TypedModel`, `ItemModel` (the model base chain), `ImportModel`, `ParameterModel`, `TypeAliasModel`, `TaggedProfileModel`, `ScenarioIndexModel` (standalone data units) |

## Changes (pure Thinglish only — every other target byte-unchanged)

1. **C1 — interfaces are interfaces.** `entry interface X [extends OtherInterface…] { … }` in layer3. The `Interface` marker is dropped from `.thing` headers (it stays in the TS/JS translation, thinglish.md conventions 1–3, which this plan re-labels **translation conventions**). Consequence: an interface's `isAbstract` is **not a Thinglish fact at all** — ruling F6 is superseded (it becomes a translation fact; TH3's derived list loses it).
2. **C2 — models inline.** A model bound by exactly one owner is not emitted as its own `.thing`; its members appear **on top of the owner**, and the owner's header loses the `<XModel>` binding.
3. **C3 — member order.** Inside every class/interface: all `attribute` lines, then `property`, then `relationship`, then `collection`, then methods — one per line. The grammar EBNF enforces it: `body = { attribute } , { property } , { relationship } , { collection } , { method }`.

## Decisions for Tron (my recommendation first; nothing built until ruled)

- **D1 — `entry` now has two readings.** `entry class` = the process entry point; `entry interface` = the component's entry in EAM layer3. *Recommend: keep the one keyword — both mean "a way into the component" — and say so in the spec.* Alternative: a distinct word for one of them.
- **D2 — shared models (4).** Inlining `ClassModel` into all 5 owners copies its members 5 times (a DRY break). *Recommend: a model bound by more than one owner stays its own Thinglish class — shared, it IS a unit of its own — and owners keep the binding; inline only 1:1.*
- **D3 — unbound models (8).** *Recommend: they stay their own Thinglish classes* — the base chain (`Model → TypedModel → ItemModel`) is inherited by every inlined model, and the standalone data units have no owner to land in.
- **D4 — inherited model members.** `Web4MDAModel extends ItemModel` overrides `displayName`, `icon`, `badge`, `description`. Inlined, they become `override attribute displayName = …` on `Web4MDA`, which only reads right if the owner's chain carries those attributes in Thinglish. *Recommend: the owner header keeps the model's base as the source of the overridden attributes (`entry class Web4MDA extends UcpComponent` + a `model ItemModel` line, or similar) — oopExpert to propose the exact form, Tron to rule.*

## Increments (each: spec → build → failable gate → oopPO verify on an isolated clone → Tron DONE)

| # | What | Owner |
|---|---|---|
| I1 | `spec/thinglish.md`: pure vs translation conventions; grammar EBNF (C1 `entry interface`, C3 order); C2 inline rule per D2–D4 | oopPO |
| I2 | `M2ThingClass` + grammar model: render C1–C3 | oopExpert |
| I3 | Gates: TH1 file count/listing re-derived (fewer `.thing` files); TH3 model facts checked on the owner; TH4 keywords incl. `entry interface`; **new TH6 member order** (seed an out-of-order member → RED); **every non-`.thing` target byte-identical** (git-stat shows only `latest/src/thinglish/`) | oopTester |

**Acceptance of the whole plan:** only `.thing` output changes; all other targets byte-identical; the whole suite green serial on a clone; each new rule proven failable.
