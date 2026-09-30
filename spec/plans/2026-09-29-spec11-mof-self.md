<!-- PLAN RECORD. Approved by Tron via Claude Code plan mode at 2026-09-29T13:48:05.902Z. Original location: /root/.claude/plans/toasty-knitting-token.md (that single plan file was OVERWRITTEN by each later plan, so this copy was RECOVERED verbatim from session transcript ~/.claude/projects/-var-dev-Workspaces-AI-Claude/1bae1524-edff-450c-9ed4-17f77511ea3e.jsonl line 12299, 2026-09-30, by oopPO). Kept as history: the spec is the authority; where they differ, the spec's later in-place amendments win. -->

> **SUPERSEDED IN PART 2026-09-30 (oopPO):** every layout path below of the form `Web4MDA/latest/<Namespace or Component>/…` is replaced by Tron's ruling that sub-components sit BESIDE the Version — `Web4MDA/<Namespace or Component>/…`, next to `Web4MDA/latest/` ([eamd-ucp.md](../eamd-ucp.md) rule 4, built 7a7304c). The package's OWN units stay in `Web4MDA/latest/src|test/`. This plan is kept as the approved history; the spec is the current rule.

# Plan: the self-describing MOF — MOF classes as catalogued UcpComponents under Web4MDA/latest/MOF/Mx/, no factories, generated MOF diagrams (Web4MDA)

## Context

Tron, 2026-09-29, verbatim:
- "the MOF classes are UcpComponents and must be reflected in …/Web4MDA/latest/MOF/…"
- He wants a diagram of `M2AbstractClass` → `M2TypescriptClass` → `M2ES2020Class` → `UcpComponent<ClassModel>`, and then **"a diagramm fo the whole MOF machinery"**.
- "the static create is basically a constructor() .init() and there should be no arbitary factories other than the new x.init(modelJSON) like in the catalog."
- "they also need to be in the correct EAMD.ucp/Component structure under the Web4MDA/MOF/Mx/Component/latest structure. plan that."

This releases what `spec/mof.md:76` calls **B — the self-describing MDA**, whose build was **held for Tron's program-level word**. It is released for the MOF classes only. The store (iii) stays held.

**Measured (oopPO explorers, HEAD 7d73cb3):**
- **26 MOF classes:** M1 5, M2 16, M3 5. All descend from `UcpComponent`, and none is catalogued.
  - The catalog gate exempts `MOF/M1|M2|M3` (`test/MOF/M1/M1Catalog.test.ts:43-50`).
  - `spec/eamd-ucp.md:98` lists them as out of scope.
- **15 `static create()` wrappers** in `src/MOF/M2`, each `return new M3Class().init().instantiate(M2X)`.
  - They have ~100 callers across src and test.
  - `M3Element.instantiate` (`src/MOF/M3/M3Element.ts:22`) has 21 callers.
  - The top-level `type Instantiable<T>` (`M3Element.ts:5`) is a type outside a class.
- **6 MOF classes statically import `node:`:** `M1Catalog`, `M1Class`, `M1Graph`, `M1Sample` (fs), `M2OoshClass` (fs + crypto), `M2PlantUmlClass` (fs). A catalogued class must be browser-clean (`spec/bootstrap.md:27` rule 3, AC4).
- **The catalog is hand-written** (`src/MOF/M1/M1Catalog.ts`, 4197 lines, ~41 classes). No producer parses `src/` (`spec/mof.md:52`). The TypeScript reader `M2TypescriptClass.parseDeclaration` (`M2TypescriptClass.ts:35`) exists and is used by gates only.
- **`M1Layout` has no nesting.** Components sit directly under `Web4MDA/latest` (`M1Layout.ts:61-68, 155-170`). The only `Namespace.declare` is `'com.ceruleanCircle'`, and the layout oracle assumes no nesting (`M1Layout.test.ts:61`).
- **Diagrams are generated from catalog ClassModels only** (`M1Graph.fromModel`, `M1Graph.ts:29`; `focus(centre)`, `:39-51`, always includes the interface family). So an MOF diagram requires MOF models.

