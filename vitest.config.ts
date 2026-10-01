import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['EAMD.ucp/Components/**/latest/test/**/*.test.ts'], // AC4b: each component's tests live in <Component>/latest/test/
    globalSetup: ['EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/TrackedTree.ts'], // AC2b (b): no test rewrites a tracked file — inode+mtime of EVERY tracked file, before vs after the run
    setupFiles: ['EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/LayoutSetup.ts'], // the ONE explicit load of the real component classes (M1Layout.load)
    // The DERIVED budget rule (oopPO 2026-09-29, after the 2nd 5s-default flake): every run IS the timing run under full
    // load - a test over 2.5s WITHOUT an explicit timeout fails, named by vitest. A slow test must carry its own budget,
    // sized to its measured cost. Proven failable by test/TestBudget.test.ts.
    testTimeout: 2500,
  },
});
