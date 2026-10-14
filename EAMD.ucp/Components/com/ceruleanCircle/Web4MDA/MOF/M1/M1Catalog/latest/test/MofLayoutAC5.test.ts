// test-subject: M1Catalog — H5m-3 rev 3: subject by ASSERTIONS
import { Child } from '../../../../../latest/test/Child.js';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { AttributeModel } from '../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { Model } from '../../../../../latest/src/ts/EAM/layer3/Model.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { M1Catalog } from '../src/ts/EAM/layer2/M1Catalog.js';
import { M1Class } from '../../../M1Class/latest/src/ts/EAM/layer2/M1Class.js';
import { Source } from '../../../../../latest/test/Source.js';
import { Scratch } from '../../../../../latest/test/Scratch.js';

/**
 * AC5 (spec/mof-self.md:42 + rules 5/6) — MOF in the layout, gated by an oracle INDEPENDENT of the producer
 * (oopTester, spec-11 inc 5). The expected set comes from the MODEL field `ClassModel.namespace`; the oracle never
 * calls Namespace.declare or the layout to compute what it expects. Arms:
 *  A  expected set = every catalogued MOF class + the placed M1Catalog; an ABSTRACT class is a Package unit (rule 6)
 *  B/C every component at EAMD.ucp/Components/…/Web4MDA/MOF/<Mx>/<Name>/ (beside the Version), found set == expected set BOTH ways (missing or extra = RED)
 *  D  the producer's stated dotted name (the component's Version `namespace`) == the model-derived dotted name
 *  E  the model Mx agrees with RUNTIME LINEAGE (never a source parse); 0 or 2 lineages = CONFOUND
 *  F  EAMD.ucp/Components/ holds only the root namespace `com` (spec 12 inc 6 C4)
 *  G1 zero source reads while the producer loads + lays out (every fs read API trapped, in a child process)
 *  G2 placement is a function of the MODEL only: invariant under cwd/root relocation; follows a changed model field
 */
const PKG = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA'; // the PACKAGE: its Version `latest` and, BESIDE it, its components (rule 4, Tron 2026-09-30)
const DOT = 'com.ceruleanCircle.Web4MDA';
/** The package root every I4c namespace is rooted at — rule 7a: the WHOLE qualified name (the package sits one level above it), never one popped segment. */
const ROOT = DOT;

/** I4c (Tron, DRY): `ClassModel.namespace` is the ONE location fact — RELATIVE to the package, rooted at ROOT, never empty.
 *  The oracle reads it by that RULE (never by asking the producer); an unrooted or empty namespace throws, so no arm can misderive silently. */
class RelativeNamespace {
  private segments: string[] = [];
  constructor() {}
  init(namespace: string): this {
    const s = namespace.split('.');
    const root = ROOT.split('.');
    if (namespace === root.slice(0, -1).join('.')) {
      this.segments = []; // rule 7a: the PACKAGE's own namespace sits one level above the root it defines — relative '' like the root itself
      return this;
    }
    if (namespace === '' || s.slice(0, root.length).join('.') !== ROOT) throw new Error(`oracle: namespace '${namespace}' is not rooted at '${ROOT}' (I4c)`);
    this.segments = s.slice(root.length);
    return this;
  }
  /** The path below the package root: 'MOF.M1' for 'Web4MDA.MOF.M1'. */
  get relative(): string {
    return this.segments.join('.');
  }
  /** The MOF level: 'M1' for 'Web4MDA.MOF.M1'; '' when not under MOF. */
  get mx(): string {
    return this.segments[0] === 'MOF' ? (this.segments[1] ?? '') : '';
  }
  get isMof(): boolean {
    return this.segments[0] === 'MOF';
  }
}
/**
 * Budgets for the arms that spawn the producer in a child process (2.5x the worst OBSERVED under full-suite load).
 * ONE child: re-measured 2026-09-30 as the suite grew — 449..801 ms typical over 5 full runs on 9850d5a, but a tail of
 * 4085 ms (9850d5a) and 4367 ms (f785c57) timed the old 4000 ms budget out: 2.5 x 4367 = 10918 -> 11000.
 * TWO children (G2a): its 8000 ms budget was STRIPPED (oopPO 2026-10-06): 8000 <= the derived default 8500 — it runs on the default.
 */
const ONE_CHILD_MS = 11000;

/** One MOF component the model says must exist: where, and under which dotted name. */
class ExpectedComponent {
  private model: ClassModel = new ClassModel();
  constructor() {}
  init(model: ClassModel): this {
    this.model = model;
    return this;
  }
  get name(): string {
    return this.model.name;
  }
  get mx(): string {
    return new RelativeNamespace().init(this.model.namespace).mx;
  }
  get folder(): string {
    return `MOF/${this.mx}/${this.name}`;
  }
  get dotted(): string {
    return `${DOT}.${new RelativeNamespace().init(this.model.namespace).relative}.${this.name}.latest`;
  }
}

/** Arm A: the expected set, read from the MODEL only. */
class ExpectedSet {
  private models: ClassModel[] = [];
  constructor() {}
  init(catalog: M1Catalog = new M1Catalog().init()): this {
    this.models = [...catalog.classes().filter((c) => new RelativeNamespace().init(c.namespace).isMof), catalog.placedModel()];
    return this;
  }
  get all(): ClassModel[] {
    return this.models;
  }
  get components(): ExpectedComponent[] {
    return this.models.filter((m) => !m.isAbstract).map((m) => new ExpectedComponent().init(m));
  }
  get packageUnits(): ClassModel[] {
    return this.models.filter((m) => m.isAbstract);
  }
  /** A package unit's HOME folder = its relative namespace as a path ('' = the Package itself): M3Element (MOF.M3) -> 'MOF/M3'. */
  homeOf(u: ClassModel): string {
    return new RelativeNamespace().init(u.namespace).relative.split('.').filter((s) => s !== '').join('/');
  }
  /**
   * Ruling 4 (Tron 2026-10-05, eamd-ucp rule 3's ONE exception): the plain-Namespace folders whose Version is the HOME of Package
   * units — NOT components. DERIVED from the model (the abstract MOF classes' namespaces), never a hand list.
   */
  get homes(): string[] {
    return [...new Set(this.packageUnits.map((u) => this.homeOf(u)).filter((h) => h !== ''))].sort();
  }
}

