# PlantUML — the diagram target

*Spec 15 — owned by oopPO. One spec per concern: the PlantUML target was specified only in pieces ([mof.md](mof.md) M2 rows and gates 6/10/10a/10b, the plans of [2026-10-13](plans/2026-10-13-ucpcomponent-puml.md) and [2026-10-14](plans/2026-10-14-relationships-null-primitives.md)); this file is now its single source. A plan is history; this spec is the authority.*

**Status markers.** A rule marked **PLANNED (Rn)** is approved by Tron but not yet built; it becomes current when increment Rn's gate turns GREEN on main, and this marker is then struck in place. Every unmarked rule is built and gated today.

## Owners

| Behaviour | Owning class |
|---|---|
| Rendering any M1 class / graph / object / component diagram as PlantUML text | `M2PlantUmlClass` (`EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2PlantUmlClass/latest/src/ts/EAM/layer2/M2PlantUmlClass.ts`) |
| One attribute line | `M2PlantUmlAttribute` |
| Which nodes a component diagram shows (centre, ABOVE, LEFT, RIGHT, BELOW, layers) | `M1ComponentView` (`MOF/M1/M1ComponentView/…`) |
| The class graph and its focused view | `M1Graph` |
| The M0 object diagram | `M1Sample` |
| `.puml` → `.svg` | `PlantUmlServer` (`latest/src/svg/…`, a visible skip when unreachable — never a silent pass) |

Every diagram is **generated from the model**, never parsed from source (Tron 2026-09-16: parsing source to draw the model inverts MDA). Whatever the model does not describe is not drawn.

## Diagram kinds

1. **Class diagram** — one box per M1 class (`<Name>.puml` / `.svg`).
2. **Graph** — every modelled class, `extends` / `implements` / `instanceOf` edges (`Web4MDA-graph`), and its **focused** view (`Web4MDA-interfaces`).
3. **Object diagram (M0)** — the sample's units and links (`Web4MDA-sample`).
4. **Component diagram** — one `<Component>.component.puml` / `.svg` per UcpComponent, the Package included (plan 2026-10-13): CENTRE = the component class; ABOVE = its full inheritance tree (superclass chain + every interface realised along it); LEFT = the components its units depend on; RIGHT = the components whose units depend on it (both LIFTED to the owning component); BELOW = its direct subclasses only. Every side node is a COMPONENT. The component's own units are grouped by EAM LAYER inside the boundary around the centre (Q1). **The Web4MDA package diagram is the ONE ruled skip**: its SVG exceeds the server's URL limit (HTTP 414) and is a visible, named skip; every other component's SVG must exist.

## Rules

### Rule 1 — member lines show TYPE NOTATION ONLY — **PLANNED (R1)**
A member line is `name: Type` (with visibility and `{static}`/`{abstract}` modifiers) — **never `= initializer`**, on attributes and on relationship ends alike. *Reason (Tron 2026-10-14): `ThinglishGrammar`'s attribute `ebnf` printed the full grammar default into its diagram.* An attribute's type is its declared primitive type ([thinglish.md](thinglish.md) convention 10). *Today:* attributes and ends print `= initializer` (folded to one line).

### Rule 2 — five headed sections, in this order, always present — **PLANNED (R1)**
`== Attributes ==` (primitive fields only) · `== Properties ==` (getters) · `== Relationships ==` (`0..1` ends: `+name: Target [0..1]`) · `== Collections ==` (`0..n` ends: `+name: Target [0..n]`) · `== Methods ==` (the constructor for a class, then methods). Every class AND interface box carries all five headers, an empty section included; every member appears in exactly one section. *Today:* three sections (Attributes, Properties, Methods) — ends are listed under Attributes. This box order deliberately differs from the Thinglish SOURCE member order ([thinglish.md](thinglish.md) §6).

### Rule 3 — relationship LINES, labelled at the far end — **PLANNED (R2)**
Every relationship end whose target box is in the diagram is also drawn as a line, the FAR end carrying the role name and multiplicity: `Source --> "parent 0..1" Target`, `Source --> "children 0..n" Target`; a containment end is drawn as composition. Applies to class/graph and component diagrams. *Today:* ends are box members only; no line carries a role or a multiplicity.

### Rule 4 — dependency lines say what they are — **PLANNED (R1)**
LEFT: `centre -left-> n : uses`. RIGHT: `centre <-right- n : usedBy`. *Today:* unlabelled.

### Rule 5 — EAM layers stack: layer 1 at the BOTTOM, layer 5 at the TOP — **PLANNED (R1b)**
Tron 2026-10-14: *"make the eam layers stack above each other from 1 bottom to top 5 in the puml … layout link -down- to the next lower level."* The layer groups of a component diagram are chained by layout-only hidden links from each present layer to the next lower present one (`L5 -[hidden]down- L4 …`; absent layers skipped, the chain unbroken). PlantUML STEERS, it does not obey — so the acceptance is the RENDER: in every rendered `.component.svg` each layer group lies above the next lower one, measured from the SVG coordinates; a violating component is NAMED (a visible finding, never a silent pass).

### Rule 6 — a NESTING end is a layout-neutral line — **PLANNED (nesting stack)**
A `nesting` relationship ([mof.md](mof.md) relationship kinds) is drawn `Owner +-[norank]- Nested` — never a member line, never a field. *Reason (measured 2026-10-19):* PlantUML's plain nested-classifier connector `+--` re-ranks the owner and breaks rule 5's layer stack in `DefaultFile`/`DefaultFolder.component.svg`; `norank` keeps the line drawn without steering the layout. Mermaid: `Owner .. Nested : nested`. TS / ES2020 / OOSH emit nothing.

## Acceptance criteria (gates)

| AC | What | Gate (failable — seed → RED by name) |
|---|---|---|
| P1 | Rule 1: no `=` in any member line of any committed `.puml` (derived scan over all of them) | seed an initializer back into one attribute line → RED by class.member |
| P2 | Rule 2: the five headers exist, in order, in every box; each member in exactly its section | seed a getter under Methods / an end under Attributes → RED by member |
| P3 | Rule 3: every in-diagram end has exactly one line carrying `"name multiplicity"` at its far end | drop one end's line → RED by class.end |
| P4 | Rule 4: every LEFT edge carries `uses`, every RIGHT edge `usedBy` | strip one label → RED by component |
| P5 | Rule 5: TEXT — the hidden chain exists, descending, no gap; RENDER — layer order holds in every rendered SVG (55 of 56; the package is the ruled skip) | reverse one link / reorder one layer → RED by component |
| P6 | Rule 6: every `nesting` relationship renders exactly one `Owner +-[norank]- Nested` line and no member line; rule 5 still holds in every rendered SVG | seed a plain `+--` / a member line for one nested class → RED by class |
| — | Built today: one `.component.puml` per component, centre/ABOVE/LEFT/RIGHT/BELOW node sets, three headers, server render real | `M1ComponentView.test.ts`, `M2PlantUmlClass.test.ts`, `M2PlantUmlClassComponent.test.ts` |
