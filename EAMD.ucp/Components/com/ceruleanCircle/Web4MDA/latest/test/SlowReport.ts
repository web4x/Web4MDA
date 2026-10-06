import type { Reporter, TestCase } from 'vitest/node';

/**
 * SlowReport — the REPORTING arm (oopPO item 3, 2026-10-06): every test slower than HALF the derived default is a FINDING,
 * printed at the end of every run, so slowness growth is seen and decided — never absorbed by a silent budget bump.
 * The threshold is vitest's own `slowTestThreshold` (set in vitest.config.ts to testTimeout / 2); this class only lists.
 */
export class SlowReport implements Reporter {
  private found: string[] = [];

  constructor() {}

  init(): this {
    this.found = [];
    return this;
  }

  get findings(): string[] {
    return [...this.found];
  }

  onTestCaseResult(testCase: TestCase): void {
    const diagnostic = testCase.diagnostic();
    if (diagnostic?.slow !== true) return;
    this.found.push(`${Math.round(diagnostic.duration)}ms  ${testCase.module.moduleId.split('/').pop()} :: ${testCase.fullName}`);
  }

  onTestRunEnd(): void {
    process.stdout.write(`\nSLOW — over half the default (oopPO item 3): ${this.found.length}\n${this.found.map((f) => `  ${f}`).join('\n')}\n`);
  }
}