/** Arms A (rule-6 split), B/C and F on a component tree on disk — the committed one, or a seeded copy. */
class LayoutOnDisk {
  private root = 'EAMD.ucp/Components';
  constructor() {}
  init(root: string): this {
    this.root = root;
    return this;
  }
  violations(expected: ExpectedSet): string[] {
    const v: string[] = [];
    const pkg = `${this.root}/${PKG.slice('EAMD.ucp/Components/'.length)}`;
    const top = readdirSync(this.root).sort();
    if (JSON.stringify(top) !== JSON.stringify(['com'])) v.push(`F: EAMD.ucp/Components/ holds ${JSON.stringify(top)}`);
    const want = expected.components.map((c) => c.folder).sort();
    // FOUND is DERIVED from the tree, never filtered to the model's names (a known-name filter is blind to an unknown extra):
    // every folder at MOF/<Mx>/<X> claims to be a component, and so does every component-SHAPED folder (it has a `latest`
    // child) at any other depth under MOF/ or anywhere below a Version (`…/latest/…`)
    // ruling 4: a DERIVED home (plain Namespace + its Version) is not a component; an UNDERIVED one is still claimed -> RED by name
    const homeDirs = expected.homes.flatMap((h) => [h, `${h}/latest`]);
    const found = this.dirs(pkg)
      .filter((d) => {
        if (homeDirs.includes(d)) return false;
        const s = d.split('/');
        const shaped = existsSync(`${pkg}/${d}/latest`);
        if (s[0] === 'MOF') return s.length === 3 || (!s.includes('latest') && shaped);
        return s.includes('latest') && s[s.length - 1] !== 'latest' && shaped;
      })
      .sort();
    for (const w of want) if (!found.includes(w)) v.push(`C: missing ${w}`);
    for (const f of found) if (!want.includes(f)) v.push(`C: extra ${f}`);
    for (const w of want) if (!existsSync(`${pkg}/${w}/latest/src`)) v.push(`B: ${w} has no latest/src`);
    const mxWant = [...new Set(expected.components.map((c) => c.mx))].sort();
    const mxFound = existsSync(`${pkg}/MOF`) ? readdirSync(`${pkg}/MOF`).sort() : [];
    if (JSON.stringify(mxFound) !== JSON.stringify(mxWant)) v.push(`C: MOF/ holds ${JSON.stringify(mxFound)}, model wants ${JSON.stringify(mxWant)}`);
    for (const h of expected.homes) if (!existsSync(`${pkg}/${h}/latest/src`)) v.push(`A: home ${h} (ruling 4) has no latest/src`);
    for (const u of expected.packageUnits) {
      // read in a language that is not class-per-component (puml): a package unit's diagram lives at its HOME's latest/src/puml
      // (ruling 4: its namespace folder's Version; the Package's own latest when its namespace is the Package)
      const home = expected.homeOf(u);
      const at = `${pkg}/${home === '' ? '' : home + '/'}latest/src/puml`;
      if (!this.files(at).some((f) => f.endsWith(`/${u.name}.puml`))) v.push(`A: package unit ${u.name} missing at its home ${home || '(package)'}/latest/src/puml`);
    }
    return v;
  }
  /** Every directory below `root`, relative to it. */
  private dirs(root: string, rel = ''): string[] {
    const out: string[] = [];
    for (const e of readdirSync(`${root}/${rel}`, { withFileTypes: true })) {
      if (!e.isDirectory()) continue;
      const r = rel === '' ? e.name : `${rel}/${e.name}`;
      if (new M1Catalog().isScratch(`${root}/${r}`)) continue; // H3: the ONE exclusion
      out.push(r, ...this.dirs(root, r));
    }
    return out;
  }
  private files(root: string): string[] {
    if (!existsSync(root)) return [];
    const out: string[] = [];
    for (const e of readdirSync(root, { withFileTypes: true })) {
      const p = `${root}/${e.name}`;
      if (e.isDirectory() && !new M1Catalog().isScratch(p)) out.push(...this.files(p));
      else out.push(p);
    }
    return out;
  }
}

