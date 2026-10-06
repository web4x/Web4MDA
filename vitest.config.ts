import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';
import { SlowReport } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/SlowReport.js';
import { Scratch } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/Scratch.js';
import { M1Catalog } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';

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
    this.files = new Scratch()
      .list(root) // H3: the ONE exclusion — never descends into latest/test/gen (a scratch copy is never a test of this repo)
      .map((f) => `${root}/${f}`)
      .filter((f) => /\/latest\/test\/.*\.test\.ts$/.test(f) && /^\/\/ vitest-solo: \S/m.test(readFileSync(f, 'utf8')))
      .sort();
    return this;
  }
  get paths(): string[] {
    return this.files;
  }
}

const catalog = new M1Catalog();
// H2 TMPDIR BY CONSTRUCTION (plan 2026-10-06): set before any worker starts, so Vite's SSR cache, every forked worker and
// every child a test spawns use the product's ONE scratch root as their OS tmpdir (npm test's bootstrap sets the same).
process.env.TMPDIR = new Scratch().tmp;
const tests = 'EAMD.ucp/Components/**/latest/test/**/*.test.ts'; // AC4b: each component's tests live in <Component>/latest/test/
const scratch = `**/latest/${catalog.scratchFolder}/**`; // H3: the ONE exclusion, from the ONE constant (M1Catalog.scratchFolder)
const solo = new SoloTests().init().paths;

export default defineConfig({
  test: {
    globalSetup: ['EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/TrackedTree.ts', 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/Scratch.ts'], // AC2b (b): no test rewrites a tracked file — inode+mtime of EVERY tracked file, before vs after the run
    setupFiles: ['EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/LayoutSetup.ts'], // the ONE explicit load of the real component classes (M1Layout.load)
    // The DERIVED default (oopPO ruling 2026-10-06, oopTester item 3): default = max over tests WITHOUT an explicit budget of
    // their OWN observed IN-SUITE time x 1.5, rounded UP to 500ms, taken at the FIXED POINT (budgets <= default are stripped,
    // so those tests join the max). Measured over 6 full-suite runs (76661a2, 01eb157, 72925dc): max = 5459ms
    // (M1GraphNoSourceRead "differential"), x 1.5 = 8189 -> 8500. Explicit budgets ONLY for named heavy tests above it.
    // Every run is still the timing run: a test over the default WITHOUT a budget fails, named. Proven by test/TestBudget.test.ts.
    testTimeout: 8500,
    // REPORTING arm (oopPO item 3): every test over HALF the default is a printed FINDING (SlowReport), never a silent bump.
    slowTestThreshold: 8500 / 2,
    reporters: ['default', new SlowReport().init()],
    // include lives PER PROJECT: with extends:true a root include would be MERGED into each project's (every file twice)
    projects: [
      // group 0 runs to completion BEFORE group 1 starts (vitest sequence.groupOrder): the solo files never share the CPU with the pool
      { extends: true, test: { name: 'solo', include: solo, exclude: [scratch], fileParallelism: false, sequence: { groupOrder: 0 } } },
      { extends: true, test: { name: 'pool', include: [tests], exclude: [...solo, scratch], sequence: { groupOrder: 1 } } },
    ],
  },
});
