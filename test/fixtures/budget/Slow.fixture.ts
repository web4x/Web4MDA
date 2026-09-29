import { it } from 'vitest';

/** A clock that waits — the one thing the budget fixture needs. Run ONLY by test/TestBudget.test.ts (not *.test.ts). */
class Clock {
  constructor() {}
  pause(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

it('unbudgeted-slow: over 2.5s with NO explicit timeout', async () => {
  await new Clock().pause(2800);
});

it('budgeted-slow: over 2.5s WITH an explicit timeout', async () => {
  await new Clock().pause(2800);
}, 6000);
