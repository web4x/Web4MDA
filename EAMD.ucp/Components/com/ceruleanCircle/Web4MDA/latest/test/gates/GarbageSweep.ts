import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { Scratch } from '../Scratch.js';

/**
 * GarbageSweep — oopTester's gate for plan 2026-10-06 H5b: a RERUNNABLE sweep that COUNTS every garbage pattern of the
 * cleanup plan; GREEN = every count is 0. Read-only everywhere (the only write is the `--seed` folder it removes again).
 *
 * Patterns (a declared literal, one report each — CHECKED / SKIPPED / TOTAL / FOUND):
 *   - OS temp root, by NAME: web4mda-*, w4mda-*, oe-*, oosh-g1-*, oosh-regen-*, oosh-truth-*, oopTester-*;
 *   - OS temp root, by CONTENT: `<entry>/ssr` Vite caches whose files reference this repo (`/EAMD.ucp/Components/` or the
 *     old `/src/MOF/` layout) — other teams' ssr caches are not ours and are not counted;
 *   - OS temp root, by CONTENT: `tmp.*` (mktemp's default name) holding an OOSH colour env file (color.env,
 *     color.names.env, bold.color.names.env, setup.color.env, lineFormat.env — what oosh writes into a CONFIG_PATH) or a
 *     file referencing this repo — the M2OoshGate `CONFIG_PATH=$(mktemp -d)` leak Tron found (1868 dirs, 2026-10-06) while
 *     this sweep reported 0; an empty or foreign `tmp.*` is not counted (no evidence it is ours);
 *   - home root, by NAME: oopExpert-*, oopTester-*;
 *   - EVERY component scratch folder (`<Component>/latest/test/gen`, Scratch.gens — H5n: scratch is per component, FIXED
 *     names) beyond its LIVE entries: the run's caches (logs, npm, tmp — inside tmp only node-compile-cache, tsx-0 and the
 *     run's Vite SSR cache: ONE entry holding only `ssr/`, randomly named BY VITE and bounded by the run-start wipe), the
 *     component `lock`, and one fixture folder per test file that EXISTS in that component (`<TestFile>`, derived from
 *     its latest/test tree). Anything else is garbage — a `run-<pid>` folder (the pre-H5n random shape) included.
 * SKIPPED, never silently excluded: `claude-0` in the OS temp root is HARNESS-OWNED — Tron 2026-10-06: no agent work in
 * /tmp, its reads are denied — so garbage INSIDE it cannot be counted; it is reported as SKIPPED with that reason in
 * every OS-temp pattern. An entry that cannot be read is SKIPPED with its error code.
 *
 * ★ NAMED RESIDUAL — the pattern list is HAND-WRITTEN: the sweep only sees garbage SHAPES someone already named. A NEW
 * shape is invisible to it and counts 0 (proven: `tmp.*` was missing and 1868 leaked dirs reported GREEN). GREEN here
 * means "none of the KNOWN shapes", never "no garbage" — it is not a completeness proof; every new shape must be added.
 *
 * SEED (`--seed`, failability): creates `<OS temp root>/web4mda-x`, sweeps (the web4mda-* count must rise by exactly 1,
 * naming it), removes it, sweeps again (back to the count before). Exit 0 = caught and removed.
 * Run (TMPDIR inside the repo, so tsx itself writes nothing to /tmp):
 *   `TMPDIR=<repo>/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/gen/tmp node --import tsx <this file> [--seed]` — exit 0 GREEN (every FOUND 0), 1 RED.
 */
export class GarbageSweep {
  private tempRoot = '';
  private homeRoot = '';
  private scratchRoots: string[] = [];

  /** OS-temp-root entries never read, each with the reason it is reported under. */
  static readonly SKIP: Readonly<Record<string, string>> = {
    'claude-0': 'harness-owned (Tron 2026-10-06: no agent work in /tmp, reads denied) — garbage inside it cannot be counted',
  };
  static readonly TEMP_NAMES = ['web4mda-', 'w4mda-', 'oe-', 'oosh-g1-', 'oosh-regen-', 'oosh-truth-', 'oopTester-'];
  static readonly HOME_NAMES = ['oopExpert-', 'oopTester-'];
  static readonly SSR_MARKERS = ['/EAMD.ucp/Components/', '/src/MOF/'];
  static readonly MKTEMP_PREFIX = 'tmp.';
  static readonly OOSH_COLOUR_ENV = ['color.env', 'color.names.env', 'bold.color.names.env', 'setup.color.env', 'lineFormat.env'];
  static readonly LIVE_SCRATCH = ['lock', 'logs', 'npm', 'tmp'];
  static readonly LIVE_SCRATCH_TMP = ['node-compile-cache', 'tsx-0'];

