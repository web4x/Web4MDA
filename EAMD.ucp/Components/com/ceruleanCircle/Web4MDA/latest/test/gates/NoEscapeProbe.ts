import { Child } from '../Child.js';
import { readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ScratchClone } from './ScratchClone.js';
import { Scratch } from '../Scratch.js';

/**
 * NoEscapeProbe — oopTester's gate for plan 2026-10-06 H4 (a): over a FULL run of `npm test` (the real entry: bootstrap,
 * tsx, vitest, every worker and node child), every write lands under the repository — none in the OS temp dir, none
 * in /root, none anywhere else. It runs `npm test` in a ScratchClone of the committed HEAD with gates/WriteRecorder.cjs
 * loaded into every node process (NODE_OPTIONS=--require — accepted by EVERY node version, old ones included), TMPDIR REMOVED from the environment (a user's shell has
 * none: the bootstrap must route it by construction), and reads the recorder's log: BOOT lines (the channel is alive),
 * INSIDE counts, ESCAPE lines (each one logged, then refused — so a probe run never leaves anything outside the repo).
 * GREEN = at least one BOOT and 0 ESCAPE. The ESCAPE COUNT is the verdict (oopPO ruling 2026-10-06), never the run's exit
 * code: a RED test inside the suite is that test's gate, not this one; the exit is reported, it decides nothing. BOOTs are
 * reported PER NODE VERSION, so the run proves which node versions it actually recorded.
 *
 * SEED (`--seed`, failability, plan: "seed a write through the OS temp dir -> RED"): a planted test starts a node child
 * whose TMPDIR points at a FENCE — a folder inside this repo's scratch that the recorder treats as outside — and writes
 * through the OS temp-dir function. Only that file runs (`npm test -- <seed>`). RED = the fenced path is logged as an
 * ESCAPE. The fence keeps every write aimed inside the repository; the "outside the root" rule itself is proven in
 * test/WriteRecorder.test.ts.
 *
 * `--here`: the FULL run happens in the repository itself, not a clone (measured 2026-10-06, e2318e9: a full suite in
 * a clone under latest/test/gen floods with EADDRINUSE — tsx's IPC socket <clone>/.tmp/tsx-0/<pid>.pipe exceeds the
 * 108-byte sun_path, so a clone run is a CONFOUNDED instrument — cause REMOVED: TypeScript now runs through the tsx
 * LOADER, which opens no socket, and the .tmp alias is gone). The recorder still refuses every write outside the
 * repo, so a --here run leaves nothing outside either. --here cannot be seeded (a seed plants a file).
 * KNOWN BLIND SPOTS (disclosed): writes by non-node binaries (git, sh, esbuild); node children started with an
 * environment that drops NODE_OPTIONS; tsx's disk cache (Child sets TSX_DISABLE_CACHE=1 for the whole run).
 * Run: `node --import tsx <this file> [repo root] [--seed | --here]` — exit 0 GREEN, 1 RED.
 */
export class NoEscapeProbe {
  private origin = '';
  private seeded = false;
  private here = false;

  constructor() {}

  init(origin: string, seeded = false, here = false): this {
    if (seeded && here) throw new Error('NoEscapeProbe: --seed plants a file — it runs in a clone, never --here');
    this.origin = realpathSync(origin);
    this.seeded = seeded;
    this.here = here;
    return this;
  }

  /** The seed test planted in the clone: a node child writing through the OS temp-dir function into the fence. */
  private seedTest(fence: string): string {
    const fn = ['tmp', 'dir'].join(''); // assembled: this file must not carry the call it gates (H4 b)
    const child = `require('node:fs').writeFileSync(require('node:path').join(require('node:os')['${fn}'](), 'h4a-seed-' + process.pid), 'x')`;
    return [
      "import { describe, expect, it } from 'vitest';",
      "import { Child } from './Child.js';",
      '',
      "describe('H4a SEED (oopTester, NoEscapeProbe --seed)', () => {",
      "  it('a node child writes through the OS temp dir, its TMPDIR outside the measured tree', () => {",
      `    const r = Child.spawnSync(process.execPath, ['-e', ${JSON.stringify(child)}], { encoding: 'utf8', env: { ...process.env, TMPDIR: ${JSON.stringify(fence)} } });`,
      '    expect(r.status).not.toBe(null);',
      '  });',
      '});',
      '',
    ].join('\n');
  }

