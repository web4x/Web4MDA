> **✅ APPROVED by Tron in plan mode, as-is, 2026-10-02.** Approval as-is makes the plan's recommendations the ruling: **G1** modifier keywords per member kind (each an attribute of an existing M3 element), **G2** block = TypeScript, `;` for bodiless members, **G3** TypeScript-shaped signatures, **G4** relationship kind keywords, **G5** type aliases + type-only imports HELD. Spec of record: [spec/thinglish.md](../thinglish.md) (amended in Step A).

# Plan — `src/thinglish/` (pure Thinglish serialization) + spec-currency sweep

## Context
Tron, 2026-10-02: *"add to the src also a thinglish folder and serialize the model in pure thinglish with extensions like name.interface.thing and name.class.thing"* — asked: modifiers → **"Grammar keywords"**, bodies → **"typescript blocks"**. Then: *"always work with plans. also for this change. while the experts delivers on the plan, plan also to update the specs e.g. from outdated /gen folders"*.

I had already drafted a spec patch (AI/Claude `f7fea8dc`) and dispatched Step A without a plan — both are **HELD** (oopTester's gate draft is durable at `830ba79b`, nothing applied to Web4MDA). This plan replaces that path.

Measured (Explore ×2 + oopTester, Web4MDA `c41c2a8`):
- **Target wiring is a known pattern:** a new M2 component (`MOF/M2/<Name>/latest/{model,src/ts/EAM/layer2}`), one entry in `M1Catalog.languages()` (`MOF/M1/M1Catalog/.../M1Catalog.ts:59-68`), `'thinglish'` added to `homeDirectories` (:102); folder via `M1Layout.classFolder` (`layerOf` :97), file name via `extensionOf` (`M1Class.ts:34`). Closest existing target: `M2PlantUmlClass`/`M2MermaidClass` (override `sourceOf` whole). Target-listing tests: `M1Catalog.test.ts:175-191`, `M1Layout.test.ts` (AC6 oracle :90-97, `×6` :160, AC7 dir list :208), `Pipeline.test.ts:126`.
- **Grammar gaps** (ClassModel holds more than today's EBNF says): modifiers; bodiless members; `block`; and also optional/rest params, method type params, type aliases (no M3 element), relationship kinds `references`/`instanceOf`, type-only imports. oopTester's findings on my draft: **F1** attribute cannot be `abstract`/`async`; **F2** `isReadonly` has no keyword; **F3** modifiers map per member kind; **F4** grammar spec + gate + model must land in ONE push (spec alone proven RED by SC8 one-source).
- **Spec drift:** ~115 stale lines in README + 13 specs (`gen/…`, top-level `src/…`, `test/…` — none exist since S1; ~¾ live normative). Worst: mof.md ~20, mof-self.md ~16, eamd-ucp.md ~9 (layout tree rooted at `gen/EAMD.ucp/`), radical-oop.md (the core law says tests live in `test/` mirroring `src/`). 10 outdated statements (e.g. index.md "howto-mda not yet executed", "M2OoshClass, to build", "32 classes" — now 101). **ARM5 is blind to directory mentions** (`gen/js/`, `src/`), which is how the drift accumulated unseen; its `PATH_ALLOWANCES` is an exact set.

## Part 0 — in flight (for Tron's veto, not re-planned)
Timeout-class fix (oopExpert): de-concurrent the hot child-process tests; no budget change; accept = 3 cold default runs rc=0 on a loaded box. Dispatched before the always-plan rule.

## Part 1 — `src/thinglish/` target

### Grammar rulings (my recommendations; approving this plan as-is makes them the ruling)
- **G1 modifiers = keywords, per member kind** (F1/F2/F3), each mapping to an ATTRIBUTE of an existing M3 element (no new M3 element; SC8 holds): class `abstract`, `entry` → M3Class · method/property `abstract static private protected override async` → M3Method · attribute `static private protected override readonly` → M3Attribute · relationship/collection `redefines` → M3Relationship.
- **G2 bodies:** `block` = TypeScript statements verbatim (Tron); an abstract/interface member ends with `;` (TypeScript form).
- **G3 signatures are TypeScript-shaped:** optional `name?: T`, rest `...name: T[]`, method type params `name<T>(…)` — no new keywords.
- **G4 relationship kind:** `relationship x: T references` / `contains` / `instanceOf` as kind keywords → attribute of M3Relationship (`kind`); default kind stays implicit.
- **G5 type aliases + type-only imports: HELD**, not rendered and not invented — listed in a held table in the spec (TypeAliasModel has no M3 element; a keyword would need one, which is Tron's call). The gate reports every held occurrence by name; TH3 excludes exactly the held set, nothing more.

### Increments
- **A — grammar (ONE atomic push):** my spec patch rebuilt per G1–G5 (EBNF + keyword rows + held table + `src/thinglish` section + Tron's words) · oopTester's SC8 extension re-derived (keyword → attribute-of-M3 category, per pair) · oopExpert's `ThinglishGrammar` model (EBNF of record + mappings).
- **B — the target:** new `M2ThingClass` (overrides `sourceOf`; `directory` 'thinglish'; `extensionOf` → `class.thing` / `interface.thing`), registered in `languages()` + `homeDirectories`; every component gets `src/thinglish/EAM/<layer>/<Name>.(class|interface).thing`, generated and committed. The five target-listing tests learn the 7th target — **their expectation changes are oopTester's patches**, applied verbatim in oopExpert's ONE push (gate owner writes, builder types). README row + spec status flip in the same commit.

### Acceptance (spec thinglish.md, each seeded RED by its named guard, CHECKED/SKIPPED/TOTAL)
- **TH1** one `.thing` per catalogued class, kind-correct, derived from the catalog. **TH2** `npm start` reproduces every `.thing`, zero diff. **TH3** lossless: every model fact rendered except EXACTLY the held set (G5). **TH4** every keyword used ∈ the keyword set derived from `ThinglishGrammar`, each mapped per SC8. **TH5** no invention: an unexpressible field is reported, never made up or silently dropped. Parsing `.thing` back (F6) is out of scope.

## Part 2 — spec-currency sweep (oopPO + oopTester, in parallel with Part 1)
- **Rule:** rewrite stale **live normative** paths to the current layout (`EAMD.ucp/Components/<ns>/<Name>/latest/{model,src/<target>/EAM/layerN,test}`); correct or strike-in-place the 10 outdated statements; add the missing retirement banner to mof-self.md, thinglish.md, ucp.md. **History is never rewritten:** struck text, `>` blockquotes, Tron's verbatim quotes, and all of `spec/plans/`.
- **Close the blind spot first-class — new ARM6 (oopTester):** no live-normative mention of a top-level `gen/`, `src/` or `test/` path in README + spec/*.md (struck / blockquote / verbatim excluded), derived scan, CHECKED/SKIPPED/TOTAL, seed `gen/js/X.js` → RED. Without it the drift returns.
- **One atomic doc push:** my sweep patch + oopTester's ARM6 + its updated exact `PATH_ALLOWANCES`/`NON_FILES` (ARM5) — gates run on an isolated clone before push. Mechanical path rewrites drafted by a cheaper-model subagent (Sonnet), **every hunk reviewed by me**. Touches no file Part 1 edits except thinglish.md — Part 2 lands **after** Step A to avoid a conflict there.
- Must stay green: ARM1 (index names every spec), ARM3, ARM4 (README ~~`src/Once.ts`~~ *(never built — struck 2026-10-12, oopPO: measured over all history by oopTester's ARM7 plan-citation gate; the dated promise is kept as record)* row must still name a non-existent path), SC8 one-source EBNF, IOR2 scan, FileUnitsMigration (reads a plan table — plans untouched).

## Sequencing + fleet
0 (in flight) → A → B, with Part 2 after A in parallel with B. Rewind-before-heavy: fresh panel of oopExpert before B (heaviest: ~102 new files + 5 test expectations). oopTester gates A, B and builds ARM6. TRON rules DONE.

## Verification
Per push: isolated `git clone --no-hardlinks` of the exact sha; cold `npm test` default PATH rc=0 with count > 0 (timeouts discriminated alone, budgets untouched); every new arm seeded RED by name then reverted GREEN; AC3 46/46 by name; `npm start` zero diff; oopPO verifies each sha on origin and diffs atomic pushes against the owners' patches.