  constructor() {}

  init(tempRoot = '/tmp', homeRoot = '/root', scratchRoots: string[] = new Scratch().gens()): this {
    this.tempRoot = tempRoot.replace(/\/$/, '');
    this.homeRoot = homeRoot.replace(/\/$/, '');
    this.scratchRoots = scratchRoots.map((r) => r.replace(/\/$/, ''));
    return this;
  }

  /** One report per pattern, in the declared order. */
  sweep(): SweepReport[] {
    const temp = this.entries(this.tempRoot);
    return [
      ...GarbageSweep.TEMP_NAMES.map((p) => this.byName(`${this.tempRoot}/${p}*`, this.tempRoot, temp, p)),
      this.ssr(temp),
      this.mktemp(temp),
      ...GarbageSweep.HOME_NAMES.map((p) => this.byName(`${this.homeRoot}/${p}*`, this.homeRoot, this.entries(this.homeRoot), p)),
      this.scratch(),
    ];
  }

  found(reports: SweepReport[]): number {
    return reports.reduce((n, r) => n + r.found.length, 0);
  }

  private entries(root: string): string[] {
    return existsSync(root) ? readdirSync(root).sort() : [];
  }

  private skipReason(root: string, name: string): string {
    return root === this.tempRoot ? (GarbageSweep.SKIP[name] ?? '') : '';
  }

  private byName(pattern: string, root: string, names: string[], prefix: string): SweepReport {
    const r = new SweepReport().init(pattern, names.length);
    for (const n of names) {
      const why = this.skipReason(root, n);
      if (why !== '') r.skip(`${root}/${n}`, why);
      else if (n.startsWith(prefix)) r.find(`${root}/${n}`);
    }
    return r;
  }

  private ssr(names: string[]): SweepReport {
    const r = new SweepReport().init(`${this.tempRoot}/*/ssr referencing ${GarbageSweep.SSR_MARKERS.join(' | ')}`, names.length);
    for (const n of names) {
      const why = this.skipReason(this.tempRoot, n);
      if (why !== '') {
        r.skip(`${this.tempRoot}/${n}`, why);
        continue;
      }
      const dir = `${this.tempRoot}/${n}/ssr`;
      try {
        if (!lstatSync(dir).isDirectory()) continue;
      } catch {
        continue; // no ssr child: checked, nothing to read
      }
      try {
        if (this.references(dir)) r.find(dir);
      } catch (error) {
        r.skip(dir, `unreadable (${(error as { code?: string }).code ?? 'error'})`);
      }
    }
    return r;
  }

  /** `tmp.*` dirs that are OURS by content: an OOSH colour env file directly inside, or any file referencing this repo. */
  private mktemp(names: string[]): SweepReport {
    const r = new SweepReport().init(
      `${this.tempRoot}/${GarbageSweep.MKTEMP_PREFIX}* holding ${GarbageSweep.OOSH_COLOUR_ENV.join(' | ')} or referencing ${GarbageSweep.SSR_MARKERS.join(' | ')}`,
      names.length,
    );
    for (const n of names) {
      const why = this.skipReason(this.tempRoot, n);
      if (why !== '') {
        r.skip(`${this.tempRoot}/${n}`, why);
        continue;
      }
      if (!n.startsWith(GarbageSweep.MKTEMP_PREFIX)) continue;
      const dir = `${this.tempRoot}/${n}`;
      try {
        if (!lstatSync(dir).isDirectory()) continue;
        if (readdirSync(dir).some((f) => GarbageSweep.OOSH_COLOUR_ENV.includes(f)) || this.references(dir)) r.find(dir);
      } catch (error) {
        r.skip(dir, `unreadable (${(error as { code?: string }).code ?? 'error'})`);
      }
    }
    return r;
  }

  private references(dir: string): boolean {
    for (const f of readdirSync(dir, { recursive: true, withFileTypes: true })) {
      if (!f.isFile()) continue;
      const text = readFileSync(`${f.parentPath}/${f.name}`, 'utf8');
      if (GarbageSweep.SSR_MARKERS.some((m) => text.includes(m))) return true;
    }
    return false;
  }

  private scratch(): SweepReport {
    const r = new SweepReport().init(`every <Component>/latest/test/gen beyond its live entries (${this.scratchRoots.length} gens)`, 0);
    for (const gen of this.scratchRoots) {
      const top = this.entries(gen);
      const tmp = this.entries(`${gen}/tmp`);
      const fixtures = this.testFiles(gen.replace(/\/gen$/, ''), gen);
      r.add(top.length + tmp.length);
      for (const n of top) if (!GarbageSweep.LIVE_SCRATCH.includes(n) && !fixtures.includes(n)) r.find(`${gen}/${n}`);
      for (const n of tmp) if (!GarbageSweep.LIVE_SCRATCH_TMP.includes(n) && !this.viteCache(`${gen}/tmp/${n}`)) r.find(`${gen}/tmp/${n}`);
    }
    return r;
  }

