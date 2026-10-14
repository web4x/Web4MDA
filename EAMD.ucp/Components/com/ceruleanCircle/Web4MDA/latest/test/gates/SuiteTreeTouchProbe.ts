import { Child } from '../Child.js';
import { cpSync, readFileSync, rmSync, statSync } from 'node:fs';
import { cpus, loadavg } from 'node:os';
import { pathToFileURL } from 'node:url';
import { ScratchClone } from './ScratchClone.js';
import { Scratch } from '../Scratch.js';

/**
 * SuiteTreeTouchProbe — oopTester's gate for spec/component-model.md AC2b (b): "no test rewrites the committed tree".
 * It runs the FULL suite in a ScratchClone of the committed HEAD and compares inode + mtime of EVERY tracked file
 * before vs after — scanning the hazard (any write to a tracked file), not one actor. NEVER git status: a
 * content-identical rewrite is invisible to git (measured on ebdf7d6: 536 tracked files rewritten, 0 dirty after).
 * It can repeat the suite N times on the same clone and counts RED runs (the flake half of AC2b).
 * GREEN = every run: exit code 0, 0 tracked files touched and 0 failed tests. The EXIT CODE is recorded because a global
 * setup/teardown verdict never reaches the test counts (b37b822: 445 passed, JSON success true, exit 1).
 * Run: `node --import tsx test/gates/SuiteTreeTouchProbe.ts [repo root] [runs=1]` — exit 0 GREEN, 1 RED.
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

  async run(): Promise<{ sha: string; tracked: number; runs: Array<{ exit: number; load: string; stderr: string[]; passed: number; failed: number; skipped: number; total: number; touched: string[]; failures: string[] }>; green: boolean }> {
    const clone = new ScratchClone().init(this.origin);
    const root = clone.create('suite-tree-touch');
    try {
      const tracked = Child.execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\0').filter((f) => f !== '');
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
      // the report lives OUTSIDE the measured tree: inside it, its first appearance tripped the AC19c second net
      // (git status '?? .suite-tree-touch.json') on run 1 of every batch — a self-inflicted RED (cf8df48)
      const reportDir = new Scratch().at(import.meta.url).fixture('web4mda-suite-report');
      const out = `${reportDir}/suite.json`;
      const results = [];
      for (let n = 0; n < this.runs; n += 1) {
        const before = snapshot();
        let text = '';
        const exit = await new Promise<number>((resolve) => {
          const child = Child.spawn('npx', ['vitest', 'run', '--reporter=json', `--outputFile=${out}`], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, PATH: `/opt/node22/bin:${process.env['PATH'] ?? ''}` } });
          child.stdout.on('data', (c: Buffer) => (text += String(c)));
          child.stderr.on('data', (c: Buffer) => (text += String(c)));
          child.on('exit', (code) => resolve(code ?? -1));
        });
        // an exit-only verdict (global setup/teardown, unhandled error) never reaches the counts: keep its lines
        const lines = text.split('\n').map((l) => l.replace(/\x1b\[[0-9;]*m/g, '').trim());
        const at = lines.findIndex((l) => l.includes('AC19c'));
        const porcelain = at < 0 ? [] : lines.slice(at + 1, at + 16).filter((l) => l !== ''); // WHICH file: the before/after git status
        const stderr = [...new Set([...lines.filter((l) => /Error|AC2b|AC19c|Unhandled|TREE INTEGRITY|timed out/.test(l)).map((l) => l.slice(0, 220)), ...porcelain])].slice(0, 24);
        const after = snapshot();
        const keep = process.env['SUITE_PROBE_KEEP']; // optional: keep each run's full JSON (durations) outside the tree
        if (keep !== undefined && keep !== '') cpSync(out, `${keep}/run${n + 1}.json`);
        const r = JSON.parse(readFileSync(out, 'utf8')) as { numPassedTests: number; numFailedTests: number; numPendingTests: number; numTotalTests: number; testResults: Array<{ name: string; assertionResults: Array<{ status: string; title: string; duration?: number | null; failureMessages?: string[] }> }> };
        results.push({
          stderr,
          load: `${loadavg()[0]?.toFixed(1) ?? '?'}/${cpus().length} cpu`, // host contention at the end of the run: other agents share it
          exit, // the ONLY channel of a global setup/teardown verdict — test counts stay green (measured on b37b822)
          passed: r.numPassedTests,
          failed: r.numFailedTests,
          skipped: r.numPendingTests,
          total: r.numTotalTests,
          touched: tracked.filter((f) => before.get(f) !== after.get(f)),
          failures: r.testResults.flatMap((t) =>
            t.assertionResults
              .filter((a) => a.status === 'failed')
              .map((a) => `${t.name.slice(root.length + 1)} :: ${a.title} (${Math.round(a.duration ?? 0)} ms) :: ${(a.failureMessages?.[0] ?? '').split('\n')[0]?.slice(0, 200) ?? ''}`),
          ),
        });
      }
      rmSync(reportDir, { recursive: true, force: true });
      return {
        sha: clone.sha,
        tracked: tracked.length,
        runs: results,
        green: results.every((x) => x.exit === 0 && x.touched.length === 0 && x.failed === 0),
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
    const red = r.runs.filter((x) => x.exit !== 0 || x.touched.length > 0 || x.failed > 0).length;
    console.log(`SuiteTreeTouchProbe @ ${r.sha}: ${r.green ? 'GREEN' : 'RED'} | runs=${r.runs.length} RED=${red} | tracked=${r.tracked}`);
    r.runs.forEach((x, n) => {
      const byTop: Record<string, number> = {};
      for (const f of x.touched) byTop[f.split('/')[0] ?? ''] = (byTop[f.split('/')[0] ?? ''] ?? 0) + 1;
      console.log(`  run ${n + 1}: EXIT=${x.exit} load=${x.load} passed=${x.passed} failed=${x.failed} skipped=${x.skipped} total=${x.total} TOUCHED=${x.touched.length} ${JSON.stringify(byTop)}`);
      for (const f of x.failures.slice(0, 3)) console.log(`    RED ${f}`);
      if (x.exit !== 0) for (const l of x.stderr) console.log(`    OUT ${l}`);
    });
    process.exitCode = r.green ? 0 : 1;
  }
}

void SuiteTreeTouchProbe.start();
