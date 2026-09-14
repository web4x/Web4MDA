# Web4MDA

Web4 Model-Driven Architecture — TypeScript / Node.js.

## Toolchain

- Node >= 22.12 (`.nvmrc` → 22). On WODA.prod the system `node` is v16; use `/opt/node22/bin` (`node22` / `npm22` on PATH — prepend the real bindir, not the symlink dir).
- TypeScript 7 · ESM (`"type": "module"`, `NodeNext`) · strict.
- Tests: vitest. Dev runner: tsx.

## Scripts

| Script | Purpose |
|--------|---------|
| `npm run build` | compile `src/` → `dist/` (declarations + source maps) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run dev` | run `src/Web4MDA.ts` via tsx |
| `npm start` | run compiled `dist/Web4MDA.js` |
| `npm test` | vitest run |
| `npm run test:watch` | vitest watch |
| `npm run clean` | remove `dist/` |
