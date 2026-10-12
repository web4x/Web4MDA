// test-subject: M1Catalog — the class this file tests (H5m: placement is derived from the unit; the name does not say it)
// vitest-solo: spawns git/tsx child processes — a CPU contention source AND victim (oopTester I5c gate)
import { Child } from '../../../../../latest/test/Child.js';
import { rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Scratch as ScratchRoot } from '../../../../../latest/test/Scratch.js'; // aliased: this file declares its own local Scratch
import { M1Catalog } from '../src/ts/EAM/layer2/M1Catalog.js';

/**
 * oopTester I5b gate (oopPO order): the I5b fix keeps a PERSISTED MIRROR in memory (`M1Catalog.persisted`) that load() never
 * drops — an ESM-cache workaround. It is correct ONLY while mirror == disk. If a model source changes ON DISK outside persist()
 * (a `git checkout` of the Definition), the next load() must answer the DISK, not the mirror; serving the mirror is a second
 * store again. Runs in a SCRATCH clone of the committed tree, in a CHILD process (a gate never writes the served tree).
 */
/** eamd-ucp rule 2 + D1, derived INDEPENDENTLY of M1Catalog.packageModel() (oopPO: an oracle never asks the code under test):
 *  the package is the ONE class whose qualified name (`namespace.name`) roots EVERY other class's namespace. RULE + DATA only. */
class PackageRoot {
  private name = '';
  constructor() {}
  init(classes: Array<{ name: string; namespace: string }>): this {
    const roots = classes.filter((p) => {
      const q = `${p.namespace}.${p.name}`;
      return classes.every((c) => c === p || c.namespace === q || c.namespace.startsWith(`${q}.`));
    });
    if (roots.length !== 1) throw new Error(`PackageRoot: exactly ONE class's qualified name must root every namespace (rule 2, D1) — found ${roots.length}`);
    const pkg = roots[0];
    this.name = pkg === undefined ? '' : `${pkg.namespace}.${pkg.name}`;
    return this;
  }
  get qualified(): string {
    return this.name;
  }
}
/** The package root, from the catalog's model DATA (memoized; computed on first use, after the store is loaded). */
let rootMemo = '';
const root = (): string => (rootMemo !== '' ? rootMemo : (rootMemo = new PackageRoot().init(new M1Catalog().init().classes()).qualified));