/** Arm E: the Mx each MOF class has by RUNTIME LINEAGE — observed behaviour and prototype chains, never source text. */
class RuntimeLineage {
  private witnessed = new Set<string>();
  private ctors = new Map<string, unknown>();
  constructor() {}
  async init(expected: ExpectedSet, resolves = true): Promise<this> {
    for (const m of expected.all) {
      const file = this.fileOf(m.name);
      const mod = (await import(pathToFileURL(`${process.cwd()}/${file.replace(/\.ts$/, '.js')}`).href)) as Record<string, unknown>; // AC4b: absolute, independent of where this test sits
      this.ctors.set(m.name, mod[m.name]);
    }
    this.observe();
    if (resolves) await this.observeResolves();
    return this;
  }
  /**
   * M2 ALSO = what a RESOLVE instantiates on its M2 side (oopPO FORK 2 ruling, after P4): every stored unit on DISK
   * (EAMD.ucp/Scenario/Index/…/<uuid>.scenario.json) is read back through the REAL store; a MOF class is witnessed when it is
   * INSTANTIATED (its init observed with a Model) during that get AND is the instance the get answers. OBSERVED, never ASKED:
   * this oracle never consults Mof.incorporating (the code under test would be judging itself).
   */
  private resolved = new Set<string>();
  resolvedUnits = 0;
  storedUnits = 0;
  private async observeResolves(): Promise<void> {
    const index = 'EAMD.ucp/Scenario/Index';
    const uuids = (readdirSync(index, { recursive: true }) as string[]).filter((f) => f.endsWith('.scenario.json')).map((f) => f.split('/').pop()?.replace(/\.scenario\.json$/, '') ?? '');
    this.storedUnits = uuids.length;
    const store = new M1Catalog().init().liveIndex(); // the repository's LIVE store (EAMD.ucp/Scenario/Index) — read only (get), never written
    const restore: Array<() => void> = [];
    let initialised: string[] = [];
    for (const k of this.ctors.values()) {
      const proto = (k as { prototype: { init?: (...a: unknown[]) => unknown } }).prototype;
      const orig = proto.init;
      if (typeof orig !== 'function') continue;
      proto.init = function (this: object, ...a: unknown[]) {
        if (a[0] instanceof Model) initialised.push(this.constructor.name);
        return orig.apply(this, a);
      };
      restore.push(() => (proto.init = orig));
    }
    try {
      for (const uuid of uuids) {
        initialised = [];
        const unit = await store.get(uuid);
        this.resolvedUnits += 1;
        if (initialised.includes(unit.constructor.name)) this.resolved.add(unit.constructor.name);
      }
    } finally {
      for (const r of restore) r();
    }
    for (const n of this.resolved) this.witnessed.add(n);
  }
  get resolveWitnessed(): string[] {
    return [...this.resolved].sort();
  }
  /** M2 = what the pipeline uses as an M1Class's metaclass, or constructs to render an M1 attribute/relationship unit. */
  private observe(): void {
    const catalog = new M1Catalog().init();
    const restore: Array<() => void> = [];
    const m1 = M1Class.prototype as unknown as { init: (...a: unknown[]) => unknown };
    const m1Init = m1.init;
    const seen = this.witnessed;
    m1.init = function (this: unknown, ...a: unknown[]) {
      const meta = a[1];
      if (meta !== undefined && meta !== null) seen.add((meta as object).constructor.name);
      return m1Init.apply(this, a);
    };
    restore.push(() => (m1.init = m1Init));
    let depth = 0; // U1 S3 (a): nesting of hooked init calls - the import is MADE by the OUTERMOST one (M3Import's inner init only helps it instantiate)
    for (const k of this.ctors.values()) {
      const proto = (k as { prototype: { init?: (...a: unknown[]) => unknown } }).prototype;
      const orig = proto.init;
      if (typeof orig !== 'function') continue;
      proto.init = function (this: object, ...a: unknown[]) {
        if (a[0] instanceof AttributeModel || a[0] instanceof RelationshipModel) seen.add(this.constructor.name);
        depth += 1;
        let done: unknown;
        try {
          done = orig.apply(this, a);
        } finally {
          depth -= 1;
        }
        // U1 S3 ruling (a), oopPO 2026-10-14: every import - derived from a stored dependency unit - is MADE by the M2 import concept
        // during the render; OBSERVED by its outcome, never asked of Mof: the OUTERMOST init (depth 0), given plain JSON (not an
        // existing Model), whose instance answers with the M1 ImportModel it built - a REAL import, naming its declarer (M1Layout's
        // component FOLDERS are instances of their class too: an M3Import folder answers with a nameless-declarer ImportModel, never an import)
        const made = (this as { unit?: unknown }).unit;
        if (depth === 0 && !(a[0] instanceof Model) && made instanceof ImportModel && made.declaredBy !== '') seen.add(this.constructor.name);
        return done;
      };
      restore.push(() => (proto.init = orig));
    }
    try {
      for (const language of catalog.languages()) for (const c of language.createExisting(catalog)) c.toSource();
    } finally {
      for (const r of restore) r();
    }
  }
  private chain(k: unknown): string[] {
    const out: string[] = [];
    let p = Object.getPrototypeOf(k) as { name?: string } | null;
    while (p !== null && p !== Function.prototype) {
      out.push(p.name ?? '');
      p = Object.getPrototypeOf(p) as { name?: string } | null;
    }
    return out;
  }
  /** M2 = witnessed ones closed under prototype lineage inside the MOF set (to a fixed point). */
  private get m2(): Set<string> {
    const w = new Set([...this.witnessed].filter((n) => this.ctors.has(n)));
    let grew = true;
    while (grew) {
      grew = false;
      for (const [n, k] of this.ctors) {
        if (w.has(n)) continue;
        const up = this.chain(k).filter((u) => this.ctors.has(u));
        const down = [...w].some((x) => this.chain(this.ctors.get(x)).includes(n));
        if (up.some((u) => w.has(u)) || down) {
          w.add(n);
          grew = true;
        }
      }
    }
    return w;
  }
  /** The runtime Mx of one class: M2 by witness, M3 by descent from the MOF abstract (rule 6), else M1. */
  lineageOf(name: string, abstracts: string[]): string {
    const m2 = this.m2.has(name);
    const m3 = !m2 && (abstracts.includes(name) || this.chain(this.ctors.get(name)).some((u) => abstracts.includes(u)));
    const hits = [m2 ? 'M2' : '', m3 ? 'M3' : ''].filter((h) => h !== '');
    if (m2 && (abstracts.includes(name) || this.chain(this.ctors.get(name)).some((u) => abstracts.includes(u)))) return 'CONFOUND';
    return hits.length === 0 ? 'M1' : (hits[0] ?? 'CONFOUND');
  }
  get witnessCount(): number {
    return this.witnessed.size;
  }
  /** The class's file on DISK (ground truth), found by name — never derived from the namespace field under test. */
  private fileOf(name: string): string {
    return new Source().init().of(name); // a walk of the WHOLE source tree by file name (AC4: an abstract MOF class sits in the Package's own src, not under MOF/)
  }
  private walk(root: string): string[] {
    const out: string[] = [];
    for (const e of readdirSync(root, { withFileTypes: true })) {
      const p = `${root}/${e.name}`;
      if (e.isDirectory() && !new M1Catalog().isScratch(p)) out.push(...this.walk(p));
      else out.push(p);
    }
    return out;
  }
}

