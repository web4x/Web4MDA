# Plan — the UcpComponent PUML, and dependencies as TWO-WAY relationships that the imports are DERIVED from (Web4MDA, 2026-10-13)

> **Status: ~~PROPOSED — awaiting Tron's approval~~ APPROVED by Tron 2026-10-13 (plan tool, no override) — Q1–Q3 resolved AS PROPOSED: Q1 units grouped by LAYER inside the boundary around the centre; Q2 all three headers ALWAYS shown, even when empty; Q3 type-only dependencies drawn like every dependency (no stereotype).** Comes BEFORE ONCE (index F2), per Tron. Next: U1 (oopExpert) ‖ U2 (oopBashExpert), then U3, then U4.

## Tron's directive (verbatim, 2026-10-13)

> "before we do Once, we need to plan the puml generation of the ucpComponents. the ucpComponent puml shall show the whole component with all its layers units inheritances and dependencies. dependencies are also a two way relationship… only few compare dependency free. the center is the ucpComponent class. above is the full inheritance tree. left is al we depend on as components (not classes). right is all that depend on us. believe is all that inherit from us just one level. inf its in Thinglish an interface its also in puml an interface. all classes and interfaces show their attributes properties and methods in class sections with header. plan this diligently. make dependencies two way relationships and derive importModels from it."

## Context — measured on main `1488dbdf7` (fact sheet in the AI/Claude workspace repo, not this one: session/tasks/oopBashExpert-puml-facts.md @ a10597b3)

- **All PUML comes from ONE class, `M2PlantUmlClass`**, through four builders: a per-class box (113 files, members as ONE FLAT list, neighbours only as header text), an interface box (attributes omitted), a class GRAPH for `M1Graph` (headers only, edges = generalization / realization / instanceOf), and an object diagram for `M1Sample`. **No producer draws a component-level view, a dependency edge, a "depended on by" side, or subclasses below a centre.**
- **The source of truth is INVERTED against the target.** ~~435~~ **458** `ImportModel`s are AUTHORED (**CORRECTED 2026-10-14, measured by oopExpert in U1 S1: 435 in 110 of the 113 Definitions + 23 placed by `M1Catalog`**) in 110 of the 113 Definitions; `M2AbstractDependency` DERIVES the class-level `dependencies` from those imports and the opposite end `dependants` by a reverse scan. **0 `dependency` RelationshipModels exist in any model.**
- **Layer** is DERIVED (`M1Layout.layerOf`: interface or Model → layer3, View → layer5, Process → layer4, else layer2); a **component's units** are DERIVED (the reverse of `M1Catalog.owners()`); **component vs class** is decided by `M1Layout.isComponent`. A class→component LIFT of dependencies is implemented nowhere.
- Thinglish interfaces (9: File, Authority, Component, Displayable, Folder, Process, Tree, Unit, View) already render as PlantUML `interface`.

## Rulings (oopPO proposal; Tron may override at approval)

1. **ONE source for dependencies: a stored `dependency` RelationshipModel** per (class → class it uses), carrying what the import needs (`isTypeOnly`). It is a **two-way relationship**: the stored end `dependencies` and its opposite end `dependants` are BOTH navigable through `M3Relationship.opposite`, the opposite DERIVED from the stored end (stored once, never twice — DRY). For every dependency A → B, B's `dependants` contains A (a bijection, gated).
2. **ImportModels are DERIVED from the dependency relationships** (`isInterface` from the target class, `isTypeOnly` from the relationship, the specifier per language from the layout as today). The authored `imports: [...]` lists are REMOVED from the Definitions by a one-time migration script (never a committed producer), exactly like P2's namespace migration. **Acceptance: every rendered source in all languages is byte-identical before and after** — the derived imports equal the authored ones.
3. **The class box gets HEADED SECTIONS everywhere** (one renderer, DRY — the 113 per-class diagrams and the component diagram use the same body): `== Attributes ==` (fields and relationship ends with their multiplicity), `== Properties ==` (getters / setters — today mixed into the methods), `== Methods ==` (constructor + methods). An **interface box shows its sections too** (today it omits attributes). Thinglish interface ⇒ PlantUML `interface`, always.
4. **One component diagram per UcpComponent**, generated FROM THE MODEL, never parsed from source: `<Component>/latest/src/puml/<Component>.component.puml` (+ its SVG via the PlantUML server, like every `.puml`). Placement by PlantUML directional edges:
   - **CENTRE:** the UcpComponent class, inside the component boundary with **all its units grouped by layer** (layer2 / layer3 / layer4 / layer5, only the layers it has).
   - **ABOVE:** the FULL inheritance tree — superclass chain to the top, plus every interface realised along it (`-up-|>`, `.up.|>`).
   - **LEFT:** the COMPONENTS we depend on (not classes) = { owner(d) | d ∈ dependencies of our units } − us, one edge per component (`-left->`).
   - **RIGHT:** the COMPONENTS that depend on us = the same lift over `dependants` (`-right->` from them to us).
   - **BELOW:** the classes that inherit from the centre, **exactly ONE level** (`-up-|>` from each subclass).
   - Every class and interface box in the diagram shows its three headed sections (ruling 3).
