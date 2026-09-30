import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { describe, expect, it } from 'vitest';
import { PlantUmlServer } from '../src/PlantUmlServer.js';
import { Generated } from './Generated.js';

/**
 * The REAL generation pipeline as a child process — bare `npm start`, the ONE verb (the chain lives in `Web4MDA.generate()`, not package.json) —
 * never the in-process shortcut (an in-process gate was blind twice: e822a9f dropped gen/oosh, a dropped
 * `M1Catalog.start()` made step 1 a silent no-op while tests stayed green). spec/mof.md §6 root gate.
 */
class Pipeline {
  private root = '';
  constructor() {}
  init(root: string): this {
    this.root = root;
    return this;
  }
  /**
   * Runs the REAL pipeline as the customer does — bare `npm start`, the ONE verb (bootstrap.md rule 1); answers the
   * paths the steps PRINTED (what they claim to have produced). The chain now lives in `Web4MDA.generate()`, not in
   * package.json (spec/mof.md §6, amended by bootstrap.md).
   */
  run(): string[] {
    const out = execFileSync('npm', ['start'], { cwd: this.root, stdio: 'pipe', env: { ...process.env, PATH: `/opt/node22/bin:${process.env['PATH'] ?? ''}` } }).toString();
    return out.split('\n').filter((l) => l.startsWith('gen/')).sort();
  }
  /** Every file under gen/, relative, sorted. */
  files(): string[] {
    const out: string[] = [];
    const walk = (dir: string): void => {
      for (const e of readdirSync(`${this.root}/${dir}`, { withFileTypes: true })) {
        if (e.isDirectory()) walk(`${dir}/${e.name}`);
        else out.push(`${dir}/${e.name}`);
      }
    };
    walk('gen');
    return out.sort();
  }
  /** A fingerprint of gen/ — content of every file. */
  fingerprint(): string {
    const h = createHash('sha256');
    for (const f of this.files()) h.update(f).update(readFileSync(`${this.root}/${f}`));
    return h.digest('hex');
  }
}

/** A scratch copy of the repository to seed breakage into — the real scripts run there, the real gen/ stays untouched. */
class Scratch {
  private dir = '';
  constructor() {}
  init(): this {
    this.dir = mkdtempSync(`${tmpdir()}/web4mda-pipeline-`);
    for (const f of ['package.json', 'tsconfig.json']) cpSync(f, `${this.dir}/${f}`);
    for (const d of ['src', 'gen', 'scripts']) cpSync(d, `${this.dir}/${d}`, { recursive: true });
    symlinkSync(`${process.cwd()}/node_modules`, `${this.dir}/node_modules`);
    return this;
  }
  get root(): string {
    return this.dir;
  }
  edit(file: string, from: string | RegExp, to: string): void {
    const s = readFileSync(`${this.dir}/${file}`, 'utf8');
    if (typeof from === 'string') expect(s, `${file} must contain the seed target`).toContain(from);
    writeFileSync(`${this.dir}/${file}`, s.replace(from, to));
  }
  drop(): void {
    rmSync(this.dir, { recursive: true, force: true });
  }
}

