import { execFileSync, spawn } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ScratchClone } from './ScratchClone.js';

/**
 * SuiteTreeTouchProbe — oopTester's gate for spec/component-model.md AC2b (b): "no test rewrites the committed tree".
 * It runs the FULL suite in a ScratchClone of the committed HEAD and compares inode + mtime of EVERY tracked file
 * before vs after — scanning the hazard (any write to a tracked file), not one actor. NEVER git status: a
 * content-identical rewrite is invisible to git (measured on ebdf7d6: 536 tracked files rewritten, 0 dirty after).
 * It can repeat the suite N times on the same clone and counts RED runs (the flake half of AC2b).
 * GREEN = every run: 0 tracked files touched and 0 failed tests.
 * Run: `node_modules/.bin/tsx test/gates/SuiteTreeTouchProbe.ts [repo root] [runs=1]` — exit 0 GREEN, 1 RED.
 */
export class SuiteTreeTouchProbe {
  private origin = '';
  private runs = 1;

  constructor() {}

  init(origin: string, runs = 1): this {
    this.origin = origin;
    this.runs = runs;
    return this;
  }

  async run(): Promise<{ sha: string; tracked: number; runs: Array<{ passed: number; failed: number; skipped: number; total: number; touched: string[]; failures: string[] }>; green: boolean }> {
    const clone = new ScratchClone().init(this.origin);
    const root = clone.create('suite-tree-touch');
    try {
      const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter((f) => f !== '');
      const snapshot = (): Map<string, string> =>
        new Map(
          tracked.map((f) => {
            try {
              const s = statSync(`${root}/${f}`);
              return [f, `${s.ino}:${s.mtimeMs}`];
            } catch {
              return [f, 'absent'];
            }
          }),
        );
      const out = `${root}/.suite-tree-touch.json`;
      const results = [];
      for (let n = 0; n < this.runs; n += 1) {
        const before = snapshot();
        await new Promise<void>((resolve) => {
          spawn('npx', ['vitest', 'run', '--reporter=json', `--outputFile=${out}`], { cwd: root, stdio: 'ignore', env: { ...process.env, PATH: `/opt/node22/bin:${process.env['PATH'] ?? ''}` } }).on('exit', () => resolve());
        });
        const after = snapshot();
        const r = JSON.parse(readFileSync(out, 'utf8')) as { numPassedTests: number; numFailedTests: number; numPendingTests: number; numTotalTests: number; testResults: Array<{ name: string; assertionResults: Array<{ status: string; title: string }> }> };
        results.push({
          passed: r.numPassedTests,
          failed: r.numFailedTests,
          skipped: r.numPendingTests,
          total: r.numTotalTests,
          touched: tracked.filter((f) => before.get(f) !== after.get(f)),
          failures: r.testResults.flatMap((t) => t.assertionResults.filter((a) => a.status === 'failed').map((a) => `${t.name.split('/').pop() ?? ''}: ${a.title}`)),
        });
      }
      return {
        sha: clone.sha,
        tracked: tracked.length,
        runs: results,
        green: results.every((x) => x.touched.length === 0 && x.failed === 0),
      };
    } finally {
      clone.drop();
    }
  }

  /** Entry point: runs only when this file is executed, never on import. */
  static async start(argv: readonly string[] = process.argv): Promise<void> {
    const main = argv[1];
    if (main === undefined || pathToFileURL(main).href !== import.meta.url) return;
    const r = await new SuiteTreeTouchProbe().init(argv[2] ?? process.cwd(), Number(argv[3] ?? '1')).run();
    const red = r.runs.filter((x) => x.touched.length > 0 || x.failed > 0).length;
    console.log(`SuiteTreeTouchProbe @ ${r.sha}: ${r.green ? 'GREEN' : 'RED'} | runs=${r.runs.length} RED=${red} | tracked=${r.tracked}`);
    r.runs.forEach((x, n) => {
      const byTop: Record<string, number> = {};
      for (const f of x.touched) byTop[f.split('/')[0] ?? ''] = (byTop[f.split('/')[0] ?? ''] ?? 0) + 1;
      console.log(`  run ${n + 1}: passed=${x.passed} failed=${x.failed} skipped=${x.skipped} total=${x.total} TOUCHED=${x.touched.length} ${JSON.stringify(byTop)}`);
      for (const f of x.failures.slice(0, 3)) console.log(`    RED ${f}`);
    });
    process.exitCode = r.green ? 0 : 1;
  }
}

void SuiteTreeTouchProbe.start();
