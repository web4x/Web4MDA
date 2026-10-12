# The self-describing MOF — MOF classes as catalogued UcpComponents, no factories

**Plans that changed this spec** (git-tracked, recovered verbatim; the spec wins where they differ): [spec 11 plan (2026-09-29)](plans/2026-09-29-spec11-mof-self.md)

*Spec 11 — releases [mof.md](mof.md) §B ("the self-describing MDA", build held for Tron's program-level word) **for the MOF classes**. The store (iii) stays held **except `ScenarioIndex.put`/`get`/`has` (released 2026-10-07 by the Tron-approved references-by-IOR plan)**. Owner: oopPO. oopExpert implements, oopTester gates, Tron rules DONE.*

## Tron's directive (verbatim, 2026-09-29)

> "the MOF classes are UcpComponents and must be refrlected in /var/dev/Workspaces/web4x/Web4MDA/gen/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/MOF/... i also want a diagramm of [M2AbstractClass] … the static create is basically a constructor() .init() and there should be no arbitary factories other than the new x.init(modelJSON) like in the catalog. M2TypescriptClass extends M2ES2020Class. M2ES2020Class extends UcpComponent<ClassModel>. so as they are all extending from UcpComponent they also need to be in the correct EAMD.ucp/Component structure under the Web4MDA/MOF/Mx/Component/latest structure. plan that."
>
> "a diagramm fo the whole MOF machinery"

**Tron's rulings (2026-09-29, re-asked with a safe-default first option after a first round was presumed forged by agent keystrokes):**
- **(1) One-time reader import.** The existing TypeScript reader reads `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/**` ONCE into committed catalog entries. From then on **the catalog is the source** and the MOF component tree is **reproduced** by the generator.
- **(2) `M3Element.instantiate` is removed too.** It is a factory.
- **(3) Browser purity by dynamic import**, like `OoshUnit`.
- **(4) `MOF` and `M1`/`M2`/`M3` are Namespaces.**

This ruling supersedes [mof.md](mof.md) §B point 3 for the MOF classes. That point sequenced B after the store because a hand-maintained catalog makes every change a two-place edit. Under ruling (1) the catalog is the SOURCE and the MOF component tree is GENERATED from it: an MOF change is made in the model first, then regenerated — the MDA direction of truth.

## Standards

1. **The only construction is `new X().init(modelJSON)`.**
   - There is no `static create()`, no `instantiate()` and no other factory anywhere in the component tree.
   - The 2026-09-14 "M2 uses M3 to instantiate itself / every M2 class gets `static create()`" is **superseded** (struck in place in [howto-mda.md](howto-mda.md), [radical-oop.md](radical-oop.md) and [mof.md](mof.md)).
   - Its other half **stays**: M3 imports nothing from M2.
2. **"M2X is an instance of M3Class" is a MODEL fact.** It is a `RelationshipModel` of kind `instanceOf`, from the M2 class to its M3 element. Diagrams draw it; nothing constructs through it.
3. **Every class under any component's `latest/src/**/*.ts` is catalogued and reproduced, MOF included.** The catalog gate's exemption for `MOF/M1|M2|M3` is removed.
4. **No catalogued class has a static `node:` import, MOF included.** Node capability is reached by a dynamic import inside an async method ([bootstrap.md](bootstrap.md) rule 3, widened from `Web4MDA.ts` to every component's `latest/src/`).
5. **A class's namespace is a MODEL field, never a path read at runtime.**
   - `ClassModel.namespace` (for example ~~`'MOF.M2'`~~ **`'com.ceruleanCircle.Web4MDA.MOF.M2'` — rooted at `EAMD.ucp/Components/`, CORRECTED 2026-10-12, P1 of [plans/2026-10-11-namespace-root-and-component-typed-iors.md](plans/2026-10-11-namespace-root-and-component-typed-iors.md); Tron 2026-10-11 (verbatim): *"it always needs to be relative to EAMD.ucp/Components/. that the root for all namespaces."***, default `''`) is filled by the reader **once**, at migration.
   - ~~The layout places the component folder under `Namespace.declare(namespace, packageLatest)`, so `M2AbstractClass` lives at `Web4MDA/latest/MOF/M2/M2AbstractClass/latest/…` with dotted name `com.ceruleanCircle.Web4MDA.latest.MOF.M2.M2AbstractClass.latest`.~~ **SUPERSEDED 2026-09-30 (Tron: sub-components BESIDE the Version, [eamd-ucp.md](eamd-ucp.md) rule 4; built 7a7304c):** the component folder hangs on the Package beside `latest` — `Web4MDA/MOF/M2/M2AbstractClass/latest/src/<lang>/EAM/layerN/…`, dotted name `com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractClass.latest` (gated ~~test/MOF/MofLayout.test.ts:50~~ **[now: `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/test/MofLayout.test.ts`]**). Tron's 2026-09-29 quote above (`…/Web4MDA/latest/MOF/…`) is kept verbatim as history; this ruling supersedes its path.
6. **The reader is a one-time migration, never a producer.** After the import, no producer scans the component tree ([mof.md](mof.md): "never from a scan of the component tree").

## Acceptance criteria (each failable: seed → RED → revert → GREEN, on the named sha in the shared checkout, inside the repo, in an SM-coordinated window (~~isolated clone~~ — forbidden by the scratch-location law, H7 2026-10-06))

- **AC1 — no factories.** A derived scan finds no `static create(` and no `.instantiate(` in the component tree (seed one → RED). M3 still imports nothing from M2. `new M2X().init()` renders byte-identical generated output to the old `create()`.
- **AC2 — MOF is browser-clean.** There is no static `node:` import in any component's `latest/src/**/*.ts` (seed one → RED). The generated MOF JS executes under plain node, and cold `npm test` is green.
- **AC3 — MOF describes itself.** Every class under any component's `latest/src/**/*.ts` is catalogued, recursively and with no exemption (seed a loose MOF class → RED). Every file under `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/**/latest/src/**/*.ts` equals its generated TypeScript modulo imports (seed a drift in one MOF catalog entry → RED). The reader is called by no producer.
- **AC4 — MOF diagrams are generated.**
  - A whole-MOF diagram (`Web4MDA-MOF`) has nodes equal to the catalogued MOF classes (derived) and edges equal to their `generalization`, `realization` and `instanceOf` relationships.
  - A focused `M2AbstractClass` diagram shows its chain to `UcpComponent<ClassModel>`.
  - Both come from catalog ClassModels, never from the component tree.
- **AC5 — MOF in the layout.** Every MOF component sits at ~~`Web4MDA/latest/MOF/<Mx>/<Component>/latest/…`~~ **`Web4MDA/MOF/<Mx>/<Component>/latest/…` (beside the Version, 2026-09-30)** (the derived oracle nests by namespace). The dotted name is exact, and ~~`gen/` still holds only `EAMD.ucp`~~ **[now: no top-level `gen` directory exists in the repository at all, retired 2026-09-30, `8bbf43c`]**.

## Increments (ranked by oopPO; one at a time)

0. This spec and the in-place strikes.
1. Factory removal — AC1.
2. Browser purity for MOF — AC2.
3. One-time reader import plus self-reproduction — AC3.
4. MOF diagrams — AC4. Placed **before** 5 so Tron sees the diagram early.
5. Layout under `MOF/Mx` — AC5.

## Ruling — the M1Catalog exemption (Tron, 2026-09-29, via a safe-default dialog: chose "Exempt M1Catalog now")

**Finding (oopExpert, measured; confirmed by oopPO on disk):** after the M3 chunk (abeefea) every remaining MOF class depends on `M1Catalog` — `M1Layout`, `M1Graph`, `M1Sample` import it, and `M2ES2020Class` (base of every M2 language class) and `M2AbstractClass`, `M2OoshClass` import it. `M1Catalog` cannot catalogue itself: it is 4645 lines, 94% entry-builder data, and its own entry would have to contain its own bodies including that entry — an infinite regress no split breaks. Only models held as DATA (the held scenario store) terminate it.

**Ruling:** `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts` is the **ONE** uncatalogued file across the MOF component tree.
- The exemption is **named and gated**: the catalog gate exempts exactly that path. A second uncatalogued MOF-component file → RED.
- Imports of `M1Catalog` from catalogued classes are rendered from its fixed layout location. This is the single amendment to [eamd-ucp.md](eamd-ucp.md) rule 8 (derive-from-tree) — exactly this one target, nothing else.
- Everything else under the MOF component tree (M1 without the catalog, all of M2) is catalogued as planned. The M1↔M2 import cycle (`M1Class` ↔ `M2ES2020Class`) lands as one step.
- **"Its fixed layout location" is made REAL — placed, not generated (oopPO clarification, 2026-09-29, from oopExpert's measured question):** the pipeline PLACES `M1Catalog` at `latest/MOF/M1/M1Catalog/latest/src/<lang>/EAM/layer2/` in every language whose importers need it (ts, thinglish.ts: a copy of `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts`; js, thinglish.js: a deterministic compile of it). The exemption names it as the ONE *placed* unit. Gates stay at full strength: the placed TS is ~~byte-identical to src~~ **identical to src MODULO its re-pointed import specifiers (AMENDED 2026-09-29: oopTester measured the placed copy at 34 diff lines, 100% import specifiers, 0 body lines — the re-pointing is required so ~~the copy resolves inside gen/~~ **[now: the copy resolves inside its own component tree]**, so "byte-identical" was an over-claim of mine; the gate asserts identical-after-normalising-specifiers)**, the placed JS executes, and AC7 (every generated import resolves, every layout JS module executes) applies to it unchanged. Rejected: ~~importing back into `src/` (breaks gen/ self-containment)~~ **[now: importing back into the component's own hand-written `latest/src/ts` (breaks the generated tree's self-containment)]** and carving it out of AC7 (a gate is never weakened to fit the work).
- **The scenario store (endgame iii) removes the exemption later**: once models are data, `M1Catalog` shrinks to a small catalogable loader.

## Open for Tron — does "no factories" cover the INSTANCE `language.create(classModel)`?

Asked 2026-09-29 with a safe-default first option. The answer returned "Not decided yet", so the status quo holds until Tron rules.

Measured by oopExpert on `bb0656d`:
- 2 definitions: `M2ES2020Class:70`, with an override at `M2AbstractClass:17`.
- 4 `src` call sites and ~60 test call sites.
- The factory-free equivalent is `new M1Class().init(classModel, language)`. `M1Class.init` already takes the metaclass as its second argument.
- AC1's gate matches only STATIC `create(` and `.instantiate(`, so it would widen if Tron rules this in.

## Accepted risk — dynamic code (AC8 round 3, bounded by oopPO: the LAST round; residuals are declared here, not chased)

**What is gated.** The one registration path (every checker-resolved REFERENCE to `Mof.register`, not only callees) and NO DYNAMIC CODE over every `src` file, both by the TypeScript checker, never by spelling. NO DYNAMIC CODE is a set of ALLOWLISTS: `import()` only with a statically known specifier (a literal type, or a template-literal type with a `./` / `../` head; the known text relative, `node:`, or a bare package name, never another URL scheme); timers only with a function-typed handler; no call/new reaching a constructor through `.constructor` or a `Function`-typed callee (also via `.call`/`.apply`/`.bind` and `Reflect.construct/apply`); no computed-key access on `globalThis`/`window`/`self`; casts are unwrapped before typing. The RUNTIME BACKSTOP: the plain-node MOF execution gate spawns node with `--disallow-code-generation-from-strings`, so string-to-code THROWS on that executed surface whatever the spelling.

**Residual risks, accepted with their reason:**
1. **A constructor or an untyped function laundered through a variable or parameter before it is called** (for example a `.constructor` value stored, then invoked). Static data-flow would false-RED the sanctioned value uses in `src` (`Mof.of(this.constructor)`, `Reflect.get(u.constructor, …)`). Reason: covered at runtime by the flag on the executed surface.
2. **A declaration that lies about a specifier's type** (a function declared to return a relative template type that returns a `data:` URL at runtime). The flag does not govern module loading, so this one has no runtime backstop in node. Reason: it needs a deliberately false declaration in reviewed, catalogued code; the reproduce gate makes every such line part of the model.
3. **In-process test runs** (the test runner's own process) execute without the flag; only the plain-node gate is the executed surface the backstop covers.
4. **The browser side has no node flag — UNMITIGATED IN THIS REPOSITORY TODAY** (corrected 2026-09-29 by oopPO from oopTester's audit: the earlier reason cited a mitigation that does not exist here — the repository has no HTML page, no CSP header or meta, and ONCE is specified, not built). ~~Reason: the browser surface is governed by ONCE and the page's Content-Security-Policy~~ **The intended mitigation is a page Content-Security-Policy (no `unsafe-eval`, restricted script sources) delivered with ONCE ([once.md](once.md)); until that artifact exists and is gated, the browser surface relies on the static allowlists alone.**
5. **A `./`-headed template specifier does not bound its substitution** (declared 2026-09-29 from oopTester's audit): `` import(`./${n}.js`) `` with `n = '../../x'` loads any local or same-origin module chosen at runtime, and the node flag does not govern module loading. Reason for accepting rather than narrowing: the checker can only bound the literal HEAD of a template, never the runtime value of its substitution; `src` has exactly ONE such site — `M1Layout.load` (`EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.ts`: `` `../../${c.sourceUnit}.js` as const ``), whose substitution is `sourceUnit` of a CATALOGUED class, never input — and narrowing the allowlist would break it. Mitigation if input ever reaches a specifier: type the substitution as a literal union derived from the catalog.

## Out of scope

- The store (iii) — still held **except `ScenarioIndex.put`/`get`/`has` (released 2026-10-07 by the Tron-approved references-by-IOR plan)**.
- Any producer that reads the component tree.
