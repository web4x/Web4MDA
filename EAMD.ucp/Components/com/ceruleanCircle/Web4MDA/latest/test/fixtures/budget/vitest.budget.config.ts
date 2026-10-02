import { defineConfig } from 'vitest/config';
import base from '../../../../../../../../../vitest.config.js';

/**
 * The REAL config's test options (so its default testTimeout governs), aimed at the budget fixture ONLY.
 * The real config's `projects` split (solo / pool) is DROPPED: each project carries its own include, which OVERRIDES this
 * one — inherited, it selected the whole suite incl. TestBudget.test.ts itself, and every child run spawned another
 * (measured on oopExpert 9e94732: 76 entries, unbounded recursion). Guarded by TestBudget.test.ts (selects ONLY the fixture).
 */
const { projects: _split, ...own } = base.test ?? {};

export default defineConfig({
  ...base,
  test: { ...own, include: ['EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/fixtures/budget/*.fixture.ts'], setupFiles: [] },
});