/** Arms D, G1, G2: the PRODUCER run in a child process, every fs read API trapped around load + layOut. */
class PlacementRun {
  constructor() {}
  init(): this {
    return this;
  }
  /**
   * Scope (written before the first run): a SOURCE read is any fs read/list/stat whose path is under `<root>/src`
   * or a relative `src/…`, inside the window `await M1Layout.load(catalog); layOut(catalog, genRoot)`. It is recorded
   * AND thrown — unless the read is made BY the module loader (nearest non-internal caller frame under node_modules/,
   * e.g. tsx resolving `./X.js` to `X.ts` for `import()`): loading code is not reading source (measured: every such
   * call is tsx `candidateDoesntExist`). Any other fs access in the window is recorded as `other` and passed through. `seeds` run inside the
   * window before layOut (failability); `renamespace` rewrites one model's namespace AFTER load and BEFORE layOut (G2b: load resolves each class from its
   * namespace-derived unit, so a renamed-but-unmoved class cannot load — the placement step is isolated instead).
   */
  run(opts: { cwd?: string; genRoot?: string; seeds?: string[]; preSeeds?: string[]; renamespace?: [string, string] } = {}): {
    placed: Array<{ name: string; rel: string; dotted: string }>;
    sourceReads: string[];
    sourceLoads: string[];
    sanctionedLoads: number;
    catalogSanctioned: number;
    modelFiles: number;
    other: number;
    seeded: Array<{ sourceReads: string[]; sourceLoads: string[]; error: string }>;
    preSeeded: Array<{ sourceLoads: string[]; error: string }>;
    error: string;
  } {
    const root = process.cwd();
    const probe = `
      import fs from 'node:fs';
      import nodePath from 'node:path';
      import { register, syncBuiltinESMExports } from 'node:module';
      import { MessageChannel } from 'node:worker_threads';
      import { pathToFileURL } from 'node:url';
      const [root, genRoot, seedsJson, renJson, preSeedsJson] = process.argv.slice(1);
      // S-a (spec-12 AC5, inc 5a): a MODULE LOAD of a source file reads source too, and the fs traps below never see it (the
      // ESM loader fetches it). A module.register LOAD hook reports every loaded URL with the PHASE it happened in — the
      // named call site. The phase lives in SHARED memory, set synchronously before each step, so it is exact at load time
      // (a message would race the load). Sanctioned: a QUERY-FREE load in phase M1Layout.load of a file of its derived component
      // closure, or in phase M1Catalog.load of a model file it imports (spec 12 AC5, 5b chunk C) — each scoped to its call site.
      const PHASES = ['setup', 'seed', 'M1Catalog.load', 'M1Layout.load', 'layOut'];
      const phase = new Int32Array(new SharedArrayBuffer(4));
      const { port1, port2 } = new MessageChannel();
      const loads = [];
      let flushed = () => {};
      port1.on('message', (m) => { if (m === 'flushed') flushed(); else loads.push(m); });
      const HOOK = "let port, phase; export async function initialize(d) { port = d.port; phase = d.phase; port.on('message', () => port.postMessage('flushed')); } export async function load(url, context, next) { port.postMessage({ url, phase: Atomics.load(phase, 0) }); return next(url, context); }";
      register('data:text/javascript,' + encodeURIComponent(HOOK), { data: { port: port2, phase }, transferList: [port2] });
      const at = (name) => Atomics.store(phase, 0, PHASES.indexOf(name));
      const drain = () => new Promise((resolve) => { flushed = resolve; port1.postMessage('flush'); });
      const { M1Catalog } = await import(pathToFileURL(root + '/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts').href);
      const { M1Layout } = await import(pathToFileURL(root + '/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.ts').href);
      // one seed = one async body (fs, root, at); a seed may enter a phase to prove a guard INSIDE it, the phase is reset after
      const runSeed = async (code) => {
        const from = loads.length;
        let e2 = '';
        try { await new (Object.getPrototypeOf(async () => undefined).constructor)('fs', 'root', 'at', code)(fs, root, at); }
        catch (e) { e2 = String(e && e.message).split('\\n')[0]; }
        at('seed');
        await drain();
        return { from, to: loads.length, error: e2 };
      };
      // PRE-load seeds run BEFORE M1Catalog.load: the only moment a model source can be loaded FRESH outside its call site
      at('seed');
      const preRuns = [];
      for (const code of JSON.parse(preSeedsJson)) preRuns.push(await runSeed(code));
      // spec 12 rule 5 + AC5 chunk C: the model sources load ONCE, in their OWN phase — a sanctioned window scoped to this
      // named call site (was: the unreported setup phase). fs traps are not armed here (NodeJSFolder's walk is the loader's
      // listing, before the placement window); every MODULE load in it is judged below.
      const catalogFrom = loads.length;
      at('M1Catalog.load');
      await M1Catalog.load();
      at('setup');
      await drain();
      const catalogLoads = loads.slice(catalogFrom);
      const catalog = new M1Catalog().init();
      const ren = JSON.parse(renJson);
      const sourceReads = [];
      let other = 0;
      // A read made BY THE MODULE LOADER (stack through node:internal/modules/ — e.g. M1Layout.load's sanctioned import() of a
      // component) is code loading, not reading source as data; it surfaced only once file: URLs resolved (FileServer.ts).
      // L2 (oopPO): decided by the RESOLVED path under the root — URL, file: string, ./, ../ or absolute spelling all resolve
      // first (root realpath'd too, before any trap is installed), so no spelling of a source path can escape the detector.
      const sourceRoots = [nodePath.resolve(root, 'EAMD.ucp/Components'), fs.realpathSync(nodePath.resolve(root, 'EAMD.ucp/Components'))];
      const pathOf = (p) => (p instanceof URL ? decodeURIComponent(p.pathname) : String(p).startsWith('file:') ? decodeURIComponent(new URL(String(p)).pathname) : String(p));
      const isSource = (p) => { if (typeof p === 'number') return false; const abs = nodePath.resolve(pathOf(p)); return sourceRoots.some((r) => abs === r || abs.startsWith(r + '/')); };
      const names = ['readFileSync', 'readFile', 'readdirSync', 'readdir', 'openSync', 'open', 'createReadStream', 'readSync', 'read',
        'opendirSync', 'opendir', 'statSync', 'stat', 'lstatSync', 'lstat', 'existsSync', 'accessSync', 'access', 'readlinkSync',
        'readlink', 'realpathSync', 'readvSync', 'readv'];
      const originals = {};
      // L3 (oopPO): the ONE sanctioned exemption — the ESM loader FETCHING THE SOURCE (first foreign frame = getSourceSync)
      // of a component class file that M1Layout.load imports (derived from the catalog: concrete UcpComponent descendants).
      // M1Layout.load's own frame is NOT on that stack (measured: import()'s async boundary), so the call site is pinned by
      // the loader frame + the exact file set. A module reading source AS DATA at its top level has ITS OWN frame first -> SEEN.
      const models = new Map(catalog.classes().map((c) => [c.name, c]));
      const bare = (x) => String(x ?? '').replace(/<.*>$/, '');
      const isComponentClass = (n) => { const c = models.get(n); if (c === undefined || c.isAbstract) return false; let s = bare(c.superclass); for (let i = 0; s !== '' && i < 64; i++) { if (s === 'UcpComponent') return true; s = bare(models.get(s)?.superclass); } return false; };
      // what load() CAUSES to load: each component class + its static import closure (measured: importing FileServer fetches
      // FileServerModel) — derived from the catalog's STORED dependency units (U1 S3 ruling oopPO 2026-10-14: the authored
      // ImportModels it read are gone; each unit's declarer = the class of that name, else the class declaring that type alias), never widened to 'any module'
      const closure = new Set([...models.keys()].filter(isComponentClass));
      const declarerOf = (t) => (models.has(t) ? t : [...models.values()].find((m) => (m.typeAliases ?? []).some((a) => a.name === t))?.name);
      for (const todo = [...closure]; todo.length > 0; ) for (const r of (models.get(todo.pop())?.relationships ?? []).filter((x) => x.kind === 'dependency')) { const d = declarerOf(r.target); if (d !== undefined && !closure.has(d)) { closure.add(d); todo.push(d); } }
      // EXACT repo paths (inc 5a: a basename set would sanction a same-named file ANYWHERE): each derived by a path-only
      // layout exactly as M1Layout.load derives its specifiers — the repo mirrors the layout (rule 6)
      const pathLayout = new M1Layout().init();
      pathLayout.standIn = true;
      pathLayout.layOutHome(catalog, '');
      const loadedFiles = new Set([...closure].map((n) => nodePath.resolve(root, String(pathLayout.classFolder(n, 'ts').path) + '/' + n + '.ts')));
      // M1Catalog.load's set, derived INDEPENDENTLY of its walk: each catalogued class's Definition at its owner's
      // <Owner>/latest/model/<Name>Definition.ts (spec 12, Tron Q1) — the owner folder from the same path-only layout
      const modelFiles = new Set(catalog.classes().map((c) => nodePath.resolve(root, String(pathLayout.classFolder(c.name, 'ts').path).replace(/\\/latest\\/src\\/.*$/, '/latest/model/') + c.name + 'Definition.ts')));
      const self = import.meta.url;
      const isSanctionedLoad = (p, stack) => {
        const frames = stack.split('\\n').slice(1).map((l) => l.trim()).filter((l) => !l.includes('(node:fs') && !l.includes(self) && !l.includes('[eval'));
        return /^at getSourceSync \\(node:internal\\/modules\\/esm\\/load:/.test(frames[0] ?? '') && loadedFiles.has(nodePath.resolve(pathOf(p)));
      };
      const trap = (name, orig) => function (...args) {
        const caller = (new Error().stack ?? '').split('\\n').slice(2).find((l) => !l.includes('node:internal')) ?? '';
        if (isSource(args[0]) && !caller.includes('/node_modules/') && !isSanctionedLoad(args[0], new Error().stack ?? '')) { sourceReads.push(name + ' ' + String(args[0])); throw new Error('source read during placement: ' + name); }
        other++;
        return orig.apply(this, args);
      };
      const arm = () => {
        for (const n of names) if (typeof fs[n] === 'function') { originals[n] = fs[n]; fs[n] = trap('fs.' + n, fs[n]); }
        for (const n of ['readFile', 'readdir', 'open', 'opendir', 'stat', 'lstat', 'access', 'readlink', 'realpath'])
          if (typeof fs.promises[n] === 'function') { originals['p.' + n] = fs.promises[n]; fs.promises[n] = trap('fs.promises.' + n, fs.promises[n]); }
        syncBuiltinESMExports();
      };
      const isSourceLoad = (l) => String(l.url).startsWith('file:') && isSource(l.url) && new URL(l.url).pathname.endsWith('.ts');
      const pathOfLoad = (l) => nodePath.resolve(decodeURIComponent(new URL(l.url).pathname));
      // 5a residual (b), closed: the match was path-only, so a cache-busted SECOND instance (ClassModel.ts?r1=…) of a
      // sanctioned file loaded inside the window counted sanctioned. Only a QUERY-FREE URL is the load its call site causes.
      const isQueryFree = (l) => new URL(l.url).search === '';
      const sanctionedSets = { 'M1Layout.load': loadedFiles, 'M1Catalog.load': modelFiles };
      const isSanctionedModuleLoad = (l) => isQueryFree(l) && (sanctionedSets[PHASES[l.phase]]?.has(pathOfLoad(l)) ?? false);
      // every report NAMES the guard that rejected it
      const why = (l) => {
        const p = pathOfLoad(l);
        if (!loadedFiles.has(p) && !modelFiles.has(p)) return 'not in a sanctioned set';
        return isQueryFree(l) ? 'outside its call site' : 'cache-busted instance ' + new URL(l.url).search;
      };
      const reported = (xs) => xs.filter((l) => PHASES[l.phase] !== 'setup' && isSourceLoad(l) && !isSanctionedModuleLoad(l)).map((l) => PHASES[l.phase] + ' ' + pathOfLoad(l).replace(root + '/', '') + ' — ' + why(l));
      const preSeeded = preRuns.map((r) => ({ sourceLoads: reported(loads.slice(r.from, r.to)), error: r.error }));
      const seeded = [];
      at('seed');
      arm();
      for (const code of JSON.parse(seedsJson)) {
        sourceReads.length = 0;
        const run = await runSeed(code);
        seeded.push({ sourceReads: [...sourceReads], sourceLoads: reported(loads.slice(run.from, run.to)), error: run.error });
      }
      sourceReads.length = 0;
      other = 0;
      let error = '';
      const placed = [];
      const window = loads.length;
      try {
        at('M1Layout.load');
        await M1Layout.load(catalog);
        at('layOut');
        if (ren.length === 2) {
          const orig = catalog.classes.bind(catalog);
          catalog.classes = () => orig().map((c) => { if (c.name === ren[0]) c.namespace = ren[1]; return c; });
        }
        const lay = new M1Layout().init().layOutHome(catalog, genRoot);
        for (const f of lay.folders()) {
          const v = (f.children ?? []).find((c) => c.constructor.name === 'Version');
          // relative to the run's OWN gen root first: the root may itself lie under a MOF component (this test lives in M1Catalog)
          const local = genRoot !== '' && String(f.path).startsWith(genRoot) ? String(f.path).slice(genRoot.length) : String(f.path);
          if (f.constructor.name === f.name && v !== undefined && local.includes('/MOF/'))
            placed.push({ name: f.name, rel: local.slice(local.indexOf('/MOF/') + 1), dotted: v.namespace });
        }
      } catch (e) { error = String(e && e.message).split('\\n')[0]; }
      await drain();
      const sourceLoads = reported([...catalogLoads, ...loads.slice(window)]);
      const sanctionedLoads = loads.slice(window).filter((l) => isSourceLoad(l) && isSanctionedModuleLoad(l)).length;
      const catalogSanctioned = catalogLoads.filter((l) => isSourceLoad(l) && isSanctionedModuleLoad(l)).length;
      port1.close();
      console.log(JSON.stringify({ placed, sourceReads, sourceLoads, sanctionedLoads, catalogSanctioned, modelFiles: modelFiles.size, other, seeded, preSeeded, error }));`;
    const r = Child.spawnSync(
      process.execPath,
      ['--import', pathToFileURL(`${root}/node_modules/tsx/dist/loader.mjs`).href, '--input-type=module', '-e', probe, root, opts.genRoot ?? '', JSON.stringify(opts.seeds ?? []), JSON.stringify(opts.renamespace ?? []), JSON.stringify(opts.preSeeds ?? [])],
      { encoding: 'utf8', cwd: opts.cwd ?? root },
    );
    const line = r.stdout.split('\n').filter((l) => l.startsWith('{')).join('');
    if (line === '') throw new Error(`placement probe produced no result: ${r.stderr.split('\n').slice(0, 4).join(' | ')}`);
    return JSON.parse(line) as {
      placed: Array<{ name: string; rel: string; dotted: string }>;
      sourceReads: string[];
      sourceLoads: string[];
      sanctionedLoads: number;
      catalogSanctioned: number;
      modelFiles: number;
      other: number;
      seeded: Array<{ sourceReads: string[]; sourceLoads: string[]; error: string }>;
      preSeeded: Array<{ sourceLoads: string[]; error: string }>;
      error: string;
    };
  }
}

