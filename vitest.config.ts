import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    setupFiles: ['test/LayoutSetup.ts'], // the ONE explicit load of the real component classes (M1Layout.load)
  },
});