describe('ROOT GATE — committed gen/ == what the REAL pipeline produces (bare `npm start`, child process; spec/mof.md §6 as amended by bootstrap.md)', () => {
  const gen = new Generated().init(); // eamd-ucp AC5: every generated path is ASKED of the layout
  it('the real pipeline runs green, PRINTS every committed gen/ file (every artifact is produced), and leaves git status gen empty', async () => {
    const pipeline = new Pipeline().init(process.cwd());
    const svgReachable = await new PlantUmlServer().init().isReachable();
    const printed = pipeline.run();
    const committed = execFileSync('git', ['ls-files', 'gen'], { stdio: 'pipe' }).toString().split('\n').filter((l) => l !== '').sort();
    const expected = committed.filter((f) => svgReachable || !f.endsWith('.svg'));
    const notProduced = expected.filter((f) => !printed.includes(f));
    expect(notProduced, 'committed under gen/ but produced by no script (orphan or lost step)').toEqual([]);
    const notCommitted = printed.filter((f) => !committed.includes(f));
    expect(notCommitted, 'produced by the pipeline but not committed').toEqual([]);
    const dirty = execFileSync('git', ['status', '--porcelain', '--', 'gen'], { stdio: 'pipe' }).toString();
    expect(dirty, 'the real pipeline changed committed gen/ — commit the regenerate, or the model and gen/ drifted').toBe('');
    expect(printed.length).toBeGreaterThan(200);
  }, 15000); // max 5.9s over 3 full-load runs; budget = 2.5x max rounded up to 5s

  it('is failable: a dropped `M1Catalog.start()` makes step 1 a silent no-op — the printed list no longer covers the generated TypeScript → RED', () => {
    const scratch = new Scratch().init();
    try {
      scratch.edit('src/MOF/M1/M1Catalog.ts', '\nM1Catalog.start();\n', '\n');
      const printed = new Pipeline().init(scratch.root).run();
      expect(printed.some((p) => p.includes('/src/ts/'))).toBe(false);
      expect(printed).toContain(gen.packageFile('Web4MDA-graph.puml', 'src', 'puml')); // later steps still run: the loss is silent without the coverage check
    } finally {
      scratch.drop();
    }
  }, 20000); // max 6.3s over 3 full-load runs; budget = 2.5x max rounded up to 5s

  it('is failable: a step removed from the `generate` chain — its artifacts are not produced → RED', () => {
    const scratch = new Scratch().init();
    try {
      scratch.edit('src/Web4MDA.ts', "'src/MOF/M1/M1Graph.ts', ", ''); // drop the graph step from the class that owns the chain
      const pipeline = new Pipeline().init(scratch.root);
      const printed = pipeline.run();
      expect(printed).not.toContain(gen.packageFile('Web4MDA-interfaces.puml', 'src', 'puml'));
      expect(pipeline.files()).toContain(gen.packageFile('Web4MDA-interfaces.puml', 'src', 'puml')); // committed but now orphaned
    } finally {
      scratch.drop();
    }
  }, 15000); // max 4.9s over 3 full-load runs; budget = 2.5x max rounded up to 5s

  it('is failable: a stale committed gen file — the real pipeline rewrites it, so gen/ is not what was committed → RED', () => {
    const scratch = new Scratch().init();
    try {
      scratch.edit(gen.classFile('Web4MDA', 'ts', 'Web4MDA.ts'), /export class Web4MDA/, '// STALE\nexport class Web4MDA');
      const pipeline = new Pipeline().init(scratch.root);
      const before = pipeline.fingerprint();
      pipeline.run();
      expect(pipeline.fingerprint()).not.toBe(before);
      expect(readFileSync(`${scratch.root}/${gen.classFile('Web4MDA', 'ts', 'Web4MDA.ts')}`, 'utf8')).not.toContain('// STALE');
    } finally {
      scratch.drop();
    }
  }, 20000); // max 6.4s over 3 full-load runs; budget = 2.5x max rounded up to 5s

  it('is failable: a script that writes to the WRONG path shows up as not-committed output and an orphaned committed file', () => {
    const scratch = new Scratch().init();
    try {
      scratch.edit('src/MOF/M1/M1Graph.ts', 'const puml = pumlDir.file(`${this.name}.puml`);', 'const puml = pumlDir.file(`${this.name}.wrong.puml`);'); // the writer routes through the file units since spec 12 inc 2
      const pipeline = new Pipeline().init(scratch.root);
      const printed = pipeline.run();
      expect(printed).toContain(gen.packageFile('Web4MDA-graph.wrong.puml', 'src', 'puml'));
      expect(printed).not.toContain(gen.packageFile('Web4MDA-graph.puml', 'src', 'puml'));
    } finally {
      scratch.drop();
    }
  }, 20000); // max 6.1s over 3 full-load runs; budget = 2.5x max rounded up to 5s

  it('is failable: a step that EXITS NON-ZERO mid-chain fails the whole pipeline (seed -> RED)', () => {
    const scratch = new Scratch().init();
    try {
      // a step that exits non-zero, injected into the chain the class owns
      scratch.edit('src/Web4MDA.ts', "'src/MOF/M1/M1Graph.ts'", "'src/Failing.ts', 'src/MOF/M1/M1Graph.ts'");
      writeFileSync(`${scratch.root}/src/Failing.ts`, 'globalThis.process?.exit(1);\n');
      expect(() => new Pipeline().init(scratch.root).run()).toThrow(); // generate() throws on a non-zero step -> npm start exits non-zero -> RED
    } finally {
      scratch.drop();
    }
  }, 15000); // an EXPLICIT budget sized to its cost (~4.1s measured under full load) - never the 2.5s default, never 60s (that would hide a 10x slowdown)
});
