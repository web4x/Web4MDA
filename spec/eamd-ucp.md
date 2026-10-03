# EAMD.ucp — the repository layout (Namespaces · UcpComponent folders · Version folders)

> **`gen/` RETIRED 2026-09-30 at `8bbf43c` (spec 12 inc 6, Tron ruling (a), oopPO):** every generated target now lives in its component at <Owner>/latest/src/<language> (ts, js, thinglish.ts, thinglish.js, puml, svg, mmd, oosh, sample); `gen/EAMD.ucp` is deleted. Read every `gen/` reference below as that component-home path; references kept as history, normative lines marked in place.


**Plans that changed this spec** (git-tracked, recovered verbatim; the spec wins where they differ): [spec 10 plan (2026-09-29)](plans/2026-09-29-spec10-eamd-ucp.md) · [Tree/File/Unit plan (2026-09-30)](plans/2026-09-30-tree-treenode-unit.md)

*Spec 10 — the spec [bootstrap.md](bootstrap.md) deferred on 2026-09-24 ("Namespaces · UcpComponentFolders · VersionFolders · Unit storage … to big for one plan"). Owner: oopPO. oopExpert implements, oopTester gates, Tron rules DONE.*

## Tron's directive (verbatim, 2026-09-29)

> "why are some files there and one in MOF. we need to start to set standards. … We need to introduce Namspace and Namspace.declare. A Namespace is a Folder. in the gen folder we want to create a Web4 main folder EAMD.ucp. in it the Folders "Component" and "Scenarios". in the Component folder the Namespaces: "com.ceruleanCircle" and in it the Web4MDA package. a package is also a UcpComponent containintg more UcpComponents. each UcpComponent is a Folder. we need to introduce a Version which is a namespace inside the UcpComponent. so "com.ceruleanCircle.Web4MDA.<version>" where version is the checked out branch or git commit hash or version tag. the default <version> is "latest" which is a synonym to git HEAD. there might be diffrent taged semantic version namespaces next to "latest" like "1.0.0" or "2.4.5" just as examples. Folders dont have a path string, but path getters that traverse the parent folders till root and return the path string or Breadcrumb as and array of folders. Some of the Folders may be UcpComponents, Version namespaces or simple Folders. a UcpComponent folder contains a "src" and a "test" folder which contain the language name folders like "ts", "js", "puml", "thinglish" folders like in gen and then the files inside. each UcpComponent is again its own UcpComponent subfolder with a "latest" version. the files mus comply this EAMD.ucp repository layout. … add it to the spec"

**Tron's rulings on the open points (2026-09-29, answered in oopPO's plan):**
- The top folder is `Components`, as in the real tree. `/var/dev` is an **outdated** root: an EAMD.ucp is best looked for in the OS shared directory (`/home/shared`, `/Users/Shared`, or the OS equivalent), though it may sit under any prefix.
- Namespace segments are **nested** folders: `com.ceruleanCircle` → `com/ceruleanCircle/`.
- Every class that extends `UcpComponent` is its own component folder; its units live inside it.
- Files are sorted by **EAM layer**, as `latest/src/<lang>/EAM/layerN/`. The layers are:
  - **layer1**: ONCE, the base infrastructure.
  - **layer2**: classes.
  - **layer3**: interfaces **and models** ("models are belonging to the interface").
  - **layer4**: Processes, the classes that orchestrate interfaces.
  - **layer5**: views.
- The flat ~~`gen/*`~~ **[retired 2026-09-30, `8bbf43c`]** language directories were **replaced in one go**, not phased.

## Why now — the defect that made the standard necessary

`EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/OoshUnit/latest/src/ts/EAM/layer2/OoshUnit.ts` sits loose under `MOF/`, uncatalogued. That contradicts [mof.md](mof.md) §17 (`MOF/` holds ONLY `M3/`, `M2/`, `M1/`; every other class is a catalogued M1 class in ~~`src/`~~ **[now: its own component's `latest/src/`]**). It escaped because the catalog gate reads ~~`src/`~~ **[now: the component tree]** **non-recursively**, so a gate hole let a standard lapse. This spec states the standard and closes the hole (AC1).

## The layout

```
(repository root)/
  EAMD.ucp/Components/                       Folder
    com/                            Namespace
      ceruleanCircle/               Namespace      ← Namespace.declare('com.ceruleanCircle')
        Web4MDA/                    Package        ← a UcpComponent folder: its Versions + its sub-components, side by side
          latest/                   Version        ← default; synonym for git HEAD
            src/<lang>/EAM/layerN/  the package's own units (shared interfaces + models → layer3)
            test/                   the tests, FLAT (measured: 81 flat files; nested only fixtures)
          <Component>/              UcpComponent   ← each class extending UcpComponent — BESIDE the Version (Tron 2026-09-30)
            latest/                 Version        ← versioned independently of the Package
              src/<lang>/EAM/layerN/<Name>.<kind>.<ext>
              test/                   <Name>.test.ts — flat, beside src/
  Scenarios/                        Folder         ← ~~the scenario store; contents HELD (see Out of scope)~~ **2026-10-01 (Tron, spec 13): `Scenario/` (singular) with `Index/` (the ONE store, `<c1>/…/<c5>/<uuid>.scenario.json`) and `type/` (namespace reflection, speakable `ln` links into Index) — and `EAMD.ucp/` becomes a REAL folder at the repo root, holding `EAMD.ucp/Components/` — [scenario.md](scenario.md)**
```

`<lang>` keeps today's generated language directory names unchanged: `ts`, `js`, `thinglish.ts`, `thinglish.js`, `puml`, `svg`, `mmd`, `oosh`. File names keep each language's existing rule ([thinglish.md](thinglish.md) convention 4: `X.class.*` / `X.interface.*`).

## Rules

1. **A Folder has no path string.** `path` (a string) and `breadcrumb` (an array of Folders, root → self) are **derived getters** that walk `parent` up to the root. No model stores a path. A file's path is its folder's path plus its own name. `FileModel.path` is removed, and `UcpComponent.path` becomes derived. **No model stores a path under ANY name** — not `path`, not `filePath`, not smuggled into `description` or any other field (oopTester's inc-2 gate, 2026-09-29). **A root's path is its own name** — paths are relative to the tree's root, never absolute (ruled 2026-09-29, inc 2 flag 5).
2. **Namespace is a Folder** — one Namespace per dotted segment. `static Namespace.declare(dotted, under)` — **`under` is REQUIRED**: there is no global root or registry (that would be a second namespace store through the back door; ruled 2026-09-29, inc 2 flag 2) — returns the leaf Namespace. **Names are unique per parent regardless of kind** — on disk a folder has one entry per name, so a same-named child is REUSED if it is a Namespace and is a NAMED ERROR if it is anything else; never a second sibling. A missing `under` is a named error too, never a raw TypeError and is **idempotent**: an existing child of the same name is reused, never duplicated (check-before-create). `namespace` (the dotted string) is derived from the breadcrumb: the segments BELOW `Components`, down to and including the Version, of every namespace-bearing kind — Namespace, UcpComponent (Package included), Version — skipping plain Folders. So `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest` derives **`com.ceruleanCircle.Web4MDA.latest`**, exactly Tron's `com.ceruleanCircle.Web4MDA.<version>`. Namespace is implemented by extending `DefaultFolder` — the concrete Folder — so it IS a Folder without re-implementing UcpComponent (inc 2 flag 1). This honours real ONCE 4.3.0, whose `Namespace.declare` derives the dotted name from the path with the version folder as a segment ([once.md](once.md)).
3. **Version is a Namespace inside a UcpComponent folder.** Its default name is `latest`, a synonym for git HEAD. The model admits siblings named after a semver tag (`1.0.0`, `2.4.5`), a branch or a commit hash. Only `latest` is generated now. **`latest` is created on demand and idempotently** (`Version.latest(component)`), never automatically: a Version is itself a component, so auto-creating `latest` would recurse (`latest/latest/…`; inc 2 flag 3). `Version.latest` over an existing non-Version child named `latest` is a named error — one `latest` per component, whatever tried to create it. A **tag is ONE segment**: `Version.named('1.0.0')` is a single folder `1.0.0`, never split into `1/0/0` (inc 2 flag 4 — a real bug caught).
4. **A UcpComponent is a Folder** (it already `implements Folder`). Its content is `<Version>/{src,test}/<lang>/EAM/layerN/<file>`. A **Package** is a UcpComponent whose children are UcpComponents (~~it already binds `Container<UcpComponent>`~~ **via Tree's child parameter — `Container` retired 2026-09-30, [ucp.md](ucp.md) T1/T6**). A UcpComponent's children are **UcpUnits** (T6). Every nested component again has its own `latest`. **RULED by Tron 2026-09-30: a Package's sub-components live BESIDE its Version, not inside it** — `Web4MDA/<Component>/latest/` next to `Web4MDA/latest/`; they are direct children of the Package and are versioned independently of it. So a Package's `children` are its Versions AND its sub-components, never a filtered subset (ucp.md T6).
5. **The layer is derived from the ClassModel, never from a hand list:**
   - interface or model → **layer3**
   - a class that implements `View` → **layer5**
   - any other class → **layer2**

   - a class that implements `Process` → **layer4** (RULED 2026-09-30 by oopPO when the first such class arrived — spec 12 inc 3 `BrowserFile`/`BrowserFolder`, which [component-model.md](component-model.md) item 3 already places at layer4; `Process` is a Thinglish interface, mirroring `View` → layer5. Overrulable by Tron. **OPEN for Tron:** whether `FileServer` is a Process too — until he rules it stays layer2, never guessed.)

   **layer1** (ONCE, infrastructure) is defined, but no class in this repository is one yet; its derivation marker is specified when the first such class arrives. Until then, a class is never *guessed* into that layer. ~~**layer4** … marker is specified when the first such class arrives~~ — specified above.
6. **Component grouping is derived.**
   - A class extending `UcpComponent` → its own component folder.
   - That component's models (what its `defaultModel()` returns), and interfaces realised only by it → units inside that folder.
   - Interfaces and models shared by several components → units of the Package.
   - **A model held by exactly ONE non-model class lives where that class lives** — also when the holder is itself only a unit, not a component folder (e.g. `FileServerModel` with its holder `FileServer`, a unit of `DefaultFolder`). Derived, never stated: *added 2026-10-03 by oopPO from oopExpert's measurement* — `FileServerModel` carried a role-less `containedBy DefaultFolder` that duplicated its holder's own placement fact; as a Thinglish interface it had no header to carry it. The duplicate is deleted and placement derived; proven ZERO layout change over ALL models. A model with several holders keeps the rule above.
   - **An ABSTRACT class is never a component folder** (clarified 2026-09-29 by oopPO from oopExpert's measured code rule `M1Layout.isComponent`, introduced abeefea; the spec was silent): a folder holds something instantiable, and an abstract class has no instances — it is a shared base (e.g. `M3Element`, extended by `M3Class`, `M3Attribute`, `M3Method`, `M3Relationship`), so like a shared interface or model it is a **unit of the enclosing Package**. Classes that are not TypeScript-abstract (e.g. the `M2Abstract*` family) keep their own folders. Tron may overrule.
7. **The root is found, not assumed.** Generation writes `<repository root>/EAMD.ucp` (bootstrap rule 8: always relative to the repository, no absolute path literal in any component's `latest/src/`). Looking for an *external* EAMD.ucp in the OS shared directories is a **structural exemption** owned by exactly one class — and it is **deferred**.
8. **Import specifiers are derived from the layout.** Once classes sit in different folders, a generated file's import of another class is the RELATIVE path from the importing file's folder to the imported file — computed from the Folder tree (both breadcrumbs), never concatenated, never hand-written. (Hazard raised by oopExpert before increment 3; without it the generated JS stops executing.) **`ImportModel.from` is today a STORED relative path** (91 in the catalog, found by oopTester 2026-09-29): increment 3 replaces it by a reference to the imported CLASS, the specifier derived per this rule. **The value scan walks the catalog's REAL unit data, nested** — never only defaults — and every exception is a NAMED, COUNTED, ASSERTED-exercised allowance, never a silent skip: web URLs (`http`/`https` only — a `file:` URL is a filesystem path and is never allowed), npm manifest file fields (`main`, `types`, `startCommand`, `testCommand` — npm's contract), method bodies (code). Plain structural folders are identified by EXACT class, never by inheritance, so a future component built on `DefaultFolder` still counts in the namespace.
9. **No loose file under ~~`src/MOF/`~~ **[now: any component's MOF tree]**.** (**One named exception since 2026-09-29, Tron: `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts` stays uncatalogued — it cannot catalogue itself; see [mof-self.md](mof-self.md) "the M1Catalog exemption"; imports of it render from its fixed layout location.**) Only `M1/`, `M2/`, `M3/` sit there. Every other ~~`src/**/*.ts`~~ **[now: class file under any component's `latest/src/**/*.ts`]** is a catalogued M1 class — **and since 2026-09-29 the MOF classes too** ([mof-self.md](mof-self.md): catalogued, reproduced, laid out under ~~`Web4MDA/latest/MOF/<Mx>/<Component>/latest/`~~ **[now: `Web4MDA/MOF/<Mx>/<Component>/latest/` — beside the Version, 2026-09-30]**).

## Acceptance criteria (all failable: seed → RED → revert → GREEN, on an isolated clone of the named sha)

- **AC1 — the gate hole is closed.** The catalog gate scans ~~`src/`~~ **[now: the component tree]** recursively, exempting ~~only `src/MOF/M1|M2|M3`~~ **exactly ONE file, `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts` (AMENDED 2026-09-29: spec 11 inc 3 catalogued and reproduces M3, M1 and M2 — `bdc2a66`; the catalog cannot catalogue itself, so it is PLACED at its fixed layout location instead, Tron ruling `d2cf919`). A second uncatalogued ~~`src/MOF`~~ **[now: MOF-component]** file → RED, one arm per level.** Seed a loose ~~`src/MOF/Loose.ts`~~ **[now: `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/Loose/latest/src/ts/EAM/layer2/Loose.ts`]** → RED. OoshUnit lives in ~~`src/`~~ **[now: its own component's `latest/src/`]** and is catalogued.
- **AC2 — paths are derived.** No model stores a path: a catalog attribute scan matching `/path/i` anywhere in a name (seed `filePath` → RED), and no field carries a path value. Re-parenting a folder changes the `path` and `breadcrumb` of every descendant, **observed BEFORE and AFTER the move** — a memoized path must RED (a read-only-after test is hollow; found by oopTester 2026-09-29). Failability is proven against the REAL classes, not a test-local subclass that only proves the comparator.
- **AC3 — Namespace.declare is idempotent and nested.** `declare('com.ceruleanCircle', under)` twice → one `com` → one `ceruleanCircle`. The derived `namespace` is `com.ceruleanCircle`, and for a component's version it is `com.ceruleanCircle.Web4MDA.latest`. A same-named non-Namespace sibling → named error, never a duplicate; a missing `under` → named error.
- **AC4 — Version.** `Version.latest(component)` is idempotent: however often it is called, the component holds exactly one `latest`; every component in the GENERATED tree has exactly one (increment 3 calls it). A semver tag stays one segment.
- **AC5 — the tree is the only writer's address.** Every generated file is written to its Folder's derived `path`. No generator concatenates ~~`gen/<lang>`~~ **[now: `<Owner>/latest/src/<lang>`]** or any other layout string. **Honest mechanism (corrected 2026-09-29 on oopTester's gate):** AC5 is a hand-listed REGEX of known writer shapes, not a derived scan — a novel writer shape (`[root,'ts'].join('/')`) passes it. The AUTHORITATIVE gate for this hazard is **AC7**, which runs the real pipeline and asserts ~~`gen/` holds only `EAMD.ucp`~~ **[now: no top-level `gen` directory exists in the repository any more, retired 2026-09-30]** — scanning the hazard, not the actors.
- **AC6 — layout conformance.** The set of generated file locations equals the set derived from rules 4–6 for every catalogued class. The expectation is derived, never hand-listed. Report CHECKED/SKIPPED/TOTAL.
- **AC7 — replaced, not doubled.** After `npm start` ~~no flat `gen/{ **[`gen/` RETIRED at 8bbf43c — this criterion now reads on the component-home paths <Owner>/latest/src/<language>]**ts,js,thinglish.ts,thinglish.js,puml,svg,mmd,oosh,sample}` remains~~ **[now: no flat top-level `gen` directory (`{ts,js,thinglish.ts,thinglish.js,puml,svg,mmd,oosh,sample}`) exists — `gen` was RETIRED 2026-09-30 at `8bbf43c`; every generated language lives at `<Owner>/latest/src/<language>/…` instead]**. ~~The committed `gen/` equals pipeline output.~~ **[now: the committed component tree equals pipeline output.]** ~~`src/X.ts`~~ **[now: each component's hand-written `latest/src/ts/<Name>.ts`]** still equals the generated TypeScript at its layout path **modulo import specifiers** — both sides normalised to the imported NAME, because ~~`src/` is flat and the layout is not~~ **[now: the hand-written TS sits flat in its own component and the generated layout nests by EAM layer]** (rule 8). Normalising must not hide a broken path, so a separate arm proves **every generated import resolves to an existing layout file** and the generated layout JS **executes** (seed a wrong specifier → RED).
- **AC8 — nothing else broke.** Full suite green on an isolated clone. Cold `npm test` still green ([bootstrap.md](bootstrap.md) AC19).

## Increments (ranked by oopPO; one at a time)

0. This spec, plus the in-place amendments ([bootstrap.md](bootstrap.md) deferral → here; [once.md](once.md) `/var/dev` outdated; [mof.md](mof.md) cross-reference; [index.md](index.md) row 10).
1. Standards fix — AC1.
2. The folder model: `Namespace`, `Namespace.declare`, `Version`, derived `path` and `breadcrumb` — AC2–AC4.
3. Generation into the layout, replacing the flat directories and repointing every path-hardcoding test in the same commit — AC5–AC8.

## Increment 3 — rulings on record (oopPO, 2026-09-29, on fa4b423)

- **D1 — component folders are stand-ins (ACCEPTED, RESIDUAL).** A component's folder is currently a `Package` object named after the class, not the component itself, because 2 of the 11 concrete components (`RadicalOopGate`, `OoshUnit`) declare **no model class** and so cannot carry their own name. The gap is in those two components: every UcpComponent has a model (radical-oop §3). **Follow-up:** FIRST pin it — a derived arm asserting the model-less components are exactly `[OoshUnit, RadicalOopGate]`, so a third losing its model cannot be silently absorbed by the stand-in — THEN give the two their model classes (the arm then asserts none), and component folders become the real component kind.
- **Disclosed residuals (oopTester, fa4b423):** the AC6 oracle and `M1Layout` share spec constants (base path, the 7-language list, the package name) — a wrong constant in both would agree; AC7's resolve arm scans static `from './…'` specifiers only (dynamic `import()` unscanned) — the execute arm backstops it; AC6 compares ~~COMMITTED `gen/`~~ **[now: the COMMITTED component tree]** — generator errors reach it via the Pipeline gate.
- **D2** — the package's own class (`Web4MDA`) is a unit of the package's own `src`, never `Web4MDA/latest/Web4MDA/latest`.
- **D3** — package-level diagrams → `latest/src/puml|svg` (no layer, they are not a class); the M0 sample → `latest/test/sample`; OOSH scripts → `latest/src/oosh/EAM/layer2`.
- **D4** — initializer code may carry path-like literals only as host URLs (inside the URL allowance).
- **D5** — empty folders (~~`test/<lang>/EAM/…`~~ **[now: `latest/test/<lang>/EAM/…`]**, `Scenarios/`) exist in the MODEL, not on disk: git cannot carry an empty directory, so a folder materialises when it first holds a unit. **AMENDED 2026-10-01 (spec 13):** `EAMD.ucp/Scenario/Index` and `Scenario/type` are created on disk now (tracked by a minimal marker each until they hold units) — the store is no longer held.

## Out of scope (named so nobody starts it by accident)

- Generating versions other than `latest` (reading a branch, hash or tag from git — nothing reads git today).
- The external EAMD.ucp lookup in the OS shared directories.
- ~~The contents of `Scenarios/` — that is the ONE scenario store, still **held** for Tron.~~ **Released 2026-10-01 → [scenario.md](scenario.md) (spec 13).**
- Generated contents of each component's `latest/test/` — tests are not units yet, so `latest/test/<lang>/…` exists per the layout and stays empty.
- ~~The MOF machinery (`M1/`, `M2/`, `M3/`) as components — it is not catalogued.~~ **Now IN scope: [mof-self.md](mof-self.md), spec 11.**
- layer1 and layer4 membership (no such classes yet).