/**
 * The ONE resolving runtime-lineage observation of a file run (P6, oopTester). E, its FORK 2 and its namespace arm read the SAME
 * committed tree and the SAME store, so they share one observation instead of reading every stored unit back three times.
 * A RuntimeLineage is a read-only snapshot (observe/observeResolves restore every patched init in `finally`): sharing it changes
 * nothing any arm asserts. Lazy: whichever arm runs first observes; an arm run alone (-t) still observes for itself.
 */
class SharedLineage {
  private expected: ExpectedSet = new ExpectedSet();
  private observation: Promise<RuntimeLineage> | undefined = undefined;
  constructor() {}
  init(expected: ExpectedSet): this {
    this.expected = expected;
    return this;
  }
  resolving(): Promise<RuntimeLineage> {
    this.observation ??= new RuntimeLineage().init(this.expected);
    return this.observation;
  }
}

describe('AC5 · MOF in the layout — independent model-derived oracle (oopTester, spec-11 inc 5)', () => {
  const expected = new ExpectedSet().init();
  const lineages = new SharedLineage().init(expected);

  it('A: the expected set comes from the MODEL — MOF classes + the placed M1Catalog; abstract classes are Package units', () => {
    expect(expected.components.length).toBeGreaterThan(20);
    expect(expected.components.map((c) => c.name)).toContain('M1Catalog');
    expect(expected.packageUnits.map((m) => m.name)).toEqual(['M3Element']);
    expect(expected.components.every((c) => ['M1', 'M2', 'M3'].includes(c.mx))).toBe(true);
  });

  it('B/C/F: the committed component tree holds EXACTLY the expected components at MOF/<Mx>/<Name>/latest, nothing else', () => {
    expect(new LayoutOnDisk().init('EAMD.ucp/Components').violations(expected)).toEqual([]);
  });

  it('is failable (B/C/F/A): each seeded layout defect is caught by its NAMED arm, on a copy of the committed component tree', () => {
    const seeds: Record<string, [(pkg: string, tree: string) => void, RegExp]> = {
      'wrong Mx': [(p) => { cpSync(`${p}/MOF/M2/M2AbstractClass`, `${p}/MOF/M3/M2AbstractClass`, { recursive: true }); rmSync(`${p}/MOF/M2/M2AbstractClass`, { recursive: true }); }, /^C: (missing|extra) MOF\/M(2|3)\/M2AbstractClass$/],
      'stray flat dir under MOF': [(p) => mkdirSync(`${p}/MOF/M2AbstractClass/latest/src`, { recursive: true }), /^C: (extra MOF\/M2AbstractClass|MOF\/ holds)/],
      'component INSIDE the Version (the pre-b8269f9 placement)': [(p) => mkdirSync(`${p}/latest/M1Graph/latest`, { recursive: true }), /^C: extra latest\/M1Graph$/],
      'dropped component': [(p) => rmSync(`${p}/MOF/M1/M1Sample`, { recursive: true }), /^C: missing MOF\/M1\/M1Sample$/],
      'UNKNOWN-named extra component (no model has this name)': [(p) => mkdirSync(`${p}/MOF/M2/Zzz/latest/src`, { recursive: true }), /^C: extra MOF\/M2\/Zzz$/],
      'UNKNOWN-named stray folder at a component position (not component-shaped)': [(p) => mkdirSync(`${p}/MOF/M1/notes`, { recursive: true }), /^C: extra MOF\/M1\/notes$/],
      'abstract given a component folder': [(p) => mkdirSync(`${p}/MOF/M3/M3Element/latest/src`, { recursive: true }), /^C: extra MOF\/M3\/M3Element$/],
      'EAMD.ucp/Components/ pollution': [(_p, t) => mkdirSync(`${t}/stray`), /^F: EAMD\.ucp\/Components\/ holds/],
      // ruling 4: M3Element's HOME is MOF/M3/latest — drop it THERE (dropping it at the Package root would be a toothless seed)
      'package unit dropped from its HOME (ruling 4)': [(p) => { for (const d of readdirSync(`${p}/MOF/M3/latest/src/puml/EAM`)) rmSync(`${p}/MOF/M3/latest/src/puml/EAM/${d}/M3Element.puml`, { force: true }); }, /^A: package unit M3Element missing at its home MOF\/M3/],
      'UNDERIVED home: a Version inside a plain Namespace no Package unit declares (ruling 4)': [(p) => mkdirSync(`${p}/MOF/M2/latest/src`, { recursive: true }), /^C: extra MOF\/M2$/],
      'derived HOME emptied (ruling 4)': [(p) => rmSync(`${p}/MOF/M3/latest/src`, { recursive: true, force: true }), /^A: home MOF\/M3 \(ruling 4\) has no latest\/src/],
    };
    for (const [label, [seed, guard]] of Object.entries(seeds)) {
      const dir = new Scratch().at(import.meta.url).fixture('ac5-seed');
      try {
        new Scratch().copy('EAMD.ucp/Components', `${dir}/EAMD.ucp/Components`);
        seed(`${dir}/${PKG}`, `${dir}/EAMD.ucp/Components`);
        const v = new LayoutOnDisk().init(`${dir}/EAMD.ucp/Components`).violations(expected);
        expect(v.length, label).toBeGreaterThan(0);
        expect(v.some((x) => guard.test(x)), `${label}: ${JSON.stringify(v)}`).toBe(true);
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    }
  }, 24000);

  it('E: every MOF class\'s model Mx equals its RUNTIME LINEAGE (no source parse); 0 or 2 lineages = CONFOUND', async () => {
    const lineage = await lineages.resolving();
    const abstracts = expected.packageUnits.map((m) => m.name);
    expect(lineage.witnessCount, 'the render really ran and witnessed metaclasses').toBeGreaterThan(5);
    // FORK 2 (behavioural, P4): EVERY stored unit was read back through the real store, and the resolve witnessed its M2 side
    expect(lineage.storedUnits, 'the store on DISK holds units to resolve — never vacuous').toBeGreaterThan(100);
    expect(lineage.resolvedUnits, 'every stored unit resolved (none skipped)').toBe(lineage.storedUnits);
    expect(lineage.resolveWitnessed.length, 'a resolve instantiated at least one MOF class on its M2 side').toBeGreaterThan(0);
    console.log(`AC5 E resolve witness: ${lineage.resolvedUnits}/${lineage.storedUnits} stored units resolved; witnessed M2: ${lineage.resolveWitnessed.join(', ')}`);
    const bad = expected.all
      .map((m) => ({ name: m.name, model: new RelativeNamespace().init(m.namespace).mx, runtime: lineage.lineageOf(m.name, abstracts) }))
      .filter((r) => r.model !== r.runtime);
    expect(bad).toEqual([]);
  }, 9500); // NAMED budget (vitest.config.ts rule: own in-suite time x 1.5, up to 500 ms): E owns the ONE resolving observation —
  // every stored unit read back through the REAL store (the AC: none skipped, never sampled) — measured in-suite at the fixed point 6316 ms -> 9500 (max seen 7825, 360a7a984, P6).

  it('is failable (E, FORK 2): WITHOUT the resolve witness the typing components fall back to M1 — the behaviour is what makes them M2; the oracle imports no Mof (observed, never asked)', async () => {
    const abstracts = expected.packageUnits.map((m) => m.name);
    const withWitness = await lineages.resolving();
    const renderOnly = await new RuntimeLineage().init(expected, false);
    const flipped = expected.all.filter((m) => withWitness.lineageOf(m.name, abstracts) === 'M2' && renderOnly.lineageOf(m.name, abstracts) === 'M1').map((m) => m.name).sort();
    expect(flipped.length, 'some class is M2 ONLY because a resolve instantiated it — the witness is not hollow').toBeGreaterThan(0);
    const resolveOnly = withWitness.resolveWitnessed.filter((n) => renderOnly.lineageOf(n, abstracts) === 'M1'); // INSTANTIATED by a resolve, never by the render
    expect(resolveOnly.length, 'a class is witnessed ONLY by a resolve').toBeGreaterThan(0);
    expect(resolveOnly.filter((n) => !flipped.includes(n)), 'every resolve-only witness flips M1 → M2').toEqual([]);
    expect(readFileSync(fileURLToPath(import.meta.url), 'utf8'), 'the oracle never imports Mof — it cannot ask Mof.incorporating').not.toMatch(/^import[^\n]*\bMof\b/m);
    console.log(`AC5 E FORK 2: M2 only by resolve witness: ${flipped.join(', ')}`);
  });

  it('is failable (E): a wrong-but-self-consistent namespace is caught by lineage, in every direction', async () => {
    const lineage = await lineages.resolving();
    const abstracts = expected.packageUnits.map((m) => m.name);
    const flips: Array<[string, string]> = [['M2AbstractClass', `${ROOT}.MOF.M1`], ['M1Graph', `${ROOT}.MOF.M2`], ['M3Class', `${ROOT}.MOF.M2`], ['M2ES2020Attribute', `${ROOT}.MOF.M3`]];
    for (const [name, wrong] of flips) {
      const seeded = new ExpectedSet().init();
      const m = seeded.all.find((x) => x.name === name);
      expect(m, name).toBeDefined();
      if (m !== undefined) m.namespace = wrong;
      const bad = seeded.all.filter((x) => new RelativeNamespace().init(x.namespace).mx !== lineage.lineageOf(x.name, abstracts)).map((x) => x.name);
      expect(bad, `${name} as ${wrong}`).toEqual([name]);
    }
  });

  it('D + G1: the producer places every expected component with the EXACT dotted name, reading ZERO source files', () => {
    const r = new PlacementRun().init().run();
    expect(r.sourceReads).toEqual([]);
    expect(r.sourceLoads, 'S-a: NO module load of a source file in the window outside M1Layout.load\'s sanctioned closure').toEqual([]);
    expect(r.sanctionedLoads, 'the load hook SAW the sanctioned loads (non-vacuous)').toBeGreaterThan(0);
    // chunk C: M1Catalog.load is its own sanctioned window — EVERY independently derived model file was loaded there,
    // query-free, and nothing else (sourceLoads above already includes that window)
    expect(r.modelFiles, 'the derived model-file set is not vacuous').toBeGreaterThan(0);
    expect(r.catalogSanctioned, 'M1Catalog.load loaded exactly the derived model files — derivation and loader agree').toBe(r.modelFiles);
    expect(r.error).toBe('');
    const byName = new Map(r.placed.map((p) => [p.name, p]));
    for (const c of expected.components) {
      const p = byName.get(c.name);
      expect(p, `${c.name} placed`).toBeDefined();
      expect(p?.rel, `${c.name} path`).toBe(`${c.folder}`);
      expect(p?.dotted, `${c.name} dotted name`).toBe(c.dotted);
    }
    expect(r.placed.length, 'placement is not vacuous: exactly the expected components').toBe(expected.components.length);
  }, ONE_CHILD_MS);

  it('is failable (G1): a source read inside the placement window is SEEN whatever its spelling (seed -> RED)', () => {
    const seeds: Record<string, string> = {
      'fs.readFileSync': "fs.readFileSync(root + '/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.ts', 'utf8')",
      'fs.readdirSync': "fs.readdirSync('EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF')",
      'fs.statSync': "fs.statSync(root + '/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2')",
      "import('node:fs')": "(await import('node:fs')).readFileSync(root + '/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/ClassModel.ts', 'utf8')",
      'process.getBuiltinModule': "process.getBuiltinModule('node:fs').readdirSync(root + '/EAMD.ucp/Components')",
      'fs.promises.readdir': "await fs.promises.readdir('EAMD.ucp/Components')",
      // L2 escape spellings — each a REAL source read the old prefix detector did not see (./, file: URL, a ../ detour)
      'fs.readFileSync ./': "fs.readFileSync('./EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/ClassModel.ts', 'utf8')",
      'fs.readFileSync URL': "fs.readFileSync(new URL('file://' + root + '/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/ClassModel.ts'), 'utf8')",
      'fs.statSync ../': "fs.statSync(root + '/EAMD.ucp/Components/../Components/com/ceruleanCircle/Web4MDA/MOF')",
      // S-b (oopTester, L3): a MODULE that reads source AS DATA at its top level — its read runs under module evaluation
      'module top-level read': "{ const f = " + JSON.stringify(`${new Scratch().at(import.meta.url).fixture('ac5-sb')}/sb.mjs`) + "; fs.writeFileSync(f, 'import fs from ' + JSON.stringify('node:fs') + '; fs.readFileSync(' + JSON.stringify(root + '/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/ClassModel.ts') + ');'); await import('file://' + f); }",
    };
    const labels = Object.keys(seeds);
    const r = new PlacementRun().init().run({ seeds: [...Object.values(seeds), 'void (6 * 7)'] });
    expect(r.seeded).toHaveLength(labels.length + 1);
    labels.forEach((label, i) => {
      expect(r.seeded[i]?.sourceReads.length, label).toBeGreaterThan(0);
      expect(r.seeded[i]?.error, label).toMatch(/^source read during placement: fs\./);
    });
    expect(r.seeded[labels.length], 'control seed stays clean').toEqual({ sourceReads: [], sourceLoads: [], error: '' });
  }, ONE_CHILD_MS);

  it('is failable (S-a, spec-12 AC5): a non-sanctioned MODULE LOAD of a source file is SEEN by the load hook — whatever the file, even a sanctioned one outside its call site', () => {
    const W = "root + '/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA";
    const seeds: Record<string, string> = {
      // the spec's PRIMARY case (spec 12 AC5: "a non-sanctioned import() of a source file -> SEEN"): View.ts is OUTSIDE the derived
      // closure (not a component class, imported by none) — the other seeds are all closure files and prove only the call-site scope
      'import() of a NON-SANCTIONED source file (outside the derived closure)': `await import('file://' + ${W}/latest/src/ts/EAM/layer3/View.ts')`,
      'import() of a SANCTIONED component file (FileServer, in the closure) outside its call site, not yet loaded': `await import('file://' + ${W}/DefaultFolder/latest/src/ts/EAM/layer2/FileServer.ts')`,
      'import() of a SANCTIONED component file, outside M1Layout.load (cache-busted: it is already loaded via Web4MDA)': `await import('file://' + ${W}/NpmPackage/latest/src/ts/EAM/layer2/NpmPackage.ts?seed=' + Date.now())`,
      'import() of an already-loaded source file, cache-busted': `await import('file://' + ${W}/latest/src/ts/EAM/layer3/ClassModel.ts?seed=' + Date.now())`,
    };
    const labels = Object.keys(seeds);
    const r = new PlacementRun().init().run({ seeds: [...Object.values(seeds), 'void (6 * 7)'] });
    labels.forEach((label, i) => {
      expect(r.seeded[i]?.sourceLoads.length, label).toBeGreaterThan(0);
      expect(r.seeded[i]?.sourceLoads.every((l) => l.startsWith('seed EAMD.ucp/Components/')), label).toBe(true);
      expect(r.seeded[i]?.error, `${label}: loading is not an fs read — only the hook sees it`).toBe('');
    });
    expect(r.seeded[labels.length], 'control seed stays clean').toEqual({ sourceReads: [], sourceLoads: [], error: '' });
    expect(r.sourceLoads, 'the window itself stays clean after the seeds').toEqual([]);
  }, ONE_CHILD_MS);

  it('is failable (spec-12 AC5, 5b chunk C): a model file loaded OUTSIDE M1Catalog.load, and a cache-busted SECOND instance INSIDE a sanctioned window, are REPORTED — each by its NAMED guard', () => {
    const W = "root + '/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA";
    const model = `${W}/latest/model/Web4MDAModelDefinition.ts'`; // a model file M1Catalog.load imports
    const closure = `${W}/latest/src/ts/EAM/layer3/ClassModel.ts'`; // a file of M1Layout.load's closure (the residual's own example)
    const r = new PlacementRun().init().run({
      // pre-load seed: the model file loaded FRESH, query-free, in phase 'seed' — before M1Catalog.load can load it
      preSeeds: [`await import('file://' + ${model})`, 'void (6 * 7)'],
      seeds: [
        // residual (b): a ?r1= second instance loaded INSIDE the sanctioned window — the file IS in the set, so only the query guard can catch it
        `at('M1Catalog.load'); await import('file://' + ${model.slice(0, -1)}?r1=' + Date.now());`,
        `at('M1Layout.load'); await import('file://' + ${closure.slice(0, -1)}?r1=' + Date.now());`,
        'void (6 * 7)',
      ],
    });
    expect(r.preSeeded[0]?.sourceLoads, 'model file outside its call site').toEqual(['seed EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/model/Web4MDAModelDefinition.ts — outside its call site']);
    expect(r.preSeeded[1], 'control pre-seed stays clean').toEqual({ sourceLoads: [], error: '' });
    expect(r.catalogSanctioned, 'the pre-loaded model file is no longer loaded by M1Catalog.load (cached) — the seed really took its load').toBe(r.modelFiles - 1);
    expect(r.seeded[0]?.sourceLoads, 'cache-busted model file inside M1Catalog.load').toEqual([expect.stringMatching(/^M1Catalog\.load EAMD\.ucp\/Components\/com\/ceruleanCircle\/Web4MDA\/latest\/model\/Web4MDAModelDefinition\.ts — cache-busted instance \?r1=\d+$/)]);
    expect(r.seeded[1]?.sourceLoads, 'cache-busted closure file inside M1Layout.load').toEqual([expect.stringMatching(/^M1Layout\.load EAMD\.ucp\/Components\/com\/ceruleanCircle\/Web4MDA\/latest\/src\/ts\/EAM\/layer3\/ClassModel\.ts — cache-busted instance \?r1=\d+$/)]);
    expect(r.seeded[2], 'control seed stays clean').toEqual({ sourceReads: [], sourceLoads: [], error: '' });
    expect(r.sourceLoads, 'the windows themselves stay clean after the seeds').toEqual([]);
  }, ONE_CHILD_MS);

  it('S-a boundary, measured and stated: re-import()ing a module ALREADY in the module cache loads nothing and reads nothing — neither the hook nor the fs traps fire (no source is read)', () => {
    const r = new PlacementRun().init().run({ seeds: ["await import('file://' + root + '/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/NpmPackage/latest/src/ts/EAM/layer2/NpmPackage.ts')"] });
    expect(r.seeded[0]).toEqual({ sourceReads: [], sourceLoads: [], error: '' });
  }, ONE_CHILD_MS);

  it('G2a: placement is INVARIANT under relocation — another cwd + an absolute gen root yield the identical MOF placement', () => {
    const away = new Scratch().at(import.meta.url).fixture('ac5-away');
    try {
      const home = new PlacementRun().init().run();
      const moved = new PlacementRun().init().run({ cwd: away, genRoot: `${away}/gen` });
      expect(moved.error).toBe('');
      expect(moved.sourceReads).toEqual([]);
      const key = (xs: Array<{ name: string; rel: string; dotted: string }>) => xs.map((x) => `${x.name} ${x.rel} ${x.dotted}`).sort();
      expect(key(moved.placed)).toEqual(key(home.placed));
      expect(statSync(away).isDirectory()).toBe(true);
    } finally {
      rmSync(away, { recursive: true, force: true });
    }
  }, 13000);

  it('G2b (+ failable): placement FOLLOWS THE MODEL FIELD — change one namespace, file untouched on disk -> the component moves with the model', () => {
    const r = new PlacementRun().init().run({ renamespace: ['M1Graph', `${ROOT}.MOF.M2`] });
    expect(r.error).toBe('');
    expect(r.sourceReads).toEqual([]);
    const g = r.placed.find((p) => p.name === 'M1Graph');
    expect(g?.rel, 'placed where the MODEL says, not where src/MOF/M1/M1Graph.ts sits').toBe('MOF/M2/M1Graph');
    expect(g?.dotted).toBe(`${DOT}.MOF.M2.M1Graph.latest`);
    expect(existsSync(new Source().init().of('M1Graph')), 'the source file never moved').toBe(true);
  }, ONE_CHILD_MS);
});
