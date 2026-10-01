# Plan — File / Folder platform classes become UNITS of DefaultFile / DefaultFolder

**Status: ✅ APPROVED by Tron in plan mode, 2026-10-01** (proposed by oopPO, revised on Tron's own table feedback — column "TRON Feedback" below). Increments land in order M1 → M2 → M3; each is marked here when QA-green, and Tron rules DONE. Plan-mode copy: `/root/.claude/plans/toasty-knitting-token.md` (Claude Code), this file is the spec of record.

**Increment status:** **M1 — ✅ QA-GREEN, awaiting Tron's DONE** (M1a `2e527a3` NodeJSFile containedBy DefaultFile · M1b `666a2fb` NodeJSFolder containedBy DefaultFolder; oopTester MA1–MA7 all failable on an isolated clone, cold whole suite; classCount 74 → 74; class headers unchanged) · **M2 — ✅ QA-GREEN, awaiting Tron's DONE** (M2a `200b4ae` BrowserFile containedBy DefaultFile · M2b `03f4010` BrowserFolder containedBy DefaultFolder; layer 4 derived from `Process`; classes unchanged; oopTester MA1–MA7 failable, cold 486+2/488, AC3 46/46 read by name) · **M3 — ✅ QA-GREEN, awaiting Tron's DONE** (`2eea1c7`, ONE atomic push: FileServer + FileServerModel containedBy DefaultFolder, classes kept — `UcpComponent<FileServerModel>` layer 2, `ItemModel` layer 3 — + the authorized spec path line + oopTester's ratified LayoutOracle lines; oopTester MA1–MA7 failable, cold 490+2/492, AC3 46/46 by name against the moved server; gate extended `cbb592c`, incl. the bound-model parser fix for `(+ FileServerModel)`).

**✅ PLAN COMPLETE (M1–M3 all QA-green), awaiting Tron's DONE.** None of the five classes has its own component directory; every class unchanged; ownership = role-less `containedBy` relationship units. `DefaultFile` units: NodeJSFile, BrowserFile · `DefaultFolder` units: NodeJSFolder, BrowserFolder, FileServer, FileServerModel.

**Gate of record (oopTester, `902f5b5`):** `latest/test/FileUnitsMigration.test.ts` (replaces the M1-only gate) **PARSES owner, layer and type of every unit from the `## Target` table below** — no hand list — and adds the **no-stray** rule (every role-less `containedBy` must be a Target unit of exactly that owner). ⇒ **this table is LOAD-BEARING:** editing it changes a gate's input; any push touching this plan runs that gate first.

**Rule recorded at M1 (oopExpert's mechanism, within Tron's relationship-unit ruling):** the ownership relationship is **ROLE-LESS** (`name: ''`) = *classifier ownership*, NOT a member end. Generators render only **named** `contains`/`containedBy` ends as members, so ownership adds no member to the unit's generated code and is **non-navigable** (it cannot reach the M0 sample walker). `M1Layout.ownerOf` honours it; `isComponent` excludes units.

**★ PREMISE FIX (2026-10-01, oopExpert measured before building; oopPO verified `M1Layout.ownerOf` line 107; Tron ruled):** location is **DERIVED from the model**, not a path you can move — `M1Layout.ownerOf` makes every concrete `UcpComponent` descendant its OWN component, so `NodeJSFile extends DefaultFile` would be re-derived as a component and a hand move reverted by the next `npm start`. ⇒ the model must SAY it. **Tron (AskUserQuestion): a RELATIONSHIP UNIT, not a string field** — consistent with relationships-are-units (superclass/interfaces are already derived from `RelationshipModel`s): each moved class carries one `RelationshipModel` **`<Class> --containedBy--> <OwnerComponent>`** (the kind already exists); `ownerOf` honours it (a class with such a relationship is a UNIT of that owner, NOT a component). Serves M1, M2 and M3 alike (FileServer → `containedBy DefaultFolder`, its class unchanged). **Must not leak into M0 sample links** (the sample stays byte-identical). Class headers untouched — MA2 holds.
**Amends:** [component-model.md](../component-model.md) (spec 12) rulings + items 2–3, [ucp.md](../ucp.md) T8. **Owner of this plan:** oopPO (spec). **Build:** oopExpert. **Gate:** oopTester. **DONE:** Tron.

## Tron's correction (verbatim, 2026-10-01)

> "you got the BrowserFile BrowserFolder and NodeJSFile NodeJSFolder slightly wrong. They where suposed to be the layer4 and layer2 additional UcpUnit classes in DefaultFIle/Folder and not seperate UcpComponents. also i did not specify the FileServer. also move it as a unit into the DefaultFolder...we will need a dedicated full blown HTTPS server with Router Ucpcomponents later. plan the integration migration next and keep updating the specs and specs index with the plans and add a section with future tasks into the spec index."

