# Web4MDA

Web4 Model-Driven Architecture — TypeScript / Node.js.

The model is the source of truth: classes are described by their own `ClassModel`, and the code you read under `src/` is reproduced from those models into every target under `gen/`. A class is not a file that happens to exist — it is a model that renders.

## Specification

Every binding rule lives in [`spec/`](spec/index.md) — **the index lists all of them**, and it is the entry point rather than this file: a list duplicated here would rot the moment a spec is added. Gated by `test/Spec.test.ts` — every spec must be referenced by the index, this file must point at the index, and every npm script named here must exist in `package.json`.

Start with [How to create radical OOP code](spec/radical-oop.md); the rest of the index covers the MOF meta-levels, the Thinglish conventions, UCP, the model JSON, the OOSH target, the bootstrap and ONCE.

## What is built, and what is only specified

Honest separation, because a reader cannot tell from prose alone:

| | State |
|---|---|
| Catalogued classes generated into TypeScript, ES2020, both Thinglish dialects, PlantUML (+ rendered SVG), Mermaid | **built and gated** |
| OOSH as a generation target (`gen/oosh/`) | **built and gated** |
| Class graphs and the M0 sample folder (`gen/puml`, `gen/sample`) | **built and gated** |
| One entry point with a stage-0 bootstrap; `package.json` generated from its own model; every component answering `type()` with its own `ClassModel` | **built and gated** (increments 1–3 of [bootstrap.md](spec/bootstrap.md)) |
| **ONCE** — the byte-stream loader that registers and starts generated components ([once.md](spec/once.md)) | **specified only — not built.** The spec, its acceptance criteria and the measured mechanism are on record; no loader code exists yet. Do not infer an implementation from the spec's presence. |

## Running it

**There is exactly one npm script**, by rule ([bootstrap.md](spec/bootstrap.md) rule 1) and gated — no `npm install` precondition, no build step to remember:

```sh
npm start
```

That resolves a Node ≥ 22, installs the project's own npm units, then hands over to `Web4MDA.start()`, which owns every further step. What used to be a flock of npm scripts are **methods on the owning class** — `install()`, `generate()`, `build()`, `typecheck()`, `test()` — so the behaviour is in code that can be gated, not in `package.json`.

Generation runs four steps in order (the catalogued classes, the OOSH target, the class graphs, the sample) and writes the targets under `gen/`, which **is committed**: the generated output is readable on GitHub, and a model change shows up as a diff of its own output.

The suite and the typechecker are invoked through the same Node-22 shim:

```sh
node scripts/node22.mjs 'npx vitest run'
node scripts/node22.mjs 'npx tsc -p tsconfig.json --noEmit'
```

## Toolchain

- **Node ≥ 22.12** (`.nvmrc` → 22). `scripts/node22.mjs` finds a Node ≥ 22 (e.g. `/opt/node22/bin` where the system `node` is older) and re-runs the command with it; a plain shell just works, and only a box with no Node 22 at all is told so and stopped.
- **TypeScript 7** · ESM (`"type": "module"`, `NodeNext`) · `strict`.
- **Tests**: vitest, in `test/` mirroring `src/`. Dev runner: tsx.
- **Diagrams**: a `plantuml/plantuml-server` reachable at `PLANTUML_SERVER` (default `http://localhost:8089`). Without it the `.puml` and `.mmd` outputs are still written and the `.svg` step **skips visibly** — a missing server never passes silently.
