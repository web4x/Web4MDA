import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, readlinkSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';

/**
 * Scratch — per-component test scratch with FIXED names (plan 2026-10-06 H5n, Tron: "each test … can always generate in
 * its component test/gen … multiple directories with fixed names and not random number names"; supersedes H2's "ONE
 * scratch root"). A test addresses its OWN component: `new Scratch().at(import.meta.url)` derives
 * `<Component>/latest/<scratchFolder>/` from the test file's own path (the folder name from the product's one constant,
 * `M1Catalog.scratchFolder`); `fixture(name)` answers the fixed folder `<that gen>/<TestFile>/<name>`, WIPED and
 * recreated on every use (self-healing — a crashed run leaves nothing a later run trips over). There is no random name
 * anywhere: no mkdtemp, no pid folder. Concurrency = a LOCK per component gen (`<gen>/lock`, owned by the RUN): only runs
 * touching the SAME component serialize; the workers of one run share their run's lock. An instance made with init() is
 * also a scratch COPY of the repository to seed breakage into; the copy never carries a scratch folder.
 *
 * CONSEQUENCE (oopPO ruling A, 2026-10-06): the TOOLS' tmpdir (Vite SSR cache, tsx, node's compile cache) belongs to the
 * RUN — a full `npm test` is a run of Web4MDA, the component that owns the runner — so it is the fixed
 * `Web4MDA/latest/test/gen/tmp`, wiped at run start under the WEB4MDA lock held for the whole run: concurrent FULL runs
 * serialize on the tool tmp. "Different components do not collide" holds at FIXTURE level.
 */
export class Scratch {
  private dir = '';
  private gen = '';
  private owner = '';
  private static readonly released = new Set<string>();
  /** The RUN's own named entries of a component gen — never a test's fixture folder, never pruned. */
  static readonly LIVE = ['lock', 'logs', 'npm', 'tmp'];
  constructor() {}

  /**
   * Addresses the component of the test (or test helper) at `testUrl`: its `latest/<scratchFolder>/`. A file outside any
   * component's `latest/test/` has no component to write into — refused, never defaulted.
   */
  at(testUrl: string): this {
    const path = fileURLToPath(testUrl);
    const caller = this.caller();
    if (caller !== path && caller !== this.ownTest) {
      throw new Error(`Scratch.at: ${caller} passed ${path} — a module addresses ONLY its own component, with its own import.meta.url (through ANY receiver: new, stored, aliased or passed)`);
    }
    const i = path.lastIndexOf('/latest/test/');
    if (i < 0) throw new Error(`Scratch.at: ${path} is not inside a component's latest/test/ — scratch belongs to the test's own component`);
    this.gen = `${path.slice(0, i)}/latest/${new M1Catalog().scratchFolder}/`;
    this.owner = basename(path).replace(/\.ts$/, '');
    return this;
  }

  /**
   * The MODULE that called at() — the first stack frame outside this file (b2, mechanism not syntax: oopPO F2 on verdict
   * f3643a55 — a gate over the spelling `new X().at(url)` was green by omission for a stored or passed receiver).
   */
  private caller(): string {
    const self = fileURLToPath(import.meta.url);
    for (const line of (new Error().stack ?? '').split('\n').slice(1)) {
      const frame = /\(?((?:file:\/\/)?\/[^():]+):\d+:\d+\)?\s*$/.exec(line.trim());
      const file = frame?.[1] === undefined ? '' : frame[1].startsWith('file://') ? fileURLToPath(frame[1]) : frame[1];
      if (file !== '' && file !== self) return file;
    }
    return '';
  }

  /** The ONE structural exception, by path: Scratch's own test, which addresses other components to prove at() derives theirs. */
  private get ownTest(): string {
    return fileURLToPath(new URL('./BootstrapScratch.test.ts', import.meta.url));
  }

  /** The component scratch root `<Component>/latest/<scratchFolder>/` (Web4MDA's when not addressed), created on demand. */
  get home(): string {
    const home = this.gen !== '' ? this.gen : fileURLToPath(new URL(`../${new M1Catalog().scratchFolder}/`, import.meta.url));
    mkdirSync(home, { recursive: true });
    return home;
  }

