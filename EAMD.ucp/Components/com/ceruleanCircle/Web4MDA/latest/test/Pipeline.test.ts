// test-support: the real generation PROCESS, bare `npm start` (H5m-3: declared, <=2 src assertions)
// vitest-solo: spawns npm/node/tsc/tsx child processes — a CPU contention source AND victim (oopTester timeout-class-c41c2a8)
import { Child } from './Child.js';
import { createHash } from 'node:crypto';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { Scratch } from './Scratch.js';
import { describe, expect, it } from 'vitest';
import { PlantUmlServer } from '../../PlantUmlServer/latest/src/ts/EAM/layer2/PlantUmlServer.js';
import { Generated } from './Generated.js';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';

/** What the pipeline GENERATES (spec 12 rule 6 a) — derived from the generator, never a directory list. */
const GENERATOR = new M1Catalog().init();

/** The committed GENERATED surface, read from git: the generated files in EAMD.ucp/Components/ (a path under the retired gen/ stays listed, so one reappearing is SEEN). */
const SURFACE = {
  committed(): string[] {
    const tracked = Child.execFileSync('git', ['ls-files', 'gen', 'EAMD.ucp/Components'], { stdio: 'pipe' }).toString().split('\n').filter((l) => l !== '');
    return tracked.filter((l) => l.startsWith('gen/') || GENERATOR.isGenerated(l)).sort();
  },
  status(): string {
    const lines = Child.execFileSync('git', ['status', '--porcelain', '--untracked-files=all', '--', 'gen', 'EAMD.ucp/Components'], { stdio: 'pipe' }).toString().split('\n').filter((l) => l !== '');
    return lines.filter((l) => l.slice(3).startsWith('gen/') || GENERATOR.isGenerated(l.slice(3))).join('\n');
  },
};

/**
 * The REAL generation pipeline as a child process — bare `npm start`, the ONE verb (the chain lives in `Web4MDA.generate()`, not package.json) —
 * never the in-process shortcut (an in-process gate was blind twice: e822a9f dropped the OOSH output, a dropped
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
    const out = Child.execFileSync('npm', ['start'], { cwd: this.root, stdio: 'pipe', env: { ...process.env, PATH: `/opt/node22/bin:${process.env['PATH'] ?? ''}` } }).toString();
    return out.split('\n').filter((l) => l.startsWith('gen/') || GENERATOR.isGenerated(l)).sort(); // every language written into EAMD.ucp/Components/ (spec 12 rule 6 a); a gen/ path is kept so a regression to it is SEEN as uncommitted output
  }
  /** Every GENERATED file, relative, sorted: the generated languages in EAMD.ucp/Components/ (spec 12 rule 6 a, inc 6 C4). */
  files(): string[] {
    const out: string[] = [];
    const walk = (dir: string): void => {
      for (const e of readdirSync(`${this.root}/${dir}`, { withFileTypes: true })) {
        if (e.isDirectory() && !new M1Catalog().isScratch(`${dir}/${e.name}`)) walk(`${dir}/${e.name}`);
        else out.push(`${dir}/${e.name}`);
      }
    };
    walk('EAMD.ucp/Components');
    return out.filter((f) => GENERATOR.isGenerated(f)).sort();
  }
  /** A fingerprint of the generated files — content of every file. */
  fingerprint(): string {
    const h = createHash('sha256');
    for (const f of this.files()) h.update(f).update(readFileSync(`${this.root}/${f}`));
    return h.digest('hex');
  }
}


/**
 * AC2b (a), checked on EVERY run and DETERMINISTICALLY (oopPO ruling): the inode of each generated file in a scratch tree,
 * snapshotted before the ONE real npm start of the root gate. `writeAtomic` renames a temp file into place, so a file it
 * rewrote carries a NEW inode; an in-place `write()` keeps the old one. No poll, no timing — a poll can pass by luck.
 */
class InodeStamps {
  private root = '';
  private inodes: Map<string, bigint> = new Map();
  constructor() {}
  init(root: string, files: string[]): this {
    this.root = root;
    for (const f of files) this.inodes.set(f, statSync(`${root}/${f}`, { bigint: true }).ino);
    return this;
  }
  /** The given files that were rewritten IN PLACE since the snapshot: same inode as before. */
  inPlace(files: string[]): string[] {
    return files.filter((f) => this.inodes.has(f) && statSync(`${this.root}/${f}`, { bigint: true }).ino === this.inodes.get(f));
  }
}

