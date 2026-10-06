# Plan — File / Folder platform classes become UNITS of DefaultFile / DefaultFolder

**Status: PROPOSED by oopPO 2026-10-01, awaiting Tron's approval. No build is dispatched until he approves.**
**Amends:** [component-model.md](../component-model.md) (spec 12) rulings + items 2–3, [ucp.md](../ucp.md) T8. **Owner of this plan:** oopPO (spec). **Build:** oopExpert. **Gate:** oopTester. **DONE:** Tron.

## Tron's correction (verbatim, 2026-10-01)

> "you got the BrowserFile BrowserFolder and NodeJSFile NodeJSFolder slightly wrong. They where suposed to be the layer4 and layer2 additional UcpUnit classes in DefaultFIle/Folder and not seperate UcpComponents. also i did not specify the FileServer. also move it as a unit into the DefaultFolder...we will need a dedicated full blown HTTPS server with Router Ucpcomponents later. plan the integration migration next and keep updating the specs and specs index with the plans and add a section with future tasks into the spec index."

## Measured starting point (Web4MDA origin `f7838bf`, oopPO, 2026-10-01)

Seven component directories under `Components/com/ceruleanCircle/Web4MDA/`, each `latest/{model,src/<language>/EAM/layerN,test}`:

| Today | Its own component dir | Layer | Extends | TRON Feedback |
|---|---|---|---|---|
| `DefaultFile` (+ interface `File`, layer 3) | `DefaultFile/` | 2 | `UcpComponent<FileModel> implements File` | ok |
| `DefaultFolder` | `DefaultFolder/` | 2 | `UcpComponent<FileModel> implements Folder` | ok |
| `NodeJSFile` | **`NodeJSFile/`** — wrong | 2 | `DefaultFile` — ok | ok |
| `NodeJSFolder` | **`NodeJSFolder/`** — wrong | 2 | `DefaultFolder` — ok | ok |
| `BrowserFile` | **`BrowserFile/`** — wrong | 4 | `DefaultFile implements Process` — ok | ok |
| `BrowserFolder` | **`BrowserFolder/`** — wrong | 4 | `DefaultFolder implements Process` — ok | ok |
| `FileServer` (+ `FileServerModel`, layer 3) | **`FileServer/`** — never specified by Tron | 2 | `UcpComponent<FileServerModel>` | keep |

The spec wrote this shape (spec 12 items 2–3, ucp.md T8); the code followed the spec. The defect is in the spec first.

## Target

| Unit | Lives in component | Layer | Is |
|---|---|---|---|
| `NodeJSFile` | **DefaultFile** | 2 | a `UcpUnit` — Node.js async fs for a file |
| `BrowserFile` | **DefaultFile** | 4 | a `UcpUnit` implementing `Process` — the same file operations from a browser |
| `NodeJSFolder` | **DefaultFolder** | 2 | a `UcpUnit` — Node.js async fs for a folder |
| `BrowserFolder` | **DefaultFolder** | 4 | a `UcpUnit` implementing `Process` |
| `FileServer` (+ `FileServerModel`) | **DefaultFolder** | unchanged (2; model 3) | a `UcpUnit` — **interim**; the dedicated HTTPS server with Router UcpComponents replaces it later (index → Future tasks) |

`DefaultFile` and `DefaultFolder` stay the two UcpComponents. The other five classes stop being components: their own directories are **removed**, their model definitions, every generated language and their tests move into the owning component (`<Owner>/latest/model`, `<Owner>/latest/src/<language>/EAM/layerN`, `<Owner>/latest/test`). No empty component shell remains (same rule as the gen/ retirement, spec 12 inc 6 C4).

**How a component uses its platform units — oopPO default, Tron may overrule (FORK F1):** a unit is not a subclass of its component. `NodeJSFile` no longer `extends DefaultFile`; it `extends UcpUnit`. `DefaultFile` implements the `File` contract by **delegating to its platform unit** — composition, not inheritance: the component is the unit container (ucp.md), the platform unit is the strategy it holds. Which unit a component holds at runtime (Node vs browser) is chosen once at `init`, by construction, never by `if (browser)` branches inside operations. The alternative (units keep extending the contract class) contradicts "units, not separate components", because a subclass of a UcpComponent *is* a UcpComponent.

## Increments (oopPO ranks; each chunk sized by BLAST RADIUS — every test that scans what moves — and split before the GO)

1. **M1 — Node.js units.** `NodeJSFile` → unit of `DefaultFile`, `NodeJSFolder` → unit of `DefaultFolder`, both layer 2, `extends UcpUnit`; delegation (F1) wired for the Node runtime; their component dirs removed.
2. **M2 — Browser units.** `BrowserFile` / `BrowserFolder` → layer-4 units of `DefaultFile` / `DefaultFolder`, `extends UcpUnit implements Process`; their component dirs removed.
3. **M3 — FileServer as an interim unit.** `FileServer` + `FileServerModel` → units of `DefaultFolder`, layer unchanged; its component dir removed. **Every spec 12 AC3 security arm stays exactly as strict and green** (127.0.0.1 only, root jail, `..`/absolute/symlink refused, Host/Origin/Content-Type refusals, body cap). Moving a server must never weaken it.

Blast radius measured on `f7838bf`: 27 files outside the five dirs reference them (M1 `Catalog`/`Class`/`Graph`/`Layout`/`Sample`, M2 `OoshClass`/`PlantUmlClass`, M3 `Class`, `NpmPackage`, `OoshUnit`, `NodeShell`, `Process`, and the tests `ComponentModelInc1-3`, `Folder`, `MofLayoutAC5`, `TestFolder`, `TreeFileUnitInc1`). oopExpert re-measures before each GO.

## Acceptance criteria (each failable: seed → RED by its named reason → revert → GREEN; isolated clone; whole suite cold)

- **MA1 — no separate components.** A derived scan of `Components/` finds **no** component directory named `NodeJSFile`, `NodeJSFolder`, `BrowserFile`, `BrowserFolder` or `FileServer`. Seed: re-create one → RED.
- **MA2 — they are units, read from the MODEL.** Each of the five classes' model definition generalizes `UcpUnit` — **not** `UcpComponent`, `DefaultFile` or `DefaultFolder` — judged from the model, never by grepping source (oracle law). Seed: one generalizing `DefaultFile` → RED.
- **MA3 — owned by the right component.** The catalog/runtime unit set of `DefaultFile` contains exactly `NodeJSFile`, `BrowserFile` (+ its own classes); of `DefaultFolder` exactly `NodeJSFolder`, `BrowserFolder`, `FileServer`, `FileServerModel` (+ its own). Derived, not a hand list. Seed: a unit in the wrong owner → RED.
- **MA4 — layers hold.** Layer-2 units at `EAM/layer2`, layer-4 units at `EAM/layer4` and implementing `Process` (eamd-ucp.md rule). Seed: a browser unit at layer 2 → RED.
- **MA5 — behaviour preserved.** The spec 12 AC3 round trip (Browser round trip == NodeJS round trip) and **every AC3 hardening arm** pass unchanged against the moved `FileServer`. AC2 (`node:fs` only in `NodeJSFile` / `NodeJSFolder`) holds at their new paths, derived.
- **MA6 — nothing lost.** The catalog's derived class count is unchanged (owners move, classes do not); each moved class's generated output is identical except its path and import specifiers.

## Out of scope (index → Future tasks)

The dedicated HTTPS server with Router UcpComponents; copy-on-init; the Unit/scenario store; ONCE (inc-4).