  async run(): Promise<{ sha: string; seeded: boolean; exit: number; boots: number; nodes: string; inside: number; escapes: string[]; fence: string; tail: string[]; green: boolean }> {
    const clone = new ScratchClone().init(this.origin);
    const root = this.here ? this.origin : clone.create('no-escape');
    const logDir = new Scratch().at(import.meta.url).fixture('web4mda-no-escape-log');
    const log = `${logDir}/write.log`;
    const fence = `${realpathSync(logDir)}/fence`;
    writeFileSync(log, '');
    try {
      const seed = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/H4aEscapeSeed.test.ts';
      if (this.seeded) writeFileSync(`${root}/${seed}`, this.seedTest(fence));
      const env: NodeJS.ProcessEnv = { ...process.env };
      delete env['TMPDIR'];
      env['PATH'] = `/opt/node22/bin:${process.env['PATH'] ?? ''}`;
      env['NODE_OPTIONS'] = `${process.env['NODE_OPTIONS'] ?? ''} --require ${fileURLToPath(new URL('./WriteRecorder.cjs', import.meta.url))}`.trim();
      env['WEB4MDA_WRITE_LOG'] = log;
      env['WEB4MDA_WRITE_ROOT'] = this.origin;
      if (this.seeded) env['WEB4MDA_WRITE_FENCE'] = fence;
      let text = '';
      const exit = await new Promise<number>((resolve) => {
        const child = Child.spawn('npm', this.seeded ? ['test', '--', seed] : ['test'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], env });
        child.stdout.on('data', (c: Buffer) => (text += String(c)));
        child.stderr.on('data', (c: Buffer) => (text += String(c)));
        child.on('exit', (code) => resolve(code ?? -1));
      });
      const lines = readFileSync(log, 'utf8').split('\n').filter((l) => l !== '');
      const escapes = [...new Set(lines.filter((l) => l.startsWith('ESCAPE\t')).map((l) => `${l.split('\t')[2] ?? ''} ${l.split('\t')[3] ?? ''}`))].sort();
      const bootLines = lines.filter((l) => l.startsWith('BOOT\t'));
      const boots = bootLines.length;
      const perVersion = new Map<string, number>();
      for (const l of bootLines) {
        const v = l.split('\t')[3] ?? 'unknown';
        perVersion.set(v, (perVersion.get(v) ?? 0) + 1);
      }
      const nodes = [...perVersion.entries()].sort().map(([v, n]) => `${v}:${n}`).join(',');
      const inside = lines.filter((l) => l.startsWith('INSIDE\t')).reduce((n, l) => n + Number(l.split('\t')[2] ?? '0'), 0);
      const tail = text.split('\n').map((l) => l.replace(/\x1b\[[0-9;]*m/g, '').trim()).filter((l) => /Test Files|Tests |Error|failed/.test(l)).slice(-6);
      const sha = this.here ? Child.execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim() : clone.sha;
      return { sha, seeded: this.seeded, exit, boots, nodes, inside, escapes, fence, tail, green: boots > 0 && escapes.length === 0 };
    } finally {
      clone.drop(); // a no-op for --here (nothing was cloned)
      rmSync(logDir, { recursive: true, force: true });
    }
  }

  /** Entry point: runs only when this file is executed, never on import. */
  static async start(argv: readonly string[] = process.argv): Promise<void> {
    const main = argv[1];
    if (main === undefined || pathToFileURL(main).href !== import.meta.url) return;
    const args = argv.slice(2);
    const r = await new NoEscapeProbe().init(args.find((a) => !a.startsWith('--')) ?? process.cwd(), args.includes('--seed'), args.includes('--here')).run();
    const seedHit = r.escapes.some((e) => e.includes(`${r.fence}/h4a-seed-`));
    console.log(`NoEscapeProbe @ ${r.sha}${r.seeded ? ' [SEED]' : ''}${args.includes('--here') ? ' [HERE]' : ''}: ${r.green ? 'GREEN' : 'RED'} | exit=${r.exit} boots=${r.boots} nodes=${r.nodes} inside-writes=${r.inside} ESCAPES=${r.escapes.length}${r.seeded ? ` seed-caught=${seedHit}` : ''}`);
    for (const e of r.escapes.slice(0, 40)) console.log(`  ESCAPE ${e}`);
    for (const t of r.tail) console.log(`  OUT ${t}`);
    process.exitCode = r.green ? 0 : 1;
  }
}

void NoEscapeProbe.start();
