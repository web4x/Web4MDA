// vitest-solo: spawns a tsc child process — a CPU contention source AND victim (oopTester tsconfig arm)
import { Child } from './Child.js';
import { describe, expect, it } from 'vitest';

/**
 * The TEST code is type-checked (oopTester, oopPO ruling 2026-10-05). vitest strips types and never checks them, and
 * tsconfig.test.json used to INHERIT the base's `exclude: **\/test/**` — so no test file was ever type-checked. This arm runs
 * the real compiler in a CHILD process over tsconfig.test.json: the test files are IN the program, and the program has 0 errors.
 */
class TestTypecheck {
  private output = '';
  private files: string[] = [];
  constructor() {}
  init(): this {
    this.files = this.tsc(['-p', 'tsconfig.test.json', '--listFilesOnly']).split('\n').filter((f) => f !== '');
    this.output = this.tsc(['-p', 'tsconfig.test.json']);
    return this;
  }
  /** The test files the compiler sees — ground truth from tsc itself, never a hand list. */
  get testFiles(): string[] {
    return this.files.filter((f) => /\/test\/[^/]+\.test\.ts$/.test(f));
  }
  /** Every `error TSnnnn` the compiler reports, with its location. */
  get errors(): string[] {
    return this.output.split('\n').filter((l) => / error TS\d+:/.test(l));
  }
  private tsc(args: string[]): string {
    try {
      return Child.execFileSync('node_modules/.bin/tsc', args, { encoding: 'utf8', stdio: 'pipe' });
    } catch (e) {
      const failed = e as { stdout?: string; stderr?: string };
      return `${failed.stdout ?? ''}${failed.stderr ?? ''}`; // tsc exits non-zero on errors: the output IS the answer
    }
  }
}

describe('the TEST code is type-checked: tsc -p tsconfig.test.json (oopTester, oopPO ruling 2026-10-05)', () => {
  it('the test files are IN the program (tsconfig.test.json does not inherit the base exclude of test/**) and it has 0 errors', () => {
    const check = new TestTypecheck().init();
    expect(check.testFiles.length, 'test files the compiler sees').toBeGreaterThan(50);
    expect(check.testFiles.some((f) => f.endsWith('/TestTypecheck.test.ts')), 'this very file is checked').toBe(true);
    expect(check.errors).toEqual([]);
  }, 180000);
});