5. **A new owning class for the component view** in `MOF/M1` (working name `M1ComponentView`), beside `M1Graph`: it computes the five node sets and the edges from the catalog, and asks `M2PlantUmlClass` for the boxes. The class→component LIFT is ONE method, used for both sides.

## Increments (each: spec first, failable gate RED-first, isolated clone, whole suite 0 RED, one commit, push; seeds RED by NAMED guard)

| # | What | Owner |
|---|---|---|
| **U0** | This plan + its index row | oopPO |
| **U1** | **Two-way dependency + derived imports** (rulings 1, 2): `dependency` relationships stored; migration script turns the ~~435~~ **458** authored imports (435 Definitions + 23 `M1Catalog`) into them; imports derived. Gates: rendered sources in ALL languages byte-identical before/after; seed a dropped dependency → its import disappears → RED by class name; dependencies ↔ dependants bijection over every class (seed a one-sided edge → RED); no authored `imports:` left in any Definition **NOR any import placed by `M1Catalog`** (derived scan over BOTH sources, never a hand list — scanning Definitions alone would pass while 23 remain). | oopExpert (MOF framework), oopTester gates |
| **U2** | **Headed sections + interface members** (ruling 3), in parallel with U1 (touches only the box renderer). Gates: every class / interface box has its three headers in order; every attribute, getter and method of the model appears in exactly its section; a getter never in Methods (seed → RED by member name); an interface box carries its attributes. | oopBashExpert |
| **U3** | **The component diagram** (rulings 4, 5), ~~after U1~~ **after U1 slice S1 (RE-SEQUENCED by oopPO 2026-10-14): U3 needs only the STORED dependency relationships + their derived `dependants` end, which S1 put on main `a236d4d62`; S2/S3 change only how IMPORTS are derived/stored, which U3 does not read. Reason: oopExpert's floor ~60 makes every U1 slice a rewind, so U3 waiting for all of U1 stacks the delay for nothing. U3 runs on oopBashExpert in parallel with S2/S3; generated-file conflicts resolved by regeneration only.** Gates: one `.component.puml` per component (derived from `isComponent`, never a hand list); centre present; ABOVE == the full chain + its interfaces; LEFT == the lifted dependencies; RIGHT == the lifted dependants; BELOW == direct subclasses only (a grandchild present → RED); every node a COMPONENT on the sides (a plain class there → RED by name); each set asserted against an INDEPENDENT oracle (never the producer's own lift); SVG rendered. | oopBashExpert, oopTester gates |
| **U4** | End verify on one real cold clone: every gate above + whole suite, CHECKED / SKIPPED / TOTAL in `verdicts/`. **Named check (added 2026-10-14): S1 memoized `Defaults.displayNameOf` for the CPU budget — prove it cannot go STALE (seed: change a model's displayName after a first read → the next read reflects it, else RED by class name).** | oopTester |

## Open questions for Tron (answered at approval)

- **Q1 — the units inside the component:** grouped by LAYER inside the component boundary around the centre (proposed), or only the UcpComponent class at the centre?
- **Q2 — empty sections:** always show all three headers, even when a section is empty (proposed: yes, uniform), or omit empty sections?
- **Q3 — type-only dependencies** (used only as a type): drawn like every dependency (proposed), or with a `«type»` stereotype?

## Verification (plan end)

- Tron opens one component diagram — proposed: the M2AbstractClass component diagram (to be generated by U3 as M2AbstractClass.component.puml in that component's latest/src/puml, with its SVG) — and rules DONE.