  /** Vite's SSR transform cache of the run: a folder holding exactly `ssr/` (Vite picks its name; the run-start wipe bounds it). */
  private viteCache(dir: string): boolean {
    try {
      const inside = readdirSync(dir);
      return inside.length === 1 && inside[0] === 'ssr';
    } catch {
      return false;
    }
  }

  /** The names of the `.ts` files of a component's latest/test tree (the gen itself never read) — each may own a fixture folder. */
  private testFiles(dir: string, gen: string): string[] {
    if (!existsSync(dir)) return [];
    return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      const path = `${dir}/${e.name}`;
      if (e.isDirectory()) return path === gen ? [] : this.testFiles(path, gen);
      return e.name.endsWith('.ts') ? [e.name.replace(/\.ts$/, '')] : [];
    });
  }

  /** Entry point: runs only when this file is executed, never on import. */
  static start(argv: readonly string[] = process.argv): void {
    const main = argv[1];
    if (main === undefined || pathToFileURL(main).href !== import.meta.url) return;
    const sweep = new GarbageSweep().init();
    if (argv.includes('--seed')) {
      process.exitCode = sweep.seed() ? 0 : 1;
      return;
    }
    const reports = sweep.sweep();
    for (const r of reports) r.print();
    const found = sweep.found(reports);
    console.log(`GarbageSweep: ${found === 0 ? 'GREEN' : 'RED'} | patterns=${reports.length} found=${found}`);
    process.exitCode = found === 0 ? 0 : 1;
  }

  /** Failability on the REAL root: plant web4mda-x, it must be counted by name; remove it, the count returns. */
  seed(): boolean {
    const seed = `${this.tempRoot}/web4mda-x`;
    if (existsSync(seed)) throw new Error(`GarbageSweep --seed: ${seed} already exists — refusing to plant over it`);
    const count = (): SweepReport | undefined => this.sweep().find((r) => r.pattern === `${this.tempRoot}/web4mda-*`);
    const before = count()?.found.length ?? -1;
    mkdirSync(seed);
    let planted: SweepReport | undefined;
    try {
      planted = count();
    } finally {
      rmSync(seed, { recursive: true, force: true });
    }
    const after = count()?.found.length ?? -1;
    const caught = (planted?.found.length ?? -1) === before + 1 && (planted?.found.includes(seed) ?? false);
    const removed = after === before && !existsSync(seed);
    console.log(`GarbageSweep SEED: ${caught && removed ? 'CAUGHT + REMOVED' : 'FAILED'} | web4mda-* before=${before} planted=${planted?.found.length ?? -1} after=${after}`);
    return caught && removed;
  }
}

/** One pattern's count: TOTAL entries looked at = CHECKED + SKIPPED; FOUND are the garbage paths among the checked. */
export class SweepReport {
  readonly found: string[] = [];
  readonly skipped: Array<{ path: string; reason: string }> = [];
  pattern = '';
  total = 0;

  constructor() {}

  init(pattern: string, total: number): this {
    this.pattern = pattern;
    this.total = total;
    return this;
  }

  get checked(): number {
    return this.total - this.skipped.length;
  }

  /** Widens TOTAL by `n` entries checked (a pattern that spans several roots). */
  add(n: number): void {
    this.total += n;
  }

  find(path: string): void {
    this.found.push(path);
  }

  skip(path: string, reason: string): void {
    this.skipped.push({ path, reason });
  }

  /** The newest mtime among the found paths (ISO, '' when none): old = leftovers, recent = garbage REGROWING. */
  get newest(): string {
    const times = this.found.map((f) => lstatSync(f).mtimeMs);
    return times.length === 0 ? '' : new Date(Math.max(...times)).toISOString();
  }

  print(): void {
    const newest = this.found.length === 0 ? '' : ` NEWEST ${this.newest}`;
    console.log(`PATTERN ${this.pattern}: CHECKED ${this.checked} SKIPPED ${this.skipped.length} TOTAL ${this.total} FOUND ${this.found.length}${newest}`);
    for (const s of this.skipped) console.log(`  SKIPPED ${s.path} — ${s.reason}`);
    for (const f of this.found.slice(0, 20)) console.log(`  FOUND ${f}`);
  }
}

GarbageSweep.start();
