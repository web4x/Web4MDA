import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';

/**
 * Scratch — the ONE scratch root of the product (plan 2026-10-06 H2): every test and gate makes its temporary folders
 * HERE, under `…/Web4MDA/latest/test/gen/`, never in the OS tmpdir. The folder is DERIVED from the product's one
 * constant, `M1Catalog.scratchFolder` (oopPO ruling A: the walker that must skip it owns it; test depends on product).
 * An instance made with init() is also a scratch COPY of the repository to seed breakage into — the real scripts run
 * there, the real tree stays untouched; the copy never carries the scratch folder itself.
 */
export class Scratch {
  private dir = '';
  constructor() {}

  /** The scratch root `<Web4MDA>/latest/<scratchFolder>/`, created on demand (absolute, trailing slash). */
  get home(): string {
    const home = fileURLToPath(new URL(`../${new M1Catalog().scratchFolder}/`, import.meta.url));
    mkdirSync(home, { recursive: true });
    return home;
  }

  /**
   * The TMPDIR of every process of a run, so tools that only know the OS tmpdir (Vite's SSR cache, tsx, node's compile
   * cache) land inside too. It is the SHORT alias `<repo>/<scratchAlias>` -> `<home>tmp` (a unix socket path is capped
   * at 108 bytes). An INHERITED TMPDIR that already resolves into a scratch tmp is kept, so a run inside a scratch COPY of
   * the repo reuses the outer short path instead of a deeper one.
   */
  get tmp(): string {
    const catalog = new M1Catalog();
    const inherited = process.env.TMPDIR;
    if (inherited !== undefined && existsSync(inherited) && `${realpathSync(inherited)}/`.includes(`/latest/${catalog.scratchTmp}/`)) return inherited;
    const target = `${this.home}tmp`;
    mkdirSync(target, { recursive: true });
    const alias = `${process.cwd()}/${catalog.scratchAlias}`;
    if (!this.isLink(alias)) symlinkSync(target, alias);
    return alias;
  }

  private isLink(path: string): boolean {
    try {
      return lstatSync(path).isSymbolicLink();
    } catch {
      return false;
    }
  }

  /**
   * A fresh, unique folder under the scratch root — the in-repo mkdtemp every test and gate uses. Addressed through the
   * SHORT alias (`<repo>/.tmp/<prefix>…`, physically `<home>tmp/<prefix>…`): exactly what `os.tmpdir()` answers in a run,
   * short enough for unix sockets, and its path string never reads as a test folder of this repo.
   */
  temp(prefix: string): string {
    return mkdtempSync(`${this.tmp}/${prefix}`);
  }

  /** A scratch copy of the repository (cwd = the repo root): package files, the components, scripts — never a scratch folder. */
  init(): this {
    this.dir = this.temp('web4mda-pipeline-');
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

  /** Copies a tree WITHOUT its scratch folders (plan H2: "the copy skips test/gen") — a copy never carries scratch into scratch. */
  copy(from: string, to: string): void {
    const catalog = new M1Catalog();
    cpSync(from, to, { recursive: true, filter: (path) => !catalog.isScratch(path) });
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
