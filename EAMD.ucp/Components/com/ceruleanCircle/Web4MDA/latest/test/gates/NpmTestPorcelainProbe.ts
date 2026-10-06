import { Child } from '../Child.js';
import { readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ScratchClone } from './ScratchClone.js';
import { Scratch } from '../Scratch.js';

/**
 * NpmTestPorcelainProbe — oopTester's gate for plan 2026-10-06 H4 (d) / spec/bootstrap.md AC19c: `git status
 * --porcelain`, read WHOLE, is identical before and after `npm test` — the WHOLE verb (bootstrap, provisioning, tsx,
 * the entry point, vitest), not only the vitest window that test/TrackedTree.ts (the in-run AC19c net) can see.
 * It runs `npm test` in a ScratchClone of the committed HEAD (TMPDIR removed: a user's shell has none).
 * GREEN = exit 0 and porcelain(before) === porcelain(after), byte for byte.
 *
 * SEED (`--seed`, failability): the clone's scripts/bootstrap.mjs writes an untracked `h4d-stray.txt` at the repo root
 * BEFORE it hands over to the entry point — outside the window of the in-run net — and one trivial test file runs
 * (`npm test -- <it>`). RED = the porcelain gains `?? h4d-stray.txt` (while the in-run net, blind to the bootstrap
 * stage, lets the run exit 0: the reason this outer gate exists). The seed lives only in the clone.
 * `--here`: the FULL run happens in the repository itself (its porcelain is the one compared), not a clone — a full
 * suite in a clone under latest/test/gen is a CONFOUNDED instrument (measured 2026-10-06, e2318e9: EADDRINUSE flood,
 * tsx's IPC socket path in the clone exceeds the 108-byte sun_path). --here cannot be seeded (a seed edits files).
 * Run: `node --import tsx <this file> [repo root] [--seed | --here]` — exit 0 GREEN, 1 RED.
 */
export class NpmTestPorcelainProbe {
  private origin = '';
  private seeded = false;
  private here = false;

  constructor() {}

  init(origin: string, seeded = false, here = false): this {
    if (seeded && here) throw new Error('NpmTestPorcelainProbe: --seed edits files — it runs in a clone, never --here');
    this.origin = realpathSync(origin); // a RELATIVE origin made ScratchClone link node_modules -> ./node_modules (a self-loop): measured, fixed here
    this.seeded = seeded;
    this.here = here;
    return this;
  }

  private porcelain(root: string): string {
    return Child.execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' });
  }

  /** Plants the seed in the clone: the bootstrap writes a stray file first; one trivial test is the run. */
  private seed(root: string): string {
    const bootstrap = `${root}/scripts/bootstrap.mjs`;
    const text = readFileSync(bootstrap, 'utf8');
    const anchor = "const root = new URL('../', import.meta.url);";
    if (!text.includes(anchor)) throw new Error(`NpmTestPorcelainProbe: the seed anchor is gone from scripts/bootstrap.mjs: ${anchor}`);
    // a STATIC import (hoisted in ESM) and a SYNC write: the bootstrap blocks in spawnSync and then exits, so a dynamic
    // import's callback would never run and the seed would be inert
    writeFileSync(bootstrap, text.replace(anchor, `${anchor}\nimport { writeFileSync as h4dWrite } from 'node:fs';\nh4dWrite(new URL('h4d-stray.txt', root), 'h4d seed');`));
    const trivial = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/H4dTrivial.test.ts';
    writeFileSync(`${root}/${trivial}`, "import { expect, it } from 'vitest';\nit('H4d trivial', () => {\n  expect(1).toBe(1);\n});\n");
    return trivial;
  }

  async run(): Promise<{ sha: string; seeded: boolean; exit: number; before: string; after: string; tail: string[]; green: boolean }> {
    const clone = new ScratchClone().init(this.origin);
    const root = this.here ? this.origin : clone.create('npm-test-porcelain');
    try {
      const only = this.seeded ? this.seed(root) : '';
      // npm's own debug log + update-notifier stamp go to /root/.npm on EVERY npm/npx call (H4 a finding): redirected for
      // this probe's run so measuring never writes outside the repo (H0). logs-DIR, never logs-max=0: measured, logs-max=0
      // makes npm DELETE the existing logs. The folder is outside the clone, so the porcelain measured is untouched.
      const npmLogs = new Scratch().at(import.meta.url).fixture('web4mda-npm-logs');
      const env: NodeJS.ProcessEnv = { ...process.env, PATH: `/opt/node22/bin:${process.env['PATH'] ?? ''}`, npm_config_logs_dir: npmLogs, npm_config_update_notifier: 'false' };
      delete env['TMPDIR'];
      const before = this.porcelain(root);
      let text = '';
      const exit = await new Promise<number>((resolve) => {
        const child = Child.spawn('npm', only === '' ? ['test'] : ['test', '--', only], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], env });
        child.stdout.on('data', (c: Buffer) => (text += String(c)));
        child.stderr.on('data', (c: Buffer) => (text += String(c)));
        child.on('exit', (code) => resolve(code ?? -1));
      });
      const after = this.porcelain(root);
      rmSync(npmLogs, { recursive: true, force: true }); // this run's own folder, made above
      const clean = text.split('\n').map((l) => l.replace(/\x1b\[[0-9;]*m/g, '').trim()).filter((l) => l !== '');
      const tail = exit === 0 ? clean.filter((l) => /Test Files|Tests |AC19c|Error|failed/.test(l)).slice(-6) : clean.slice(-12); // a non-zero exit shows its own last lines
      const sha = this.here ? Child.execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim() : clone.sha;
      return { sha, seeded: this.seeded, exit, before, after, tail, green: exit === 0 && before === after };
    } finally {
      if (this.here || (process.env['WEB4MDA_PROBE_KEEP'] ?? '') === '') clone.drop(); // a no-op for --here (nothing cloned)
      else console.log(`  KEPT clone ${root}`); // optional, for diagnosis: the clone stays (inside the repo's scratch)
    }
  }

  /** Entry point: runs only when this file is executed, never on import. */
  static async start(argv: readonly string[] = process.argv): Promise<void> {
    const main = argv[1];
    if (main === undefined || pathToFileURL(main).href !== import.meta.url) return;
    const args = argv.slice(2);
    const r = await new NpmTestPorcelainProbe().init(args.find((a) => !a.startsWith('--')) ?? process.cwd(), args.includes('--seed'), args.includes('--here')).run();
    const lines = (s: string): string[] => s.split('\n').filter((l) => l !== '');
    const gained = lines(r.after).filter((l) => !lines(r.before).includes(l));
    const lost = lines(r.before).filter((l) => !lines(r.after).includes(l));
    console.log(`NpmTestPorcelainProbe @ ${r.sha}${r.seeded ? ' [SEED]' : ''}: ${r.green ? 'GREEN' : 'RED'} | exit=${r.exit} porcelain before=${lines(r.before).length} after=${lines(r.after).length} identical=${r.before === r.after}`);
    for (const l of gained) console.log(`  GAINED ${l}`);
    for (const l of lost) console.log(`  LOST ${l}`);
    for (const t of r.tail) console.log(`  OUT ${t}`);
    process.exitCode = r.green ? 0 : 1;
  }
}

void NpmTestPorcelainProbe.start();
