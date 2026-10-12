<!-- PLAN RECORD. Approved by Tron via Claude Code plan mode at 2026-09-29T11:11:40.179Z. Original location: /root/.claude/plans/toasty-knitting-token.md (that single plan file was OVERWRITTEN by each later plan, so this copy was RECOVERED verbatim from session transcript ~/.claude/projects/-var-dev-Workspaces-AI-Claude/1bae1524-edff-450c-9ed4-17f77511ea3e.jsonl line 10717, 2026-09-30, by oopPO). Kept as history: the spec is the authority; where they differ, the spec's later in-place amendments win. -->

> **SUPERSEDED IN PART 2026-09-30 (oopPO):** every layout path below of the form `Web4MDA/latest/<Namespace or Component>/…` is replaced by Tron's ruling that sub-components sit BESIDE the Version — `Web4MDA/<Namespace or Component>/…`, next to `Web4MDA/latest/` ([eamd-ucp.md](../eamd-ucp.md) rule 4, built 7a7304c). The package's OWN units stay in `Web4MDA/latest/src|test/`. This plan is kept as the approved history; the spec is the current rule.

# Plan: EAMD.ucp repository layout — Namespace, Folder, Version, UcpComponent folders (Web4MDA)

## Context

Tron (2026-09-29) found ~~`src/MOF/OoshUnit.ts`~~ *(dead when written — deleted 09-29 in 8ff6e1805, this line written after; OoshUnit moved to its component; struck 2026-10-12, oopPO, measured by oopTester's ARM7 under the strict rule (kept only if the path existed at a commit AFTER the line); the dated text is kept as record)* beside `src/AttributeModel.ts` and asked why. Measured answer: it is a **standards violation that escaped a gate hole**. `spec/mof.md:17` says `MOF/` holds ONLY `M3/M2/M1`, and every other class is a catalogued M1 class in `src/`. OoshUnit (`2cb2283`) was committed as "src/MOF tooling, not catalogued". The catalog gate (`test/MOF/M1/M1Catalog.test.ts:48-55`) reads `readdirSync('src')` non-recursively, so any loose `src/MOF/*.ts` passes unseen.

Tron: "we need to start to set standards". The standard is the **EAMD.ucp repository layout**. It was already the recorded direction (`spec/bootstrap.md:58-62`, 09-24: gen/ heads to `gen/EAMD.ucp/`), where "Namespaces · UcpComponentFolders · VersionFolders · Unit storage" were explicitly DEFERRED to their own spec. **This plan is that spec plus its increments.** Tron: "add it to the spec".

Tron's rulings (2026-09-29, via plan-mode questions):
- Root folder `Components` (as in the real tree). `/var/dev` is an outdated root: the preferred EAMD.ucp homes are the OS shared dirs (`/home/shared`, `/Users/Shared`), though any prefix is possible.
- Namespace segments are **nested** folders: `com/ceruleanCircle`.
- **Each class extending UcpComponent is a component folder**, and its units live inside it.
- Files are sorted by **EAM layer**:
  - layer2 = classes
  - layer3 = interfaces **and models** ("models belong to the interface")
  - layer5 = views
  - layer1/layer4 are unused for now.
- Path shape is `src/<lang>/EAM/layerN/`.
- The flat `gen/*` directories are **replaced in one go**, not phased.

## Target layout (under the repo root, always relative: bootstrap rule 8)

```
gen/EAMD.ucp/
  EAMD.ucp/Components/                         Folder
    com/                              Namespace
      ceruleanCircle/                 Namespace        (Namespace.declare('com.ceruleanCircle'))
        Web4MDA/                      Package (a UcpComponent folder containing UcpComponents)
          latest/                     Version (default; synonym for git HEAD)
            src/<lang>/EAM/layer3/    package-level units: shared interfaces + models (Unit, Tree, Container, ItemModel, …)
            test/<lang>/…
            Folder/latest/src/ts/EAM/layer2/DefaultFolder.class.ts   ← each UcpComponent class = its own component folder
            OoshUnit/latest/src/…                                    ← its own model(s) in …/EAM/layer3/
            …
  Scenarios/                          Folder (created; contents = the ONE store, still HELD — endgame iii)
```

- `<lang>` = today's `gen/` language directory names, unchanged: `ts`, `js`, `thinglish.ts`, `thinglish.js`, `puml`, `svg`, `mmd`, `oosh`.
- File names follow Thinglish convention 4 (`X.class.*` / `X.interface.*`) where the language already does so.

## Rules for the spec (`spec/eamd-ucp.md`, spec #10, owned by oopPO)

1. **A Folder has no path string.**
   - `path` and `breadcrumb` (an array of Folders, root → self) are **derived getters** that walk `parent` to the root.
   - `FileModel.path` (stored today; read by `UcpComponent.path`, `src/UcpComponent.ts:77`) is removed. A file's path is its folder's path plus its name.
2. **Namespace extends Folder.** One folder per dotted segment.
   - `static Namespace.declare('com.ceruleanCircle', under)` returns the leaf.
   - It is **idempotent**: it reuses an existing child by name (check-before-create), never duplicates.
   - `namespace` (the dotted string) is derived from the breadcrumb.
   - This honours ONCE 4.3.0's `Namespace.declare` (dotted name derived from path, version folder as a segment; `spec/once.md:11`).
3. **Version extends Namespace**, living inside a UcpComponent folder.
   - The default name is `latest`, a synonym for git HEAD.
   - Tagged semver siblings (`1.0.0`, `2.4.5`) and branch or commit-hash versions are allowed by the model. Generating them is DEFERRED; nothing reads git today.
4. **UcpComponent is a Folder** (already `implements Folder`).
   - Its content is `<Version>/{src,test}/<lang>/EAM/layerN/<file>`.
   - **Package** is a UcpComponent whose children are UcpComponents (already `Container<UcpComponent>`). Each nested component again has its own `latest`.
5. **Layer is derived from the ClassModel, never hand-listed:**
   - interface or model → layer3
   - implements `View` → layer5
   - other class → layer2
6. **Component grouping is derived:**
   - A class extending UcpComponent → its own component folder.
   - Its model(s) (what its `defaultModel()` returns) and interfaces only it realises → units inside it.
   - Shared interfaces and models → units of the Package.
7. **The EAMD.ucp root is findable, not assumed.**
   - Generation writes `<repo>/gen/EAMD.ucp`.
   - An *external* EAMD.ucp is searched for in the OS shared dirs (`/home/shared`, `/Users/Shared`, …; `/var/dev` superseded). That list belongs to ONE class as a structural exemption to bootstrap rule 8. **The lookup is DEFERRED.**
8. **No loose file under `src/MOF/`.**
   - Only `M1/M2/M3` sit there. Every other `src/**/*.ts` is catalogued.
   - The catalog gate scans recursively and REDs a loose `src/MOF/*.ts`.

**Amend in place:**
- `bootstrap.md:58-62` (deferral resolved → points to spec #10)
- `once.md:11` (`/var/dev` marked an outdated root)
- `mof.md:17` (cross-reference)
- `index.md` (add row 10)

## Increments (oopExpert builds; oopTester gates, failable both ways; Tron rules DONE)

| # | What | Critical files |
|---|---|---|
| 0 | **Spec** `spec/eamd-ucp.md` + in-place amendments. Run the doc gates BEFORE push (my law, `6a12c215`). | `spec/*.md` (oopPO) |
| 1 | **Standards fix:** move OoshUnit to `src/` and catalogue it; make the catalog gate recursive (seed a loose `src/MOF/X.ts` → RED). | ~~`src/MOF/OoshUnit.ts`~~ *(dead when written — see line 9; struck 2026-10-12, oopPO)*, `src/MOF/M1/M1Catalog.ts`, `test/MOF/M1/M1Catalog.test.ts:48-55` |
| 2 | **Folder model:** derived `path`/`breadcrumb` (drop `FileModel.path`); `Namespace` + `Namespace.declare`; `Version` (`latest`). All catalogued Thinglish classes. | `src/Folder.ts`, `src/File.ts`, `src/FileModel.ts`, `src/UcpComponent.ts`, `src/DefaultFolder.ts`, `src/DefaultFile.ts`, new `src/Namespace.ts`, `src/Version.ts`, `src/Package.ts` |
| 3 | **Generate into the layout, replacing the flat dirs in one go.** Details below. | `src/MOF/M1/M1Catalog.ts:63-66`, `src/MOF/M1/M1Class.ts:43-49`, `src/MOF/M1/M1Graph.ts`, `src/MOF/M1/M1Sample.ts`, `src/MOF/M2/M2OoshClass.ts:118-132,271`, `src/Web4MDA.ts:79-99`; tests: `M1Catalog.test.ts:77-133`, `Pipeline.test.ts`, `M1Graph*.test.ts`, `M1Sample.test.ts`, `M2OoshGate.test.ts`, `ModelJson.test.ts:115`, `ModelStyle.test.ts:54`, `Folder.test.ts:145`, `Node22.test.ts:37-70` |
| 4 | DEFERRED, spec'd only: version from branch/hash/tag; external EAMD.ucp lookup; Scenarios contents (held store); generated `test/` contents (tests are not units yet, so `test/<lang>/` is created per layout and stays empty); M3/M2/M1 as components (MOF machinery is not catalogued). | — |

**Increment 3 in detail:**
- Build the Folder tree (`EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/…`) as objects.
- Every writer asks a Folder for its derived `path`. No `${root}/ts` string concatenation.
- Layer and grouping are derived from the catalog.
- Delete `gen/{ts,js,thinglish.*,puml,svg,mmd,oosh,sample}`.
- Repoint every path-hardcoding test in the same commit.
- `Web4MDA.targets` (`src/Web4MDA.ts:97`) is derived from the tree.
- `src/` stays flat. The reproduce gate compares `src/X.ts` with the generated TS **at its layout path**.

**Reuse:**
- `Folder`, `Container<T>`, `Tree`, `UcpComponent implements Folder`, `Package implements Container<UcpComponent>`, `DefaultFolder`, `DefaultFile`.
- `RelationshipModel` parent/children ends (`M1Catalog.ts:1296-1313, 1528-1545`).
- `NodeShell.packageRoot()` for the repo root (`src/NodeShell.ts:28`).
- M2 `directory`/`extensionOf` for `<lang>` and file names.

**Team and health (Tron's hold rule):**
- oopExpert (30, fresh) builds 1 → 3.
- oopTester (75) is rewound BEFORE gating increment 3, which is heavy. Trainer (~57, reread-confirmed) drives: ranked **oopTester first**, and the order is sent when plan mode ends.
- One increment at a time, each verified by oopPO on an isolated clone.

## Verification

- Increments 1–3: full suite on an **isolated clone of the exact sha** (never the shared tree).
  - Every new gate is proven failable by seeding.
  - Report CHECKED/SKIPPED/TOTAL where a gate scans.
- Increment 1: a seeded "src/MOF/Loose.ts" *(a named SEED path, deliberately non-existent — quoted, not a repo citation; re-quoted 2026-10-12, oopPO)* → catalog gate RED; revert → GREEN.
- Increment 2: moving a folder under a new parent changes every descendant's derived `path` and `breadcrumb`; `Namespace.declare` twice → one chain; no class stores a path string (catalog attribute scan).
- Increment 3:
  - `npm start` from a cold clone produces exactly `gen/EAMD.ucp/…` with no flat language dirs left.
  - Every generated file's location equals the rule-5/6 derivation (a derived, not hand-listed, expected set).
  - The committed `gen/` equals pipeline output (`Pipeline.test.ts`).
  - `npm test` stays cold-green (AC19).
- Tron rules DONE per increment.
