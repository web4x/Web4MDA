import { Child } from './Child.js';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { describe, expect, it } from 'vitest';
import config from '../../../../../../../vitest.config.js';

/** One child vitest run of the budget fixture under the REAL config (vitest.config.ts via the fixture config). */
class BudgetRun {
  private results: Array<{ title: string; status: string; message: string }> = [];
  constructor() {}
  init(): this {
    const dir = mkdtempSync(`${tmpdir()}/w4mda-budget-`);
    const out = `${dir}/results.json`;
    Child.spawnSync(process.execPath, ['node_modules/vitest/vitest.mjs', 'run', '--config', 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/fixtures/budget/vitest.budget.config.ts', '--reporter=json', `--outputFile=${out}`], { stdio: 'pipe' });
    const json = JSON.parse(readFileSync(out, 'utf8')) as { testResults: Array<{ assertionResults: Array<{ title: string; status: string; failureMessages: string[] }> }> };
    this.results = json.testResults.flatMap((f) => f.assertionResults.map((a) => ({ title: a.title, status: a.status, message: a.failureMessages.join(' ') })));
    rmSync(dir, { recursive: true, force: true });
    return this;
  }
  get all(): Array<{ title: string; status: string; message: string }> {
    return this.results;
  }
  of(prefix: string): { title: string; status: string; message: string } | undefined {
    return this.results.find((r) => r.title.startsWith(prefix));
  }
}

describe('test budget — a test over 2.5s WITHOUT an explicit timeout is RED, named (the DERIVED rule, vitest.config.ts)', () => {
  it('the rule lives in the REAL config: the default testTimeout is 2500 ms', () => {
    expect(config.test?.testTimeout).toBe(2500);
  });

  it('is failable: under the real config an unbudgeted 2.8s test times out, named; a budgeted one passes', () => {
    const run = new BudgetRun().init();
    expect(run.all).toHaveLength(2); // the child run saw the fixture, never an empty report
    expect(run.of('unbudgeted-slow')?.status).toBe('failed');
    expect(run.of('unbudgeted-slow')?.message).toMatch(/timed out in 2500ms/);
    expect(run.of('budgeted-slow')?.status).toBe('passed');
  }, 20000);
});