class Scratch {
  private root = '';
  constructor() {}
  init(): this {
    this.root = new ScratchRoot().at(import.meta.url).fixture('web4mda-mirror');
    Child.execFileSync('git', ['clone', '-q', '--no-hardlinks', process.cwd(), this.root]);
    symlinkSync(`${process.cwd()}/node_modules`, `${this.root}/node_modules`);
    writeFileSync(`${this.root}/.git/info/exclude`, 'node_modules\nmirror-driver.tmp.ts\nreread-driver.tmp.ts\n');
    return this;
  }
  /** persist an edit, restore the Definition ON DISK outside persist(), load() again: what does the catalog serve? */
  probe(subject: string, foreign: string): { stored: string; persisted: string; disk: string; served: string } {
    const driver = `${this.root}/mirror-driver.tmp.ts`;
    writeFileSync(
      driver,
      [
        "import { Child } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/Child.js';",
        "import { readFileSync } from 'node:fs';",
        "const W = './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';",
        'const { M1Catalog } = await import(`${W}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js`);',
        'const { M1Layout } = await import(`${W}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js`);',
        'await M1Catalog.load();',
        'const catalog = new M1Catalog().init();',
        'await M1Layout.load(catalog); // persist() lays the home out (as the move driver does)',
        `const stored = catalog.classNamed('${subject}').namespace;`,
        `const path = catalog.foundAt('${subject}');`,
        `const model = catalog.storedModel('${subject}');`,
        `model.namespace = '${foreign}';`,
        'await catalog.persist(model); // mirror AND disk now say foreign',
        "const persisted = /^      namespace: '([^']*)',$/m.exec(readFileSync(path, 'utf8'))?.[1] ?? '?';",
        "Child.execFileSync('git', ['checkout', '--', path]); // the disk changes OUTSIDE persist()",
        "const disk = /^      namespace: '([^']*)',$/m.exec(readFileSync(path, 'utf8'))?.[1] ?? '?';",
        'await M1Catalog.load();',
        `const served = new M1Catalog().init().classNamed('${subject}').namespace;`,
        'console.log(JSON.stringify({ stored, persisted, disk, served }));',
      ].join('\n'),
    );
    try {
      return JSON.parse(Child.execFileSync(process.execPath, ['--import', 'tsx', driver], { cwd: this.root, encoding: 'utf8' }).trim().split('\n').pop() ?? '{}');
    } finally {
      rmSync(driver, { force: true });
    }
  }
  /**
   * S2b canary (oopPO ruling on 3b374004): how many models does load() read back by EXECUTING a code module afresh?
   * A resolve hook counts every `?reread=` import — the known leak, one never-evicted module per persist->load cycle.
   */
  rereadImports(subject: string, cycles: number): { cycles: number; rereads: number } {
    const driver = `${this.root}/reread-driver.tmp.ts`;
    writeFileSync(
      driver,
      [
        "import { registerHooks } from 'node:module';",
        'let rereads = 0;',
        "registerHooks({ resolve(specifier, context, nextResolve) { if (specifier.includes('?reread=')) rereads += 1; return nextResolve(specifier, context); } });",
        "const W = './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';",
        'const { M1Catalog } = await import(`${W}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js`);',
        'const { M1Layout } = await import(`${W}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js`);',
        'await M1Catalog.load();',
        `for (let i = 0; i < ${cycles}; i++) {`,
        '  const catalog = new M1Catalog().init();',
        '  await M1Layout.load(catalog);',
        `  await catalog.persist(catalog.storedModel('${subject}')); // unchanged model: the next load() re-reads its source`,
        '  await M1Catalog.load();',
        '}',
        `console.log(JSON.stringify({ cycles: ${cycles}, rereads }));`,
      ].join('\n'),
    );
    try {
      return JSON.parse(Child.execFileSync(process.execPath, ['--import', 'tsx', driver], { cwd: this.root, encoding: 'utf8' }).trim().split('\n').pop() ?? '{}');
    } finally {
      rmSync(driver, { force: true });
    }
  }
  drop(): void {
    rmSync(this.root, { recursive: true, force: true });
  }
}

describe('ONE STORE (I5b): the persisted mirror never outlives the disk — load() answers the DISK', () => {
  const scratch = new Scratch();
  beforeAll(async () => {
    await M1Catalog.load(); // the model DATA the derived root reads (never packageModel)
    scratch.init();
  });
  afterAll(() => scratch.drop());

  it('a Definition changed ON DISK outside persist() is what the next load() serves — never the stale mirror', () => {
    const foreign = `${root()}.Ior`; // a FOREIGN namespace that is still rooted at the package (P2b: from RULE + DATA)
    const { stored, persisted, disk, served } = scratch.probe('NameUuid', foreign);
    expect(persisted, 'non-vacuous: persist() wrote the foreign namespace to disk').toBe(foreign);
    expect(disk, 'non-vacuous: the checkout restored the disk to the stored value').toBe(stored);
    expect(served, 'load() must answer the DISK, not the persisted mirror').toBe(disk);
  });

  it('P2b proof (oopPO): the OLD bare-root foreign namespace is RED by name — it roots no package (rule 2, D1)', () => {
    expect(root()).toBe(new M1Catalog().init().packageQualifiedName()); // two INDEPENDENT derivations agree — not x==x
    const seeded = new M1Catalog().init().classes().map((c) => ({ name: c.name, namespace: c.name === 'NameUuid' ? 'Web4MDA.Ior' : c.namespace })); // a COPY: the store stays untouched
    expect(() => new PackageRoot().init(seeded)).toThrow("PackageRoot: exactly ONE class's qualified name must root every namespace (rule 2, D1) — found 0");
  });

  it('S2b INVERTED CANARY (oopPO ruling on 3b374004): load() re-reads a persisted model by EXECUTING its code module afresh — one never-evicted module per persist->load cycle (KNOWN, DISCLOSED residual)', () => {
    const { cycles, rereads } = scratch.rereadImports('NameUuid', 3);
    expect(cycles, 'non-vacuous: the probe ran persist->load cycles').toBe(3);
    expect(
      rereads,
      `S2b leak changed: ${rereads} re-read module imports for ${cycles} persist->load cycles. If 0, models are read back as DATA now = the leak is FIXED: retire the S2b disclosure to Tron, then remove or invert this canary (oopPO).`,
    ).toBe(cycles);
  });
});
