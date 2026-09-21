# Web4MDA

Web4 Model-Driven Architecture — TypeScript / Node.js.

## Specification

Binding rules for all code live in [`spec/`](spec/index.md) — start with [How to create radical OOP code](spec/radical-oop.md).

## Toolchain

- Diagram rendering: a `plantuml/plantuml-server` reachable at `PLANTUML_SERVER` (default `http://localhost:8089`; WODA.prod runs the docker container `plantuml-server` on 8089). Without it `npm run generate` still writes `.puml`/`.mmd`; the `.svg` step and its gates are skipped.

- Node >= 22.12 (`.nvmrc` → 22). Every `npm run …` goes through `scripts/node22.mjs`, which finds a Node >= 22 (e.g. `/opt/node22/bin` on WODA.prod, where the system `node` is v16) and re-runs the script with it — a plain shell just works; only when no Node 22 exists anywhere does it say so and stop.
- TypeScript 7 · ESM (`"type": "module"`, `NodeNext`) · strict.
- Tests: vitest, in `test/` mirroring `src/`. Dev runner: tsx.

## Scripts

| Script | Purpose |
|--------|---------|
| `npm run build` | compile `src/` → `dist/` (declarations + source maps) |
| `npm run typecheck` | `tsc --noEmit` for `src/` and `test/` |
| `npm run dev` | run `src/Web4MDA.ts` via tsx |
| `npm start` | run compiled `dist/Web4MDA.js` |
| `npm run generate` | M1Catalog writes every class in every language: `gen/ts/*.ts` (identical to `src/`), `gen/js/*.js` (browser-ready ES modules, same semantics), `gen/thinglish.ts/` + `gen/thinglish.js/` (`*.class.*` / `*.interface.*` — Thinglish: interfaces as abstract classes extending `Interface`, `static get implements()`, one type per file; `spec/thinglish.md`), `gen/puml/*.puml` (PlantUML class diagrams), `gen/svg/*.svg` (rendered from the puml via a PlantUML server — `PLANTUML_SERVER`, default `http://localhost:8089`), `gen/mmd/*.mmd` (Mermaid classDiagram, rendered natively by GitHub). `gen/` is disposable and git-ignored — regenerate, never edit |
| `npm test` | vitest run |
| `npm run test:watch` | vitest watch |
| `npm run clean` | remove `dist/` and `gen/` (`gen/` is disposable — regenerate with `npm run generate` — but IS committed (Tron), so the generated output is readable on GitHub and its diff shows what a model change does) |
