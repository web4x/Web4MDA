import { Child } from './Child.js';
import { readFileSync, rmSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import config from '../../../../../../../vitest.config.js';
import { Scratch } from './Scratch.js';

const FIXTURE_CONFIG = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/fixtures/budget/vitest.budget.config.ts';
const FIXTURE = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/fixtures/budget/Slow.fixture.ts';
/**
 * A child vitest is a CHILD — it must EXIT. Hard ceiling below this file's own 20s budgets, so a hang or a recursion
 * (a child that spawns the suite again) is killed and FAILS here, loudly and named — never a silent wait (the class).
 */
const CHILD_CEILING = 40000; // the child sleeps 2 x (default + 300ms) + vitest start-up; bound well above it

/** One child vitest run of the budget fixture under the REAL config (vitest.config.ts via the fixture config). */
class BudgetRun {
  private results: Array<{ title: string; status: string; message: string }> = [];
  private exit: { status: number | null; signal: string | null } = { status: null, signal: null };
  constructor() {}
  init(): this {
    const dir = new Scratch().at(import.meta.url).fixture('w4mda-budget');
    const out = `${dir}/results.json`;
    const child = Child.spawnSync(process.execPath, ['node_modules/vitest/vitest.mjs', 'run', '--config', FIXTURE_CONFIG, '--reporter=json', `--outputFile=${out}`], {
      stdio: 'pipe',
      timeout: CHILD_CEILING,
      killSignal: 'SIGKILL',
    });
    this.exit = { status: child.status, signal: child.signal };
    if (child.signal === null) {
      const json = JSON.parse(readFileSync(out, 'utf8')) as { testResults: Array<{ assertionResults: Array<{ title: string; status: string; failureMessages: string[] }> }> };
      this.results = json.testResults.flatMap((f) => f.assertionResults.map((a) => ({ title: a.title, status: a.status, message: a.failureMessages.join(' ') })));
    }
    rmSync(dir, { recursive: true, force: true });
    return this;
  }
  /** How the child ended: killed by the ceiling (signal) or exited (status). */
  get ended(): { status: number | null; signal: string | null } {
    return this.exit;
  }
  get all(): Array<{ title: string; status: string; message: string }> {
    return this.results;
  }
  of(prefix: string): { title: string; status: string; message: string } | undefined {
    return this.results.find((r) => r.title.startsWith(prefix));
  }
}

describe('test budget — a test over the DEFAULT (8.5s) WITHOUT an explicit timeout is RED, named (the DERIVED rule, vitest.config.ts)', () => {
  it('the rule lives in the REAL config: the default testTimeout is 8500 ms (derived, oopPO 2026-10-06)', () => {
    expect(config.test?.testTimeout).toBe(8500);
  });

  it('the fixture config selects ONLY the fixture — never the suite (no child run can spawn itself again)', () => {
    const listed = Child.spawnSync(process.execPath, ['node_modules/vitest/vitest.mjs', 'list', '--config', FIXTURE_CONFIG, '--filesOnly'], {
      encoding: 'utf8',
      stdio: 'pipe',
      timeout: CHILD_CEILING,
      killSignal: 'SIGKILL',
    });
    expect(listed.signal, 'vitest list was killed by the child ceiling').toBeNull();
    const files = listed.stdout.split('\n').map((l) => l.replace(/^\[[^\]]*\]\s*/, '').trim()).filter((l) => l !== '');
    expect(files).toEqual([FIXTURE]);
  }, 20000);

  it('is failable: under the real config an unbudgeted over-default test times out, named; a budgeted one passes — and the child EXITED', () => {
    const run = new BudgetRun().init();
    expect(run.ended.signal, `the child vitest was KILLED after ${CHILD_CEILING}ms (hang or recursion) — it never exited`).toBeNull();
    expect(run.ended.status, 'the child exits 1: exactly the unbudgeted fixture test fails').toBe(1);
    expect(run.all).toHaveLength(2); // the child run saw the fixture, never an empty report
    expect(run.of('unbudgeted-slow')?.status).toBe('failed');
    expect(run.of('unbudgeted-slow')?.message).toMatch(/timed out in 8500ms/);
    expect(run.of('budgeted-slow')?.status).toBe('passed');
  }, 45000); // STRUCTURAL: above CHILD_CEILING (40000) so a killed child surfaces as the NAMED red; measured 18262ms solo
});
