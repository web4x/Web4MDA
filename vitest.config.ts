import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

/**
 * The CONTENTION-SENSITIVE test files — DERIVED, never a hand list: each one declares itself with a line
 * `// vitest-solo: <why>`. Measured cause of the timeout class (oopTester, verdict timeout-class-c41c2a8): CPU
 * oversubscription — 15 fork workers on 16 cores plus child-process-heavy tests inflate these whole-catalog walks
 * ×1.5–2.6 over their solo time; with no contention the in-suite time EQUALS solo. So they run in their own group,
 * FIRST and one file at a time, before the rest of the suite starts — the budget stays 2500, nothing is skipped.
 */
class SoloTests {
  private files: string[] = [];
  constructor() {}
  init(root: string = 'EAMD.ucp/Components'): this {
    this.files = readdirSync(root, { recursive: true, encoding: 'utf8' })
      .map((f) => `${root}/${f}`)
      .filter((f) => /\/latest\/test\/.*\.test\.ts$/.test(f) && /^\/\/ vitest-solo: \S/m.test(readFileSync(f, 'utf8')))
      .sort();
    return this;
  }
  get paths(): string[] {
    return this.files;
  }
}

const tests = 'EAMD.ucp/Components/**/latest/test/**/*.test.ts'; // AC4b: each component's tests live in <Component>/latest/test/
const solo = new SoloTests().init().paths;

export default defineConfig({
  test: {
    globalSetup: ['EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/TrackedTree.ts'], // AC2b (b): no test rewrites a tracked file — inode+mtime of EVERY tracked file, before vs after the run
    setupFiles: ['EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/LayoutSetup.ts'], // the ONE explicit load of the real component classes (M1Layout.load)
    // The DERIVED budget rule (oopPO 2026-09-29, after the 2nd 5s-default flake): every run IS the timing run under full
    // load - a test over 2.5s WITHOUT an explicit timeout fails, named by vitest. A slow test must carry its own budget,
    // sized to its measured cost. Proven failable by test/TestBudget.test.ts.
    testTimeout: 2500,
    // include lives PER PROJECT: with extends:true a root include would be MERGED into each project's (every file twice)
    projects: [
      // group 0 runs to completion BEFORE group 1 starts (vitest sequence.groupOrder): the solo files never share the CPU with the pool
      { extends: true, test: { name: 'solo', include: solo, fileParallelism: false, sequence: { groupOrder: 0 } } },
      { extends: true, test: { name: 'pool', include: [tests], exclude: solo, sequence: { groupOrder: 1 } } },
    ],
  },
});
