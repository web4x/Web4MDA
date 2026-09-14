# Web4MDA

Web4 Model-Driven Architecture — TypeScript / Node.js.

## Specification

Binding rules for all code live in [`spec/`](spec/index.md) — start with [How to create radical OOP code](spec/radical-oop.md).

## Toolchain

- Node >= 22.12 (`.nvmrc` → 22). On WODA.prod the system `node` is v16; use `/opt/node22/bin` (`node22` / `npm22` on PATH — prepend the real bindir, not the symlink dir).
- TypeScript 7 · ESM (`"type": "module"`, `NodeNext`) · strict.
- Tests: vitest, in `test/` mirroring `src/`. Dev runner: tsx.

## Scripts

| Script | Purpose |
|--------|---------|
| `npm run build` | compile `src/` → `dist/` (declarations + source maps) |
| `npm run typecheck` | `tsc --noEmit` for `src/` and `test/` |
| `npm run dev` | run `src/Web4MDA.ts` via tsx |
| `npm start` | run compiled `dist/Web4MDA.js` |
| `npm run generate` | M1Catalog writes every class in every language: `gen/ts/*.ts` (identical to `src/`), `gen/js/*.js` (browser-ready ES modules, same semantics). `gen/` is disposable and git-ignored — regenerate, never edit |
| `npm test` | vitest run |
| `npm run test:watch` | vitest watch |
| `npm run clean` | remove `dist/` and `gen/` (both disposable, git-ignored) |