## Measured starting point (Web4MDA origin `f7838bf`, oopPO, 2026-10-01)

Seven component directories under `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/`, each `latest/{model,src/<language>/EAM/layerN,test}`:

| Today | Its own component dir | Layer | Extends | TRON Feedback |
|---|---|---|---|---|
| `DefaultFile` (+ interface `File`, layer 3) | `DefaultFile/` | 2 | `UcpComponent<FileModel> implements File` | ok |
| `DefaultFolder` | `DefaultFolder/` | 2 | `UcpComponent<FileModel> implements Folder` | ok |
| `NodeJSFile` | **`NodeJSFile/`** — wrong | 2 | `DefaultFile` — ok | ok |
| `NodeJSFolder` | **`NodeJSFolder/`** — wrong | 2 | `DefaultFolder` — ok | ok |
| `BrowserFile` | **`BrowserFile/`** — wrong | 4 | `DefaultFile implements Process` — ok | ok |
| `BrowserFolder` | **`BrowserFolder/`** — wrong | 4 | `DefaultFolder implements Process` — ok | ok |
| `FileServer` (+ `FileServerModel`, layer 3) | **`FileServer/`** — never specified by Tron | 2 | `UcpComponent<FileServerModel>` | keep |

~~The spec wrote this shape (spec 12 items 2–3, ucp.md T8); the code followed the spec. The defect is in the spec first.~~

**Tron's feedback on this table (2026-10-01) — and what it corrects in oopPO's reading:**
- **"Its own component dir — wrong" stands** for all four platform classes: they must NOT be separate component directories.
- **"Extends" is OK, not wrong** — `NodeJSFile extends DefaultFile`, `BrowserFile extends DefaultFile implements Process` (same for the Folder side) are RIGHT. oopPO had marked them wrong on the premise *"a subclass of a UcpComponent is a UcpComponent, so it cannot be a unit"* — **false, measured:** `UcpComponent extends UcpUnit`, so every subclass of `DefaultFile` already IS a `UcpUnit` by inheritance. **"Separate UcpComponent" means its own COMPONENT DIRECTORY (EAMD.ucp packaging), not its type.**
- **`FileServer`: keep** — read together with Tron's message ("move it as a unit into the DefaultFolder"): **keep its class as it is (`UcpComponent<FileServerModel>`), move its location** into `DefaultFolder`. Same rule as the other four. **CONFIRMED by Tron (AskUserQuestion, 2026-10-01): "Keep class, move into DefaultFolder."**

⇒ **The correction is LOCATION (ownership), not TYPE.** Every class keeps its superclass, interfaces and behaviour; only where it lives changes.

## Target

| Unit | Lives in component (moves INTO) | Layer | Class — UNCHANGED (Tron: ok / keep) |
|---|---|---|---|
| `NodeJSFile` | **DefaultFile** | 2 | `extends DefaultFile` — a `UcpUnit` by inheritance |
| `BrowserFile` | **DefaultFile** | 4 | `extends DefaultFile implements Process` |
| `NodeJSFolder` | **DefaultFolder** | 2 | `extends DefaultFolder` |
| `BrowserFolder` | **DefaultFolder** | 4 | `extends DefaultFolder implements Process` |
| `FileServer` (+ `FileServerModel`) | **DefaultFolder** | unchanged (2; model 3) | `UcpComponent<FileServerModel>` — kept; **interim** until the dedicated HTTPS server with Router UcpComponents (index → Future tasks) |

`DefaultFile` and `DefaultFolder` stay the two component DIRECTORIES. The other five classes stop being separate components — **by location only**: their own directories are **removed**, their model definitions, every generated language and their tests move into the owning component (`<Owner>/latest/model`, `<Owner>/latest/src/<language>/EAM/layerN`, `<Owner>/latest/test`). No empty component shell remains (same rule as the gen/ retirement, spec 12 inc 6 C4).

~~**FORK F1 (component delegates to its platform unit, composition not inheritance)**~~ — **WITHDRAWN 2026-10-01:** it rested on the false premise above. Inheritance stays exactly as built (Tron: ok); no delegation rework, no runtime selection, no behaviour change.

## Increments (oopPO ranks; each chunk sized by BLAST RADIUS — every test that scans what moves — and split before the GO)

~~**All three increments are PURE RELOCATIONS**~~ **Each increment = ONE `containedBy` relationship in the moved class's model (premise fix above) + the relocation it then DERIVES** — model, every generated language and tests land in the owner's `latest/{model,src/<language>/EAM/layerN,test}`, import specifiers rewritten, the emptied component dir deleted. **No class header changes.**