  /**
   * The FIXED folder `<home><TestFile>/<name>` — wiped and recreated, never a random name. The test file's own name
   * keeps two files of one component apart; within one file tests run in order, so reusing a name is a fresh folder.
   */
  fixture(name: string): string {
    if (this.gen === '') throw new Error('Scratch.fixture: address the component first — new Scratch().at(import.meta.url)');
    if (!/^[\w.-]+$/.test(name)) throw new Error(`Scratch.fixture: '${name}' is not a plain fixed name`);
    const home = this.home;
    this.lock(home);
    const dir = `${home}${this.owner}/${name}`;
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    return dir;
  }

  /** The run this process belongs to: the outermost `npm test`/vitest process (inherited by workers and children), else this process. */
  get runId(): number {
    const inherited = Number(process.env.WEB4MDA_RUN);
    return Number.isInteger(inherited) && inherited > 0 ? inherited : process.pid;
  }

  /**
   * Holds `<home>lock` for this RUN: re-entrant within the run, WAITS while another live run holds it, takes over a lock
   * whose owner is gone. Without a run (a standalone script) the lock is released when the process exits.
   */
  lock(home: string): void {
    const file = `${home}lock`;
    const run = this.runId;
    for (;;) {
      try {
        writeFileSync(file, String(run), { flag: 'wx' });
        this.prune(home); // this run's FIRST hold of the component = its run start: self-heal the gen, under the lock
        if (run === process.pid && process.env.WEB4MDA_RUN === undefined && !Scratch.released.has(file)) {
          Scratch.released.add(file);
          process.once('exit', () => rmSync(file, { force: true }));
        }
        return;
      } catch {
        const owner = Number(this.read(file));
        if (owner === run) return;
        if (Number.isInteger(owner) && owner > 0 && !this.isAlive(owner)) rmSync(file, { force: true });
        else Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100); // a live run of the SAME component: wait
      }
    }
  }

  /**
   * The ORPHANS of a component gen `home` (`…/latest/test/gen/`): entries that are neither a LIVE entry nor the fixture
   * folder of a module that still EXISTS in that component's latest/test tree (any depth, the gen itself never read).
   * H5n re-creates only a test's OWN folders, so a test MOVED to another component leaves its old folder behind — this is
   * the one rule that names it (oopPO, verdict f7f41149); the GarbageSweep gate asks it too.
   */
  orphans(home: string): string[] {
    const gen = home.replace(/\/$/, '');
    if (!existsSync(gen)) return [];
    const owners = this.modules(gen.slice(0, gen.lastIndexOf('/')), gen);
    return readdirSync(gen).filter((n) => !Scratch.LIVE.includes(n) && !owners.includes(n));
  }

  /**
   * Removes the orphans of `home` — called at a component's RUN START (its first lock), so the gen self-heals by construction.
   * An orphan a LIVE process still USES is never removed (oopPO ruling 2026-10-08: a peer's live clone and its open logs were
   * deleted by another run's prune) — it stays an orphan and goes at the first run start after its user has exited.
   * A CLONE-SHAPED orphan (it holds `.git`) is NEVER pruned, idle or not (oopPO step 1b, 2026-10-08): its OWNER removes it;
   * GarbageSweep reports it (Scratch.orphans) until they do.
   */
  prune(home: string): string[] {
    const gen = home.replace(/\/$/, '');
    const used = this.usedPaths();
    const gone = this.orphans(home).filter((n) => !this.keeps(`${gen}/${n}`, used));
    for (const n of gone) rmSync(`${gen}/${n}`, { recursive: true, force: true });
    return gone;
  }

  /**
   * Empties `dir` — the run start's tool tmp (`Scratch.run`) — except what prune keeps: a CLONE-SHAPED entry and an entry a
   * LIVE process uses (oopPO, 2026-10-13: the wipe had removed every entry, so a working clone in the tool tmp died at the
   * next outermost run). Answers the entries it removed.
   */
  wipe(dir: string): string[] {
    const used = this.usedPaths();
    const gone = readdirSync(dir).filter((n) => !this.keeps(`${dir}/${n}`, used));
    for (const n of gone) rmSync(`${dir}/${n}`, { recursive: true, force: true });
    return gone;
  }

  /** The two guards every run-start removal obeys (prune and the tool-tmp wipe): a clone is its owner's; a used entry is a live process's. */
  private keeps(path: string, used: string[] | null): boolean {
    return this.isClone(path) || this.isInUse(path, used);
  }

  /** Whether `path` is CLONE-SHAPED — it holds `.git`: someone's working copy, removed only by its owner (step 1b). */
  isClone(path: string): boolean {
    return existsSync(`${path}/.git`);
  }

  /**
   * Whether a LIVE process uses `path`: its working directory or one of its OPEN FILES lies inside it. Measured from Linux
   * /proc (cwd + fd). Without /proc nothing can be measured: a clone-shaped entry (it holds `.git`) then counts as in use —
   * refused, never guessed away.
   */
  isInUse(path: string, used: string[] | null = this.usedPaths()): boolean {
    if (used === null) return existsSync(`${path}/.git`);
    if (!existsSync(path)) return false;
    const target = realpathSync(path);
    return used.some((p) => p === target || p.startsWith(`${target}/`));
  }

  /** Every cwd and open-file path of every live process (Linux /proc), or null where /proc cannot be read. */
  usedPaths(): string[] | null {
    if (!existsSync('/proc/self/fd')) return null;
    const used = [];
    for (const pid of readdirSync('/proc').filter((n) => /^\d+$/.test(n))) {
      used.push(this.link(`/proc/${pid}/cwd`));
      for (const fd of this.entries(`/proc/${pid}/fd`)) used.push(this.link(`/proc/${pid}/fd/${fd}`));
    }
    return used.filter((p) => p.startsWith('/'));
  }

  /** A symlink's target, '' when it is gone or unreadable (a process may exit mid-scan). */
  private link(path: string): string {
    try {
      return readlinkSync(path);
    } catch {
      return '';
    }
  }

  /** A directory's entries, none when it is gone or unreadable. */
  private entries(dir: string): string[] {
    try {
      return readdirSync(dir);
    } catch {
      return [];
    }
  }

  /** The names of the `.ts` files below `dir` (any depth, `gen` skipped) — each may own a fixture folder. */
  private modules(dir: string, gen: string): string[] {
    if (!existsSync(dir)) return [];
    return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      const path = `${dir}/${e.name}`;
      if (e.isDirectory()) return path === gen ? [] : this.modules(path, gen);
      return e.name.endsWith('.ts') ? [e.name.replace(/\.ts$/, '')] : [];
    });
  }

  /** Every component scratch folder (`…/latest/<scratchFolder>`) below `root` — derived from the tree, never a list. */
  gens(root: string = 'EAMD.ucp/Components'): string[] {
    return this.scratchDirs(root, new M1Catalog());
  }

  /** Releases every component lock below `root` held by this run (the run's teardown). Answers the gens it released. */
  release(root: string = 'EAMD.ucp/Components'): string[] {
    const held = this.gens(root).filter((d) => this.read(`${d}/lock`) === String(this.runId));
    for (const d of held) rmSync(`${d}/lock`, { force: true });
    return held;
  }

  private read(file: string): string {
    try {
      return readFileSync(file, 'utf8').trim();
    } catch {
      return '';
    }
  }

  /**
   * The TMPDIR of every process of a run — exactly what `os.tmpdir()` answers in a run — so tools that only know the OS
   * tmpdir (Vite's SSR cache, tsx, node's compile cache) land inside too. It is `<home>tmp` ITSELF — no alias, no symlink (Tron); nothing creates a unix socket there
   * (TypeScript runs through the tsx loader, never the tsx CLI). An INHERITED TMPDIR that already resolves into a scratch tmp is kept, so a run inside a scratch COPY of
   * the repo reuses the outer short path instead of a deeper one.
   */
  get tmp(): string {
    const catalog = new M1Catalog();
    const inherited = process.env.TMPDIR;
    if (inherited !== undefined && existsSync(inherited) && `${realpathSync(inherited)}/`.includes(`/latest/${catalog.scratchTmp}/`)) return inherited;
    const target = `${this.home}tmp`;
    mkdirSync(target, { recursive: true });
    return target;
  }

  /**
   * vitest globalSetup — the RUN (ruling A): the outermost run marks itself (`WEB4MDA_RUN`, inherited by every worker and
   * child), takes the WEB4MDA lock for the whole run and WIPES the fixed tool tmp, so the run starts from nothing and its
   * scratch is bounded by construction. A NESTED run (a real `npm test` inside a scratch copy) inherits the outer run: it
   * neither wipes the outer tool tmp nor takes its lock. Teardown releases every component lock the run holds.
   */
  static run(): () => void {
    const scratch = new Scratch();
    const nested = process.env.WEB4MDA_RUN !== undefined;
    if (!nested) {
      process.env.WEB4MDA_RUN = String(process.pid);
      scratch.lock(scratch.home);
      scratch.wipe(scratch.tmp);
    }
    process.env.TMPDIR = scratch.tmp;
    return () => {
      if (!nested) scratch.release();
    };
  }

  private isAlive(pid: number): boolean {
    try {
      process.kill(pid, 0);
      return true;
    } catch (error) {
      return (error as { code?: string }).code === 'EPERM'; // alive, owned by someone else
    }
  }

  /** A scratch copy of the repository (cwd = the repo root) in the fixed fixture `name`: package files, the components, scripts — never a scratch folder. */
  init(name: string = 'repo'): this {
    this.dir = this.fixture(name);
    for (const f of ['package.json', 'tsconfig.json']) cpSync(f, `${this.dir}/${f}`);
    for (const d of ['EAMD.ucp/Components', 'scripts']) this.copy(d, `${this.dir}/${d}`); // every generated language lives in EAMD.ucp/Components/ (spec 12 inc 6 C4)
    symlinkSync(`${process.cwd()}/node_modules`, `${this.dir}/node_modules`);
    return this;
  }

  /**
   * Every entry below `root`, relative to it — `readdirSync(root, { recursive: true })` that never DESCENDS into a scratch
   * folder (H3). A flat recursive listing cannot prune: it would enter test/gen while parallel tests create and delete
   * scratch there (measured: ENOENT scandir races). Symlinks are listed, never followed, like the recursive readdir.
   */
  list(root: string, relative: string = ''): string[] {
    const catalog = new M1Catalog();
    return readdirSync(relative === '' ? root : `${root}/${relative}`, { withFileTypes: true }).flatMap((e) => {
      const r = relative === '' ? e.name : `${relative}/${e.name}`;
      if (!e.isDirectory()) return [r];
      return catalog.isScratch(`${root}/${r}`) ? [] : [r, ...this.list(root, r)];
    });
  }

  /**
   * Copies a tree WITHOUT its scratch folders (plan H2: "the copy skips test/gen") — a copy never carries scratch into
   * scratch. Every subtree that holds no scratch folder goes through ONE native recursive cpSync (a filter forces node's
   * per-entry JS path: measured ~250 ms vs a fraction for the tree); only the ancestors of a scratch folder are walked.
   */
  copy(from: string, to: string): void {
    const catalog = new M1Catalog();
    const scratchDirs = this.scratchDirs(from, catalog);
    const walk = (src: string, dst: string): void => {
      if (!scratchDirs.some((d) => d.startsWith(`${src}/`))) {
        cpSync(src, dst, { recursive: true, verbatimSymlinks: true }); // a link is copied AS ITS TEXT: node otherwise rewrites a RELATIVE target to an ABSOLUTE one into the source tree (S4b part links live in Components — measured: all 1791 differed)
        return;
      }
      mkdirSync(dst, { recursive: true });
      for (const e of readdirSync(src, { withFileTypes: true })) {
        const path = `${src}/${e.name}`;
        if (e.isDirectory() && catalog.isScratch(path)) continue;
        walk(path, `${dst}/${e.name}`);
      }
    };
    walk(from, to);
  }

  /** The scratch folders below `root` (directories only, never descending into one). */
  private scratchDirs(root: string, catalog: M1Catalog): string[] {
    if (!statSync(root).isDirectory()) return []; // a FILE holds no scratch folder (copy('vitest.config.ts', …) is legal)
    return readdirSync(root, { withFileTypes: true }).flatMap((e) => {
      if (!e.isDirectory()) return [];
      const path = `${root}/${e.name}`;
      return catalog.isScratch(path) ? [path] : this.scratchDirs(path, catalog);
    });
  }

  get root(): string {
    return this.dir;
  }

  edit(file: string, from: string | RegExp, to: string): void {
    const s = readFileSync(`${this.dir}/${file}`, 'utf8');
    if (typeof from === 'string' && !s.includes(from)) throw new Error(`Scratch.edit: ${file} must contain the seed target ${JSON.stringify(from)}`); // no vitest import: vitest.config derives TMPDIR from this class
    writeFileSync(`${this.dir}/${file}`, s.replace(from, to));
  }

  drop(): void {
    rmSync(this.dir, { recursive: true, force: true });
  }
}

export default Scratch.run;
