import { defineConfig } from 'vitest/config';
import base from '../../../vitest.config.ts';

/** The REAL config's test options (so its default testTimeout governs), aimed at the budget fixture only. */
export default defineConfig({
  ...base,
  test: { ...base.test, include: ['test/fixtures/budget/*.fixture.ts'], setupFiles: [] },
});