**Provenance of the rulings (2026-09-29).** The FIRST answers were presumed forged: oopTester's `send.raw` text + Enter landed in the open dialog, and all four returned oopPO's recommended first options within seconds. They were **re-asked with a SAFE-DEFAULT first option ("Not decided yet")**, so a stray `1`+Enter records no decision. Tron then chose **option 2 in all four**, a deliberate navigation, and the same substance as before. **Confirmed rulings:**
- **(1)** MOF catalog entries come from a **one-time reader import**. After that the catalog is the source and `src/MOF` is **reproduced**.
- **(2)** `M3Element.instantiate` is **removed too**. The "instance of M3" relation lives in the **model**, not in a construction call.
- **(3)** The 6 `node:` importers go behind **dynamic imports**, like `OoshUnit` (`src/OoshUnit.ts:63,71`).
- **(4)** `MOF` and `M1`/`M2`/`M3` are **Namespaces**: `Web4MDA/latest/MOF/M2/M2AbstractClass/latest/src/<lang>/EAM/layerN/…`, with dotted name `com.ceruleanCircle.Web4MDA.latest.MOF.M2.M2AbstractClass.latest`.

## Standards set by this plan (spec, oopPO-owned)

1. **The only construction is `new X().init(modelJSON)`.** There is no `static create()`, no `instantiate()`, and no other factory, anywhere in `src/`.
   - This **supersedes, struck in place**, the 2026-09-14 "M2 uses M3 to instantiate itself / every M2 class gets `static create()`" at `spec/howto-mda.md:65`, `spec/radical-oop.md:241,250` and `spec/mof.md:22`.
   - The other half of that ruling **stays**: M3 imports nothing from M2.
2. **"M2X is an instance of M3Class" is a model fact:** a `RelationshipModel` of a new kind `instanceOf`, from the M2 class to its M3 element. Diagrams draw it, and nothing constructs through it.
3. **Every `src/**/*.ts` class is catalogued and reproduced, MOF included.** The catalog-gate exemption for `MOF/M1|M2|M3` is removed. `spec/eamd-ucp.md` rule 9 and `:98` are amended.
4. **No catalogued class has a static `node:` import.** AC4 is widened from `Web4MDA.ts` to all of `src/`, MOF included. Node capability goes through a dynamic import inside an async method.
5. **A class's namespace is a model field, never a path read at runtime.** `ClassModel` gains `namespace` (e.g. `'MOF.M2'`, default `''`), and the reader fills it from the source location **once**, at migration. `M1Layout` places the component folder under `Namespace.declare(namespace, packageLatest)`.
6. **The reader is a one-time migration, never a producer.** After increment 3 the catalog is the source, and the existing no-scan-of-src rule (`mof.md:52`) keeps holding for every producer.

## Increments (oopExpert builds, oopTester gates each failable, oopPO verifies on an isolated clone, Tron rules DONE)

| # | What | Critical files | Gate (failable) |
|---|---|---|---|
| 0 | **Spec:** standards 1–6. Amend mof.md §B (released for MOF, store still held), eamd-ucp.md (MOF namespaces, out-of-scope line), and strike the 09-14 create/instantiate text in place. Doc gates run before the push. | `spec/*.md` (oopPO) | Spec.test green before push |
| 1 | **Factory removal.** Delete the 15 `static create()`, `M3Element.instantiate` and `type Instantiable`. Rewrite ~100 callers to `new M2X().init(model?)`. Retire the "each M2 file imports M3 once" gate (`M3Class.test.ts:32-40`); keep "M3 imports nothing from M2". | `src/MOF/M2/*.ts`, `src/MOF/M3/M3Element.ts`, `src/MOF/M1/M1Catalog.ts:50-55`, tests | derived scan: no `static create(` / `.instantiate(` in src → seed one → RED |
| 2 | **Browser-purity for MOF.** Move the 6 static `node:` imports to dynamic imports in async methods, and let their callers await. | `M1Catalog.ts:1`, `M1Class.ts:1`, `M1Graph.ts:1`, `M1Sample.ts:1`, `M2OoshClass.ts:1-2`, `M2PlantUmlClass.ts:1` | widened AC4: no static `node:` in any `src/**/*.ts` → seed → RED; cold `npm test` green |
| 3 | **One-time reader import + self-reproduction.** Read src/MOF once into committed catalog entries, then src/MOF becomes reproduced. Details below. | `src/MOF/M2/M2TypescriptClass.ts:35`, `src/MOF/M1/M1Catalog.ts`, `src/ClassModel.ts`, `src/RelationshipModel.ts`, `test/MOF/M1/M1Catalog.test.ts:37-50` | catalog == src (recursive); generated TS == src/MOF modulo imports; producers do not scan src |
| 4 | **MOF diagrams, generated from the model.** Details below. | `src/MOF/M1/M1Graph.ts:39-126` | diagram nodes == catalogued MOF classes (derived); `instanceOf` edges == the model's; the M2AbstractClass focus shows the exact chain |
| 5 | **Layout: `Web4MDA/latest/MOF/Mx/<Component>/latest/…`.** Details below. | `src/MOF/M1/M1Layout.ts:53-68, 155-175`, `test/MOF/M1/M1Layout.test.ts:20-65` | AC6 with nesting (derived); dotted name `…Web4MDA.latest.MOF.M2.M2AbstractClass.latest`; AC7 still only `EAMD.ucp` |

