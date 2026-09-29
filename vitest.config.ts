import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    setupFiles: ['test/LayoutSetup.ts'], // the ONE explicit load of the real component classes (M1Layout.load)
    // The DERIVED budget rule (oopPO 2026-09-29, after the 2nd 5s-default flake): every run IS the timing run under full
    // load - a test over 2.5s WITHOUT an explicit timeout fails, named by vitest. A slow test must carry its own budget,
    // sized to its measured cost. Proven failable by test/TestBudget.test.ts.
    testTimeout: 2500,
  },
});
