# S2 audit — Web4MDA d6d74855 (oopTester@WODA.prod, 2026-10-10)

Plan 2026-10-10 sub-scenarios by IOR, step **S2** (part members DERIVED — `M1Catalog.partEnds()`, rendered as a generated `static get partEnds()`). Ordered by oopPO before S3: rule on oopExpert's change to my gate M3Class AC5, prove its new arm (c) failable, audit S2's own gate.

**Result: CHECKED 6 / SKIPPED 0 / TOTAL 6 — 4 GREEN + 2 FINDING.** ACCEPTED by oopPO; both findings and the observation are oopExpert's **S3 slice 0** (re-gated by me on its sha).

## Method
Every seed is PHYSICAL in a REAL `git clone` of d6d74855 (own `.git`) inside `M1Catalog.scratchFolder`, run through the product entry. Code seeds hit EVERY tracked copy of the guarded line (model Definition + renderings), md5-checked; data seeds edit committed files in the clone. Probes ran as a throw-away test in a clone (never committed). Each RED is quoted by its assertion message.

## Results
| # | check | measured | verdict |
|---|---|---|---|
| 1 | **AC5 plain-arm exclusion** (part-end models removed from arm (a), new arm (c)) — scope reduction? | Probe: all 3 part-end models (ClassModel, MethodModel, ModelUnit) carry NO `contains` end and NO reference end — they WERE in the old plain arm, i.e. covered by the INDEPENDENT oracle *bare render == resolving render*. Arm (c) replaces it with *resolving render == committed src*, and the committed src IS the resolving renderer's own output — a self-referential oracle: an extra injection by resolving into a part-end model, with src regenerated, stays GREEN where arm (a) went RED. Today: resolving minus the `partEnds` getter == bare for all 3 (blank lines aside) — nothing else is injected. | **FINDING F1** — scope reduction, fail-open, no defect today |
| 2 | arm (c) is failable | code seed: the renderer emits no `partEnds` getter (`Object.entries(this.partsOf(c.name))` → `Object.entries({})`, 7 copies) → RED `ClassModel: the resolving render carries its partEnds getter`; data seed: the generated getter removed from the committed `ModelUnit.ts` → RED `ModelUnit: reproduces its committed src` | GREEN |
| 3 | S2: `partEnds()` derives exactly the 7 | derivation's ModelUnit rule off (`(type === ModelUnit.name \|\| …)` → `(false)`, 4 copies) → RED `S2 — M1Catalog.partEnds() DERIVES exactly the part members … (7)` | GREEN |
| 4 | S2: the generated getter answers the derivation at runtime | data seed of #2 → RED `ModelUnit: expected undefined to deeply equal { references: … }` | GREEN — see O1 |
| 5 | S2 seed 1: a new `*Model[]` attribute APPEARS as a part end | rule-off seed of #3 → RED `S2 seeds — a new *Model[] attribute … APPEARS …` | GREEN |
| 6 | S2 seed 2: a UcpUnit-typed attribute does NOT | the UcpUnit exclusion deleted (`&& !this.extendsClass(parent, type, UcpUnit.name)` removed, 4 copies) → **44/44 GREEN**. The seed's `Ior` is already rejected by the ModelUnit half of the rule, so the seed never exercises the guard it is named for. | **FINDING F2** — seed label is a claim not proven |

## Observation
- **O1.** With the derivation EMPTY (seed of #3) the runtime-getter test stays GREEN: it loops over the derivation and asserts nothing when there is nothing to loop over (no non-empty guard). The suite is still RED there only because #3 is.

## Rulings (oopPO, 2026-10-10) → S3 slice 0, owner oopExpert
- **F1:** arm (c) also asserts *resolving render minus the `partEnds` getter == bare render* (blank lines normalised), restoring the independent oracle for exactly the part-end models.
- **O1:** a size assertion on the derivation inside the runtime-getter test.
- **F2:** oopExpert decides — remove the UcpUnit clause if a ModelUnit-and-UcpUnit type is unrepresentable, else a seed with such a type.