**Increment 3 in detail:**
- Run `M2TypescriptClass`'s reader over `src/MOF/**` **once**, producing ClassModels that are committed into the catalog.
  - `namespace` is filled from the source subpath.
  - An `instanceOf` relationship to the M3 element is added per M2 class.
- **Where the reader cannot represent a construct, the metamodel grows.** It never approximates, and the reproduce gate is the judge.
- Remove the catalog-gate exemption.
- `src/MOF/**` is now **reproduced by the generator**. Catalog size is flagged: +26 entries (~2×). How the catalog is split, for example one catalog class per MOF level, is oopExpert's design, reviewed by oopPO.

**Increment 4 in detail:**
- `Web4MDA-MOF.puml` + svg: every catalogued MOF class, generalization **and** `instanceOf` edges (M3 ← M2 ← M1), grouped by level.
- A focused `M2AbstractClass` diagram showing its chain to `UcpComponent<ClassModel>`.
- Both are rendered from catalog ClassModels (`M1Graph.fromModel/focus`), never from src.

**Increment 5 in detail:**
- `M1Layout` places each component under `Namespace.declare(c.namespace, latest)`, and `versionOf` finds it there.
- The layout oracle nests by the runtime class's source directory. That's an independent method, so it's allowed as the oracle, never as a producer.
- MOF diagrams move to `Web4MDA/latest/MOF/src/puml|svg`.
- Regenerate, and repoint the path tests.

**Order rationale:**
- 1 and 2 are independent and shrink what 3 must model (no factories, no static node imports), so they go first.
- 3 unlocks everything that needs MOF models.
- **4 comes before 5, so Tron sees the diagram as early as possible.**
- 5 is the layout move, repointing tests once.

**Team / health:**
- oopExpert is at 64: increments 1 and 2 fit, but it is **rewound before 3** (heavy).
- oopTester (55) gates each increment.
- Drives follow the computed ceiling of 95 minus drive cost. The trainer (~67) and the SM (~40s) are the drivers.

## Verification

- Every increment: the full suite on an **isolated clone of the exact sha**, plus a cold `npm test` (no node_modules, default Node 16). Every new gate is proven failable by seeding the real `src/`, and checked/skipped/total is reported.
- **Increment 1:** `grep`-free derived scan; `new M2AbstractClass().init()` behaves exactly as `create()` did (renders byte-identical gen/).
- **Increment 2:** the generated MOF JS executes under plain node with no static `node:` import.
- **Increment 3:** regenerate → `git status` clean (committed gen == pipeline); every `src/MOF/**/*.ts` equals its generated TypeScript modulo imports; seed a drift in one MOF catalog entry → RED.
- **Increment 4:** open `Web4MDA-MOF.svg` (PlantUML server). All 26 MOF classes and their `instanceOf` + generalization edges are present, and the node set is derived from the catalog.
- **Increment 5:** `ls gen/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/MOF/M2/M2AbstractClass/latest/src/ts/EAM/layer2/`; AC6/AC7 green.
