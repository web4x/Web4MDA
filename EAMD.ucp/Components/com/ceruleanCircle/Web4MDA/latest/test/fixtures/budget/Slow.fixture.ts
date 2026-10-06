import { it } from 'vitest';
import config from '../../../../../../../../../vitest.config.js';

/** A clock that waits past the REAL default — the one thing the budget fixture needs. Run ONLY by test/TestBudget.test.ts. */
class Clock {
  constructor() {}
  pause(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  /** The real default testTimeout + 300ms: over the default, derived — never a hand-copied number. */
  get overDefault(): number {
    return (config.test?.testTimeout ?? 0) + 300;
  }
  get budget(): number {
    return (config.test?.testTimeout ?? 0) * 2;
  }
}

it('unbudgeted-slow: over the default with NO explicit timeout', async () => {
  await new Clock().pause(new Clock().overDefault);
});

it('budgeted-slow: over the default WITH an explicit timeout', async () => {
  await new Clock().pause(new Clock().overDefault);
}, new Clock().budget);
