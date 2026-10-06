import type { TestCase } from 'vitest/node';
import { describe, expect, it } from 'vitest';
import config from '../../../../../../../vitest.config.js';
import { SlowReport } from './SlowReport.js';

/** A finished test as the reporter sees it — only the fields SlowReport reads. */
class FinishedTest {
  private slow = false;
  private duration = 0;
  private file = '';
  private name = '';
  constructor() {}
  init(file: string, name: string, duration: number, slow: boolean): this {
    this.file = file;
    this.name = name;
    this.duration = duration;
    this.slow = slow;
    return this;
  }
  get asTestCase(): TestCase {
    const finished = { slow: this.slow, duration: this.duration };
    return { diagnostic: () => finished, module: { moduleId: `/x/${this.file}` }, fullName: this.name } as unknown as TestCase;
  }
}

describe('REPORTING ARM (oopPO item 3): every test slower than HALF the default is a printed FINDING', () => {
  it('the threshold is DERIVED in the real config: slowTestThreshold == testTimeout / 2', () => {
    const test = (config as { test?: { testTimeout?: number; slowTestThreshold?: number } }).test;
    expect(test?.testTimeout).toBeGreaterThan(0);
    expect(test?.slowTestThreshold).toBe((test?.testTimeout ?? 0) / 2);
  });

  it('the real config RUNS the report: SlowReport is one of its reporters', () => {
    const reporters = (config as { test?: { reporters?: unknown[] } }).test?.reporters ?? [];
    expect(reporters.some((r) => r instanceof SlowReport)).toBe(true);
  });

  it('is failable: lists exactly the tests vitest marked slow, named with file + duration — never a fast one', () => {
    const report = new SlowReport().init();
    report.onTestCaseResult(new FinishedTest().init('A.test.ts', 'heavy one', 5000.4, true).asTestCase);
    report.onTestCaseResult(new FinishedTest().init('B.test.ts', 'quick one', 1200, false).asTestCase);
    expect(report.findings).toEqual(['5000ms  A.test.ts :: heavy one']);
    expect(new SlowReport().init().findings, 'non-vacuous: a fresh report holds nothing').toEqual([]);
  });
});