describe('ROOT GATE — the committed generated files (every language, in its component) == what the REAL pipeline produces (bare `npm start`, child process; spec/mof.md §6 as amended by bootstrap.md)', () => {
  const gen = new Generated().init(''); // eamd-ucp AC5: every generated path is ASKED of the layout
  it('the real pipeline runs green, PRINTS every committed generated file (every artifact is produced), and reproduces them byte for byte — in a SCRATCH copy, never the repo root (AC2b b)', async () => {
    const svgReachable = await new PlantUmlServer().init().isReachable();
    const committed = SURFACE.committed();
    const clean = SURFACE.status();
    expect(clean, 'the working generated files must BE the committed ones for the comparison below to mean "committed"').toBe('');
    const scratch = new Scratch().at(import.meta.url).init();
    // H3: the committed side of the comparison WITHOUT the scratch folder — the live tree holds test/gen, and during a run
    // that holds tsx's IPC sockets, which git diff cannot read (fatal 128, measured). A pristine copy is the committed state:
    // the working generated files were just proven to BE the committed ones (SURFACE.status above).
    const pristine = new Scratch().at(import.meta.url).fixture('pipeline-pristine');
    new Scratch().copy('EAMD.ucp/Components', `${pristine}/EAMD.ucp/Components`);
    const produced = new Scratch().at(import.meta.url).fixture('pipeline-produced'); // the run's tree, scratch-free (filled below)
    try {
      const stamps = new InodeStamps().init(scratch.root, committed);
      const printed = new Pipeline().init(scratch.root).run();
      expect(stamps.inPlace(printed), 'AC2b (a): generated files rewritten IN PLACE (same inode) — a writer bypasses writeAtomic').toEqual([]);
      const expected = committed.filter((f) => svgReachable || !f.endsWith('.svg'));
      const notProduced = expected.filter((f) => !printed.includes(f));
      expect(notProduced, 'committed as generated but produced by no script (orphan or lost step)').toEqual([]);
      const notCommitted = printed.filter((f) => !committed.includes(f));
      expect(notCommitted, 'produced by the pipeline but not committed').toEqual([]);
      expect(Child.spawnSync('test', ['-e', `${scratch.root}/gen`]).status, 'gen/ is retired: the real pipeline creates no gen/ (spec 12 inc 6 C4)').not.toBe(0);
      for (const dir of ['EAMD.ucp/Components']) { // every language is generated there; its held sources are copied, so any drift is generated drift
        // BOTH sides through the SAME scratch-skipping copy (H3 "one exclusion everywhere"): the run's own scratch folder
        // (since H4(a) it holds npm's cache + debug logs) is not product — comparing it would be a missed walker.
        new Scratch().copy(`${scratch.root}/${dir}`, `${produced}/${dir}`);
        const drift = Child.spawnSync('git', ['diff', '--no-index', '--stat', '--', `${pristine}/${dir}`, `${produced}/${dir}`], { encoding: 'utf8' });
        expect(drift.stdout, `the real pipeline produced a ${dir}/ that differs from the committed one — commit the regenerate, or the model and the generated files drifted`).toBe('');
        expect(drift.status, dir).toBe(0);
      }
      expect(printed.length).toBeGreaterThan(200);
    } finally {
      rmSync(pristine, { recursive: true, force: true });
      rmSync(produced, { recursive: true, force: true });
      scratch.drop();
    }
  }, 30000); // max 5.9s over 3 full-load runs; budget = 2.5x max rounded up to 5s

  it('AC2b (a) is failable: ONE generator writer reverted to plain write() (M1Class.save) — exactly its files keep their inode (seed -> RED)', () => {
    const committed = SURFACE.committed();
    const scratch = new Scratch().at(import.meta.url).init();
    try {
      scratch.edit('EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Class/latest/src/ts/EAM/layer2/M1Class.ts', 'await file.writeAtomic(source);', 'await file.write(source);'); // the seed
      const stamps = new InodeStamps().init(scratch.root, committed);
      const printed = new Pipeline().init(scratch.root).run();
      const inPlace = stamps.inPlace(printed);
      expect(inPlace.length, 'the non-atomic writer went unseen').toBeGreaterThan(100); // every class file M1Class.save wrote
      // oopTester Step B: the M1Class.save writers are DERIVED — every language of the generator + the OOSH target (its own
      // generator, M2OoshClass, not in languages()) — so a new language is covered the moment it is registered.
      const savers = [...GENERATOR.languages().map((l) => l.directory), 'oosh'].map((d) => d.replace(/\./g, '\\.'));
      expect(inPlace.every((f) => new RegExp(`/src/(${savers.join('|')})/EAM/`).test(f)), 'only M1Class.save outputs (every language, the OOSH target included) are flagged').toBe(true);
      expect(inPlace).not.toContain(gen.packageFile('Web4MDA-graph.puml', 'src', 'puml')); // another writer (M1Graph) stays atomic: the check discriminates
    } finally {
      scratch.drop();
    }
  }, 30000);

  it('is failable: a dropped `M1Catalog.start()` makes step 1 a silent no-op — the printed list no longer covers the generated TypeScript → RED', () => {
    const scratch = new Scratch().at(import.meta.url).init();
    try {
      scratch.edit('EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts', '\nM1Catalog.start();\n', '\n');
      const printed = new Pipeline().init(scratch.root).run();
      expect(printed.filter((p) => /\/src\/(?!oosh\/)[^/]+\/EAM\/layer\d\//.test(p))).toEqual([]); // step 1 wrote NONE of the class units (every language is home since C3: the graph/OOSH/sample steps print home paths too, so the discriminator is the class-unit folder only step 1 writes)
      expect(printed).toContain(gen.packageFile('Web4MDA-graph.puml', 'src', 'puml')); // later steps still run: the loss is silent without the coverage check
    } finally {
      scratch.drop();
    }
  }, 20000); // max 6.3s over 3 full-load runs; budget = 2.5x max rounded up to 5s

  it('is failable: a step removed from the `generate` chain — its artifacts are not produced → RED', () => {
    const scratch = new Scratch().at(import.meta.url).init();
    try {
      scratch.edit('EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/Web4MDA.ts', "      'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/src/ts/EAM/layer2/M1Graph.ts',\n", ''); // drop the graph step (its own line since Tron's steps formatting, absorbed into the model) from the class that owns the chain
      const pipeline = new Pipeline().init(scratch.root);
      const printed = pipeline.run();
      expect(printed).not.toContain(gen.packageFile('Web4MDA-interfaces.puml', 'src', 'puml'));
      expect(pipeline.files()).toContain(gen.packageFile('Web4MDA-interfaces.puml', 'src', 'puml')); // committed but now orphaned
    } finally {
      scratch.drop();
    }
  }, 15000); // max 4.9s over 3 full-load runs; budget = 2.5x max rounded up to 5s

  it('is failable: a stale committed generated file — the real pipeline rewrites it, so the tree is not what was committed → RED', () => {
    const scratch = new Scratch().at(import.meta.url).init();
    try {
      scratch.edit(gen.classFile('Web4MDA', 'js', 'Web4MDA.js'), /export class Web4MDA/, '// STALE\nexport class Web4MDA');
      const pipeline = new Pipeline().init(scratch.root);
      const before = pipeline.fingerprint();
      pipeline.run();
      expect(pipeline.fingerprint()).not.toBe(before);
      expect(readFileSync(`${scratch.root}/${gen.classFile('Web4MDA', 'js', 'Web4MDA.js')}`, 'utf8')).not.toContain('// STALE');
    } finally {
      scratch.drop();
    }
  }, 20000); // max 6.4s over 3 full-load runs; budget = 2.5x max rounded up to 5s

  it('is failable: a script that writes to the WRONG path shows up as not-committed output and an orphaned committed file', () => {
    const scratch = new Scratch().at(import.meta.url).init();
    try {
      scratch.edit('EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/src/ts/EAM/layer2/M1Graph.ts', 'const puml = pumlDir.file(`${this.name}.puml`);', 'const puml = pumlDir.file(`${this.name}.wrong.puml`);'); // the writer routes through the file units since spec 12 inc 2
      const pipeline = new Pipeline().init(scratch.root);
      const printed = pipeline.run();
      expect(printed).toContain(gen.packageFile('Web4MDA-graph.wrong.puml', 'src', 'puml'));
      expect(printed).not.toContain(gen.packageFile('Web4MDA-graph.puml', 'src', 'puml'));
    } finally {
      scratch.drop();
    }
  }, 20000); // max 6.1s over 3 full-load runs; budget = 2.5x max rounded up to 5s

  it('is failable: a step that EXITS NON-ZERO mid-chain fails the whole pipeline (seed -> RED)', () => {
    const scratch = new Scratch().at(import.meta.url).init();
    try {
      // a step that exits non-zero, injected into the chain the class owns
      scratch.edit('EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/Web4MDA.ts', "'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/src/ts/EAM/layer2/M1Graph.ts'", "'EAMD.ucp/Components/Failing.ts', 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/src/ts/EAM/layer2/M1Graph.ts'");
      writeFileSync(`${scratch.root}/EAMD.ucp/Components/Failing.ts`, 'globalThis.process?.exit(1);\n');
      expect(() => new Pipeline().init(scratch.root).run()).toThrow(); // generate() throws on a non-zero step -> npm start exits non-zero -> RED
    } finally {
      scratch.drop();
    }
  }, 15000); // an EXPLICIT budget sized to its cost (~4.1s measured under full load) - never the 2.5s default, never 60s (that would hide a 10x slowdown)
});