1. **M1 — Node.js units.** `NodeJSFile` → into `DefaultFile`, `NodeJSFolder` → into `DefaultFolder`, layer 2; ~~`extends UcpUnit`; delegation (F1) wired for the Node runtime~~ class unchanged; their component dirs removed.
2. **M2 — Browser units.** `BrowserFile` / `BrowserFolder` → into `DefaultFile` / `DefaultFolder`, layer 4; ~~`extends UcpUnit implements Process`~~ class unchanged (`extends DefaultFile|DefaultFolder implements Process`); their component dirs removed.
3. **M3 — FileServer as an interim unit.** `FileServer` + `FileServerModel` → into `DefaultFolder`, layer unchanged, class unchanged (`UcpComponent<FileServerModel>`, Tron: keep); its component dir removed. **Every spec 12 AC3 security arm stays exactly as strict and green** (127.0.0.1 only, root jail, `..`/absolute/symlink refused, Host/Origin/Content-Type refusals, body cap). Moving a server must never weaken it.

Blast radius measured on `f7838bf`: 27 files outside the five dirs reference them (M1 `Catalog`/`Class`/`Graph`/`Layout`/`Sample`, M2 `OoshClass`/`PlantUmlClass`, M3 `Class`, `NpmPackage`, `OoshUnit`, `NodeShell`, `Process`, and the tests `ComponentModelInc1-3`, `Folder`, `MofLayoutAC5`, `TestFolder`, `TreeFileUnitInc1`). oopExpert re-measures before each GO.

## Acceptance criteria (each failable: seed → RED by its named reason → revert → GREEN; isolated clone; whole suite cold)

- **MA1 — no separate components.** A derived scan of `EAMD.ucp/Components/` finds **no** component directory named `NodeJSFile`, `NodeJSFolder`, `BrowserFile`, `BrowserFolder` or `FileServer`. Seed: re-create one → RED.
- ~~**MA2 — they are units: model generalizes `UcpUnit`, not `DefaultFile`**~~ **MA2 — TYPE PRESERVED (revised on Tron's feedback):** each of the five classes' model generalization and interfaces equal their pre-migration values (`DefaultFile` / `DefaultFolder` / `UcpComponent<FileServerModel>`, + `Process` for the browser pair), and each is a `UcpUnit` by inheritance — judged from the MODEL, never by grepping source (oracle law). Seed: a moved class whose generalization changed → RED.
- **MA3 — owned by the right component, FROM THE RELATIONSHIP:** each moved class's model carries exactly one `containedBy` relationship to its owner and `ownerOf` derives the owner from it (seed: drop it → the class is re-derived as its own component → RED by name). The catalog/runtime unit set of `DefaultFile` contains exactly `NodeJSFile`, `BrowserFile` (+ its own classes); of `DefaultFolder` exactly `NodeJSFolder`, `BrowserFolder`, `FileServer`, `FileServerModel` (+ its own). Derived, not a hand list. Seed: a unit in the wrong owner → RED.
- **MA4 — layers hold.** Layer-2 units at `EAM/layer2`, layer-4 units at `EAM/layer4` and implementing `Process` (eamd-ucp.md rule). Seed: a browser unit at layer 2 → RED.
- **MA5 — behaviour preserved.** The spec 12 AC3 round trip (Browser round trip == NodeJS round trip) and **every AC3 hardening arm** pass unchanged against the moved `FileServer`. AC2 (`node:fs` only in `NodeJSFile` / `NodeJSFolder`) holds at their new paths, derived.
- **MA7 — no sample leak:** the M0 sample output is byte-identical before/after. ~~(seed: let `containedBy` reach the sample → RED)~~ **CORRECTED 2026-10-01 (oopTester's finding — oopPO's spec defect): that seed CANNOT go RED.** The ownership end is role-less, so the sample walker reads property `''` and holds nothing — leaked into the walker it produced 0 byte diffs. A seed that cannot fail made this AC's "failable" claim false. **MA7 therefore holds STRUCTURALLY (non-navigable by construction — unrepresentable beats gated)**, and its failability is carried by the COMPARATOR: a real content seed in the sample → byte diff → RED → revert GREEN (proven at M1). Guard the structure instead: if an ownership end is ever given a NAME, MA7 must be re-gated with a leak seed.
- **MA6 — nothing lost.** The catalog's derived class count is unchanged (owners move, classes do not); each moved class's generated output is identical except its path and import specifiers.

## Out of scope (index → Future tasks)

The dedicated HTTPS server with Router UcpComponents; copy-on-init; the Unit/scenario store; ONCE (inc-4).
