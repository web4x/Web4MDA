// test-support: the real generation PROCESS, bare `npm start` (H5m-3: declared, <=2 src assertions)
// vitest-solo: spawns npm/node/tsc/tsx child processes — a CPU contention source AND victim (oopTester timeout-class-c41c2a8)
import { Child } from './Child.js';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { Scratch } from './Scratch.js';
import { afterAll, describe, expect, it } from 'vitest';
import { PlantUmlServer } from '../../PlantUmlServer/latest/src/ts/EAM/layer2/PlantUmlServer.js';
import { Generated } from './Generated.js';
import { GateMetrics } from './GateMetrics.js';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';

/** What the pipeline GENERATES (spec 12 rule 6 a) — derived from the generator, never a directory list. */
const GENERATOR = new M1Catalog().init();

/** The committed GENERATED surface, read from git: the generated files in EAMD.ucp/Components/ (a path under the retired gen/ stays listed, so one reappearing is SEEN). */
const SURFACE = {
  committed(): string[] {
    const tracked = Child.execFileSync('git', ['ls-files', 'gen', 'EAMD.ucp/Components'], { stdio: 'pipe', maxBuffer: Infinity }).toString().split('\n').filter((l) => l !== ''); // no ceiling: every component's generated files, the list grows with the model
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
/**
 * The CPU seconds (user + sys) of every child process THIS process has waited for — Linux `/proc/self/stat` fields 16-17
 * (cutime + cstime, in USER_HZ = 100 ticks/s, the fixed /proc unit; measured `getconf CLK_TCK` = 100). A waited child's
 * whole descendant tree is included (npm → node → tsx …). `undefined` where /proc is absent: nothing is measured, never guessed.
 */
class ChildCpu {
  constructor() {}
  init(): this {
    return this;
  }
  now(): number | undefined {
    if (!existsSync('/proc/self/stat')) return undefined;
    const stat = readFileSync('/proc/self/stat', 'utf8');
    const after = stat.slice(stat.lastIndexOf(')') + 2).split(' '); // after[0] is field 3 (state): field 16 = after[13], field 17 = after[14]
    return (Number(after[13]) + Number(after[14])) / 100;
  }
  /** The child CPU seconds burned while `work` ran (its waited children); undefined where /proc is absent. */
  around(work: () => void): number | undefined {
    const before = this.now();
    work();
    const after = this.now();
    return before === undefined || after === undefined ? undefined : after - before;
  }
}
/** The F-B seed: the SAME instrument ZEROED — the chain guard must go RED by name on its reading, never pass. */
class ZeroedChildCpu extends ChildCpu {
  override now(): number | undefined {
    return 0;
  }
}

/**
 * THE CHAIN-SPEED GUARD (flake diagnosis 2026-10-10, oopPO GO): the ONE place a SLOWER pipeline is caught, by CPU time —
 * contention from other suites on the box inflates WALL time (measured: the same arm 10.4-12.0s here, 19.2s at load ~5/16)
 * but not the CPU the chain itself burns. So the arms' WALL budgets can be generous flake protection without hiding a
 * slowdown: a code slowdown shows up HERE, by name. Budget = 1.5 x the max of 3 fresh measurements BY THIS INSTRUMENT
 * (ChildCpu around Pipeline.run, guard run alone) at c03a203d: 12.73 / 13.05 / 13.07 CPU-s at box load 7-9.5 → 19.6,
 * rounded up to 20: catches a +50% chain. (bash `time` read 10.6-11.1 CPU-s for the same chain — a budget is derived
 * from the instrument that enforces it, never another.) The chain grew +30% from 0137520c (7.2s) to c03a203d (9.4s)
 * unseen, because the only speed signal was a wall budget.
 *
 * P6 DE-NOISE (oopPO 2026-10-13: the budget stays 20, only the MEASUREMENT is made honest): even CPU time is inflated by
 * contention — shared caches, SMT siblings, frequency — so ONE reading under the full parallel suite read 20.72 for the
 * chain that reads 12.7-13.1 alone. Contention only ever ADDS CPU, it never removes any: the MINIMUM of N real readings is
 * the honest one. `readings()` is BEST-OF-N, LAZY — the shared pristine reading first, a further FRESH chain only while
 * every reading so far is over the budget, up to N. A green costs nothing extra; a RED needs N readings ALL over budget,
 * and a genuinely slower chain raises every one of them — it stays RED (seeded below with real CPU, and by hand on the
 * real chain). A reading under the floor stops sampling at once and is the floor's RED.
 */
class ChainSpeed {
  private budget = 0;
  private floor = 0;
  private count = 1;
  constructor() {}
  init(budget: number, floor: number, count: number): this {
    this.budget = budget;
    this.floor = floor;
    this.count = count;
    return this;
  }
  /** Best-of-N, lazy: `first`, then `again()` while EVERY reading so far is over the budget, up to N readings. */
  readings(first: number, again: () => number): number[] {
    const taken = [first];
    while (taken.length < this.count && Math.min(...taken) > this.budget) taken.push(again());
    return taken;
  }
  /** The verdict of the BEST (minimum) reading, each sentence naming every reading taken. */
  verdictOf(readings: number[]): string[] {
    return this.verdict(Math.min(...readings)).map((v) => `${v} [best of ${readings.length}: ${readings.map((r) => r.toFixed(2)).join(' / ')} CPU-s]`);
  }
  get cpuFloor(): number {
    return this.floor;
  }
  get cpuBudget(): number {
    return this.budget;
  }
  /** The violations of a measured chain CPU time — empty is green; a named sentence UNDER the floor (measured nothing) or OVER the budget. */
  verdict(cpu: number): string[] {
    if (cpu < this.floor) return [`CHAIN SPEED INSTRUMENT: one bare npm start measured ${cpu.toFixed(2)} CPU-s < floor ${this.floor} CPU-s — the span measured NOTHING (a zero reading is never a pass; fix the instrument)`];
    return cpu <= this.budget ? [] : [`CHAIN SPEED: one bare npm start burned ${cpu.toFixed(2)} CPU-s > budget ${this.budget} CPU-s — the pipeline got SLOWER (profile it; never just raise this budget)`];
  }
}
const SPEED = new ChainSpeed().init(20, 3, 3); // floor (F-B, oopTester 11ae877d) = 0.25 x min 12.73 CPU-s = 3.18, rounded DOWN: a zero reading is RED, not green; best of 3 (P6)

class Pipeline {
  private root = '';
  private cpuSeconds: number | undefined = undefined;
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
    let out = '';
    this.cpuSeconds = new ChildCpu().init().around(() => {
      out = Child.execFileSync('npm', ['start'], { cwd: this.root, stdio: 'pipe', env: { ...process.env, PATH: `/opt/node22/bin:${process.env['PATH'] ?? ''}` } }).toString();
    });
    return out.split('\n').filter((l) => l.startsWith('gen/') || GENERATOR.isGenerated(l)).sort(); // every language written into EAMD.ucp/Components/ (spec 12 rule 6 a); a gen/ path is kept so a regression to it is SEEN as uncommitted output
  }
  /** The CPU seconds the last `run()` burned (the whole child tree); undefined before a run or without /proc. */
  get cpu(): number | undefined {
    return this.cpuSeconds;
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
 * ONE MORE real chain for the CHAIN SPEED GUARD's best-of-N (P6): a bare `npm start` on a FRESH copy in the fixed fixture
 * `chain-speed`, dropped after — never a second run on the warm pristine tree, whose already-generated output would read
 * LOW and hide a slowdown. Answers its CPU seconds; 0 where /proc is absent, which is the floor's RED, never a pass.
 */
class FreshChain {
  constructor() {}
  init(): this {
    return this;
  }
  cpu(): number {
    const scratch = new Scratch().at(import.meta.url).init('chain-speed');
    try {
      const pipeline = new Pipeline().init(scratch.root);
      pipeline.run();
      return pipeline.cpu ?? 0;
    } finally {
      scratch.drop();
    }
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

/**
 * ONE pristine real run SHARED by the root gate and the chain-speed guard — no second full chain for the guard. Created by
 * whichever of the two runs first (so a `-t` filter on either still works), dropped after the file. The inode stamps are
 * taken BEFORE the run (AC2b (a)), exactly as the root gate always did.
 */
class PristineRun {
  private run: { scratch: Scratch; stamps: InodeStamps; printed: string[]; cpu: number | undefined } | undefined = undefined;
  constructor() {}
  init(): this {
    return this;
  }
  get(committed: string[]): { scratch: Scratch; stamps: InodeStamps; printed: string[]; cpu: number | undefined } {
    if (this.run === undefined) {
      const scratch = new Scratch().at(import.meta.url).init();
      const stamps = new InodeStamps().init(scratch.root, committed);
      const pipeline = new Pipeline().init(scratch.root);
      const printed = pipeline.run();
      this.run = { scratch, stamps, printed, cpu: pipeline.cpu };
    }
    return this.run;
  }
  drop(): void {
    this.run?.scratch.drop();
    this.run = undefined;
  }
}
const PRISTINE = new PristineRun().init();

describe('ROOT GATE — the committed generated files (every language, in its component) == what the REAL pipeline produces (bare `npm start`, child process; spec/mof.md §6 as amended by bootstrap.md)', () => {
  const gen = new Generated().init(''); // eamd-ucp AC5: every generated path is ASKED of the layout
  afterAll(() => PRISTINE.drop());
  it('the real pipeline runs green, PRINTS every committed generated file (every artifact is produced), and reproduces them byte for byte — in a SCRATCH copy, never the repo root (AC2b b)', async () => {
    const svgReachable = await new PlantUmlServer().init().isReachable();
    const committed = SURFACE.committed();
    const clean = SURFACE.status();
    expect(clean, 'the working generated files must BE the committed ones for the comparison below to mean "committed"').toBe('');
    // H3: the committed side of the comparison WITHOUT the scratch folder — the live tree holds test/gen, and during a run
    // that holds tsx's IPC sockets, which git diff cannot read (fatal 128, measured). A pristine copy is the committed state:
    // the working generated files were just proven to BE the committed ones (SURFACE.status above).
    const pristine = new Scratch().at(import.meta.url).fixture('pipeline-pristine');
    new Scratch().copy('EAMD.ucp/Components', `${pristine}/EAMD.ucp/Components`);
    const produced = new Scratch().at(import.meta.url).fixture('pipeline-produced'); // the run's tree, scratch-free (filled below)
    try {
      const { scratch, stamps, printed } = PRISTINE.get(committed); // the ONE shared pristine run (also read by the CHAIN SPEED GUARD below)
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
      rmSync(produced, { recursive: true, force: true }); // the shared run's scratch is dropped by afterAll (the guard reads it too)
    }
  }, 40000); // re-derived 2026-10-10 @c03a203d: 15.2s / 13.7s in 2 full-suite runs (solo group, box load 4-10); budget = 2.5x max rounded up to 5s — speed is the CHAIN SPEED GUARD's job

  it('CHAIN SPEED GUARD — one real `npm start` stays within its CPU budget (CPU, not wall: load-robust) — a SLOWER pipeline is caught HERE, by name', (ctx) => {
    const run = PRISTINE.get(SURFACE.committed()); // the root gate's ONE run — no second chain
    if (run.cpu === undefined) ctx.skip(); // no /proc: nothing measured — a VISIBLE skip, never a silent pass
    const readings = SPEED.readings(run.cpu ?? 0, () => new FreshChain().init().cpu()); // P6: best of 3, lazy — a further fresh chain ONLY while every reading is over budget
    const metrics = new GateMetrics().init(new Scratch().at(import.meta.url).fixture('gate-metrics')); // F4 (oopPO 2026-10-12 (4)): EVERY run leaves its chain-CPU reading on disk
    const chainReading = metrics.record('CHAIN_CPU', { cpu: Math.min(...readings), budget: SPEED.cpuBudget, samples: readings.length, worst: Math.max(...readings) });
    expect(metrics.recorded(chainReading), `F4 instrument: the chain CPU reading is ON DISK (${metrics.path})`).toHaveLength(1);
    expect(SPEED.verdictOf(readings)).toEqual([]);
  }, 120000); // shared run: ~0 ms after the root gate; 40s when run alone; up to 2 more fresh chains (~20-30s wall each under load) ONLY when a reading is over budget — wall is flake protection, the CPU budget is the bar

  it('the CHAIN SPEED GUARD is FAILABLE (seed by injection): a chain over its budget is NAMED, one at its budget is green', () => {
    expect(SPEED.verdict(SPEED.cpuBudget * 1.6)).toEqual([expect.stringContaining('CHAIN SPEED: one bare npm start burned')]);
    expect(SPEED.verdict(SPEED.cpuBudget)).toEqual([]);
  });

  it('P6: BEST-OF-N cannot hide a genuinely SLOWER chain — real CPU over the budget EVERY time is RED after N readings, all named; a noisy first reading then a fast chain is GREEN at once', (ctx) => {
    if (new ChildCpu().init().now() === undefined) ctx.skip(); // no /proc: nothing to measure — a VISIBLE skip
    const chain = (iterations: number) => (): number =>
      new ChildCpu().init().around(() => {
        Child.execFileSync(process.execPath, ['-e', `let x = 0; for (let i = 0; i < ${iterations}; i++) x += Math.sqrt(i); if (x < 0) console.log(x);`], { stdio: 'pipe' }); // fixed WORK, not wall: contention can only ADD CPU to it
      }) ?? 0;
    const scaled = new ChainSpeed().init(0.3, 0.01, 3); // the SAME class and sampler at a child-sized budget (measured 2026-10-13: 6e7 ~0.75 CPU-s, 1e7 ~0.12)
    const slow = scaled.readings(chain(6e7)(), chain(6e7)); // a genuinely slower chain: every reading over the budget
    expect(slow, `kept sampling to N while every reading was over: ${slow.join(' / ')}`).toHaveLength(3);
    expect(scaled.verdictOf(slow)).toEqual([expect.stringMatching(/^CHAIN SPEED: one bare npm start burned .* > budget 0\.3 CPU-s .*\[best of 3: [\d.]+ \/ [\d.]+ \/ [\d.]+ CPU-s\]$/)]);
    let taken = 0;
    const fast = chain(1e7);
    const noisy = scaled.readings(1.0, () => {
      taken++;
      return fast();
    }); // a contended first reading (1.0 > 0.3), then the real fast chain
    expect(taken, 'stopped at the first under-budget reading').toBe(1);
    expect(scaled.verdictOf(noisy)).toEqual([]);
    expect(scaled.readings(0.1, () => {
      taken++;
      return fast();
    }), 'an under-budget first reading takes NO further sample').toEqual([0.1]);
    expect(taken).toBe(1);
  });

  it('F-B: the CHAIN SPEED GUARD has a FLOOR — with its instrument ZEROED a real child is RED by name; the REAL instrument reads real child work', (ctx) => {
    if (new ChildCpu().init().now() === undefined) ctx.skip(); // no /proc: nothing to measure — a VISIBLE skip
    const busy = (): void => {
      Child.execFileSync(process.execPath, ['-e', 'const u = Date.now() + 400; while (Date.now() < u) {}'], { stdio: 'pipe' }); // ~0.4 CPU-s in a WAITED child
    };
    expect(SPEED.cpuFloor).toBeGreaterThan(0); // a zero floor IS the vacuity
    const zeroed = new ZeroedChildCpu().init().around(busy) ?? -1;
    expect(SPEED.verdict(zeroed)).toEqual([`CHAIN SPEED INSTRUMENT: one bare npm start measured 0.00 CPU-s < floor ${SPEED.cpuFloor} CPU-s — the span measured NOTHING (a zero reading is never a pass; fix the instrument)`]);
    expect(new ChildCpu().init().around(busy) ?? 0).toBeGreaterThan(0.2); // the real instrument SEES a waited child's CPU: the floor is reachable
  });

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
  }, 55000); // re-derived 2026-10-10 @c03a203d: 13.7s / 20.9s in 2 full-suite runs; 2.5x max rounded up to 5s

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
  }, 25000); // re-derived 2026-10-10 @c03a203d: 7.3s / 9.3s in 2 full-suite runs; 2.5x max rounded up to 5s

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
  }, 30000); // re-derived 2026-10-10 @c03a203d: 10.8s / 12.0s in 2 full-suite runs (alone 10.4-11.7s; oopTester saw 19.2s at box load ~5/16 → timed out at the old 15s); 2.5x max rounded up to 5s. The old basis "4.9s" did not reproduce even at its own commit 0137520c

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
  }, 35000); // re-derived 2026-10-10 @c03a203d: 13.0s / 13.7s in 2 full-suite runs; 2.5x max rounded up to 5s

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
  }, 40000); // re-derived 2026-10-10 @c03a203d: 12.9s / 14.7s in 2 full-suite runs; 2.5x max rounded up to 5s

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
  }, 30000); // re-derived 2026-10-10 @c03a203d: 9.1s / 10.1s in 2 full-suite runs; 2.5x max rounded up to 5s. A 10x slowdown is no longer hidden by a wall budget being generous: the CHAIN SPEED GUARD catches a slower chain by CPU
});
