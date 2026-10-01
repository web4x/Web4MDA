import { defineConfig } from 'vitest/config';
import base from '../../../../../../../../../vitest.config.js';

/** The REAL config's test options (so its default testTimeout governs), aimed at the budget fixture only. */
export default defineConfig({
  ...base,
  test: { ...base.test, include: ['EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/fixtures/budget/*.fixture.ts'], setupFiles: [] },
});
