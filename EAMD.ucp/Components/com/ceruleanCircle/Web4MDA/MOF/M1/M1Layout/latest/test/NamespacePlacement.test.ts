// test-subject: M1Layout — the class this file tests (H5m: placement is derived from the unit; the name does not say it)
// vitest-solo: spawns tsx child processes (the bounded namespace-CYCLE probe) — a CPU contention source AND victim (oopTester S3)
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { M1Catalog } from '../../../M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2ThingClass } from '../../../../M2/M2ThingClass/latest/src/ts/EAM/layer2/M2ThingClass.js';
import { M1Layout } from '../src/ts/EAM/layer2/M1Layout.js';
import { ThinglishGrammar } from '../../../../../ThinglishGrammar/latest/src/ts/EAM/layer2/ThinglishGrammar.js';
import { Child } from '../../../../../latest/test/Child.js';
import { Scratch } from '../../../../../latest/test/Scratch.js';
import { StoreOutputRoots } from '../../../../../latest/test/StoreOutputRoots.js';

/**
 * CycleChild — runs `M1Layout.pathsOnly` on a re-placed catalog in a CHILD process bounded by BOUND (oopTester S3, oopPO ruling).
 * A missing cycle guard makes the layout loop forever and synchronously; in-process that hangs the suite and hides every other red.
 * In a child the hang is killed at BOUND and reported as a NAMED red.
 */
class CycleChild {
  private readonly bound = 20000;
  private dir = '';
  constructor() {}
  init(): this {
    this.dir = new Scratch().at(import.meta.url).fixture('w4mda-cycle');
    return this;
  }
  place(namespaces: Record<string, string>): { hung: boolean; threw: boolean; message: string } {
    const catalog = new URL('../../../M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts', import.meta.url).pathname;
    const layout = new URL('../src/ts/EAM/layer2/M1Layout.ts', import.meta.url).pathname;
    const driver = join(this.dir, 'cycle-driver.mts'); // .mts: an ES module wherever it sits (top-level await)
    writeFileSync(
      driver,
      [
        `import { M1Catalog } from '${catalog}';`,
        `import { M1Layout } from '${layout}';`,
        'const ns = JSON.parse(process.argv[2] ?? "{}");',
        'await M1Catalog.load(); // spec 12 rule 5: once per process, before classes()',
        'const placed = new (class extends M1Catalog { override classes() { const fresh = super.classes(); for (const k of fresh) k.namespace = ns[k.name] ?? k.namespace; return fresh; } })().init();',
        'try { M1Layout.pathsOnly(placed); console.log(JSON.stringify({ threw: false, message: "" })); }',
        'catch (e) { console.log(JSON.stringify({ threw: true, message: String(e) })); }',
      ].join('\n'),
    );
    try {
      const r = Child.spawnSync(process.execPath, ['--import', 'tsx', driver, JSON.stringify(namespaces)], { cwd: process.cwd(), encoding: 'utf8', timeout: this.bound }); // the tsx LOADER, never the CLI: the CLI opens an IPC socket whose path libuv truncates past 108 bytes (H5x)
      if (r.error !== undefined || r.signal !== null) {
        return { hung: true, threw: false, message: `layout HUNG on the placement (child ${r.signal ?? r.error?.message} after ${this.bound}ms) — the namespace-CYCLE guard is missing` };
      }
      const last = r.stdout.trim().split('\n').pop() ?? '{}';
      return { hung: false, ...(JSON.parse(last) as { threw: boolean; message: string }) };
    } finally {
      rmSync(this.dir, { recursive: true, force: true });
    }
  }
}

/** A catalog whose classes carry IN-MEMORY namespaces (the I3 seed, I4c form) — the real model sources are never edited. */
class Seeded extends M1Catalog {
  private packaged: Record<string, string> = {};
  constructor() {
    super();
  }
  pack(packaged: Record<string, string>): this {
    this.packaged = packaged;
    return this;
  }
  override classes(): ClassModel[] {
    const fresh = super.classes();
    for (const c of fresh) c.namespace = this.namespaceIn(c.name, fresh);
    return fresh;
  }
  /** The ONE location fact (Tron, DRY: I4c): packaged in X -> `<X's namespace>.X`, nesting resolved first. */
  private namespaceIn(name: string, all: ClassModel[]): string {
    const container = this.packaged[name];
    if (container === undefined) return all.find((c) => c.name === name)?.namespace ?? '';
    return `${this.namespaceIn(container, all)}.${container}`;
  }
}

/** The HELD files below a package folder (model/, src/ts/, test/) with their content — what a round trip must restore. */
class Held {
  private files = new Map<string, string>();
  /** Store-output folders SKIPPED by the walk, relative to the walk root — compared to the DERIVED set, exactly (oopPO F2). */
  private skippedPaths: string[] = [];
  private tail = '';
  constructor() {}
  init(dir: string): this {
    this.tail = new StoreOutputRoots().init(new M1Catalog().init()).tail;
    this.walk(dir, dir);
    return this;
  }
  get snapshot(): Map<string, string> {
    return this.files;
  }
  get skipped(): number {
    return this.skippedPaths.length;
  }
  /** The skipped store-output folders, relative to the walk root, sorted. */
  get skippedRelative(): string[] {
    return [...this.skippedPaths].sort();
  }
  /** EXACT (oopPO F2): ONLY `<version>/<model>/<store-output>` (M1Layout.storeOutputFolder, the one owner) — any OTHER folder in a model folder is a held source, CHECKED. */
  private isStoreOutput(p: string): boolean {
    return p.split('/').slice(-3).join('/') === this.tail;
  }
  private walk(root: string, dir: string): void {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory() && this.isStoreOutput(p)) {
        this.skippedPaths.push(p.slice(root.length + 1)); // store OUTPUT (layout B links), never a held source — realise drops it, the store regenerates it (oopPO R1/R3)
        continue;
      }
      if (e.isDirectory() && !new M1Catalog().isScratch(p)) this.walk(root, p);
      else if (/\/(model|test)\/|\/src\/ts\//.test(p.slice(root.length))) this.files.set(p.slice(root.length), readFileSync(p, 'utf8')); // judged RELATIVE to the package: the copy itself may live in latest/test/gen (scratch law)
    }
  }
}

// post-I5 the three IOR units already live IN Ior (Ior is a Package), so the seed packs them one level deeper — into RepositoryId,
// a sub-component of Ior that holds none yet: the same units, the same dependants, the container is what the seed turns into a Package.
const IOR_SET = { UnknownTaggedComponent: 'RepositoryId', TaggedProfile: 'RepositoryId', TaggedProfileModel: 'RepositoryId' };

describe('I3 (plan d729ecd) + I4c: the RELATIVE namespace is the ONE location fact — a component containing components IS a Package; generate realises placement', () => {
  it('placement is DERIVED from the namespace: a sub-component hangs beside the container\'s own version, non-components land in its latest; isPackage is derived (failable: no fact -> not a Package)', () => {
    const seeded = new Seeded().init().pack(IOR_SET);
    const layout = M1Layout.pathsOnly(seeded);
    expect(layout.classFolder('UnknownTaggedComponent', 'ts').path).toMatch(/\/Web4MDA\/Ior\/RepositoryId\/UnknownTaggedComponent\/latest\/src\/ts\/EAM\/layer2$/);
    expect(layout.classFolder('TaggedProfile', 'ts').path).toMatch(/\/Web4MDA\/Ior\/RepositoryId\/latest\/src\/ts\/EAM\/layer2$/);
    expect(layout.classFolder('TaggedProfileModel', 'ts').path).toMatch(/\/Web4MDA\/Ior\/RepositoryId\/latest\/src\/ts\/EAM\/layer3$/);
    expect(layout.classFolder('RepositoryId', 'ts').path).toMatch(/\/Web4MDA\/Ior\/RepositoryId\/latest\/src\/ts\/EAM\/layer2$/); // the container's own version is unchanged
    expect(layout.isPackage('RepositoryId')).toBe(true);
    const plain = M1Layout.pathsOnly(new M1Catalog().init());
    expect(plain.isPackage('RepositoryId')).toBe(false); // the seed is what makes it a Package
    expect(plain.classFolder('UnknownTaggedComponent', 'ts').path).toMatch(/\/Web4MDA\/Ior\/UnknownTaggedComponent\/latest\//);
  });

  it('the namespace IS the location (ONE fact): relative, rooted at the package, nested containers resolve; empty, unrooted or inconsistent is a named error', () => {
    const qualified = new M1Catalog().init().packageQualifiedName(); // the root asked of the catalog (P2a, AC9) — never typed in the oracle
    const seeded = new Seeded().init().pack({ ...IOR_SET, Link: 'UnknownTaggedComponent' });
    expect(seeded.classNamed('UnknownTaggedComponent').namespace).toBe(`${qualified}.Ior.RepositoryId`);
    expect(seeded.classNamed('Link').namespace).toBe(`${qualified}.Ior.RepositoryId.UnknownTaggedComponent`); // nested: the container's own namespace first
    expect(M1Layout.pathsOnly(seeded).classFolder('Link', 'ts').path).toMatch(/\/Web4MDA\/Ior\/RepositoryId\/UnknownTaggedComponent\/Link\/latest\//);
    const broken = (ns: string): M1Catalog => {
      const c = new (class extends M1Catalog {
        override classes(): ClassModel[] {
          const fresh = super.classes();
          for (const k of fresh) if (k.name === 'UnknownTaggedComponent') k.namespace = ns;
          return fresh;
        }
      })();
      return c.init();
    };
    // P2b (D1): the root is DERIVED from the namespaces, so an UNROOTED one (empty, the old bare form, the old 'Web4MDA.' root) can only
    // be refused by packageModel — BY NAME: the would-be package and the unit it does not root, never anonymously
    const unrooted = (ns: string): RegExp => new RegExp(`found 0: \\w+ \\([^)]*\\) does not root UnknownTaggedComponent \\('${ns.replace(/\./g, '\\.')}'\\)`);
    expect(() => M1Layout.pathsOnly(broken(''))).toThrow(unrooted('')); // never empty
    expect(() => M1Layout.pathsOnly(broken('Web4MDA.Ior'))).toThrow(unrooted('Web4MDA.Ior')); // the PRE-P2b root (the package's bare name) — the likeliest P2b regression
    expect(() => M1Layout.pathsOnly(broken('Ior'))).toThrow(unrooted('Ior')); // oopTester I4c gate: the OLD relative form (no root) is the likeliest regression — a named error
    const q = qualified.replace(/\./g, '\\.');
    expect(() => M1Layout.pathsOnly(broken(`${qualified}.MOF.Ior`))).toThrow(new RegExp(`component Ior is in '${q}', not '${q}\\.MOF'`)); // a component segment must BE that component's place
    expect(() => M1Layout.pathsOnly(broken(qualified))).not.toThrow(); // GREEN: the plain root — the package's QUALIFIED name (P2b)
  });

  it('a namespace CYCLE is refused BY NAME — both units named, before any owner is derived or anything written (oopPO I5c 6); one-way nesting is GREEN', () => {
    // BOUNDED (oopPO ruling, oopTester S3): the placement runs ONLY in a child. Without the guard the layout loop is SYNCHRONOUS —
    // in-process it hangs the whole suite (measured: killed at 120s, no red). In a child a missing guard ends as a NAMED red.
    const root = new M1Catalog().init().packageQualifiedName(); // P2b: the seeds sit UNDER the derived root — never the old 'Web4MDA.' (D1 would refuse them first, masking the cycle guard)
    const cycle = new CycleChild().init().place({ RepositoryId: `${root}.Ior.ObjectKey`, ObjectKey: `${root}.Ior.RepositoryId` }); // the seed: each packaged in the other
    expect(cycle.hung, cycle.message).toBe(false);
    expect(cycle.message).toMatch(/a namespace CYCLE/);
    expect(cycle.message).toMatch(/\bRepositoryId\b/);
    expect(cycle.message).toMatch(/\bObjectKey\b/);
    expect(cycle.message, 'refused by NAME, never by a crash').not.toMatch(/RangeError|Invalid array length|Maximum call stack/);
    const oneWay = new CycleChild().init().place({ RepositoryId: `${root}.Ior.ObjectKey` }); // GREEN: one-way nesting is no cycle
    expect(oneWay.hung, oneWay.message).toBe(false);
    expect(oneWay.threw, oneWay.message).toBe(false);
  }, 50000); // budget = 2 children x BOUND 20000ms + tsx start-up margin (oopTester S3)

  it('Thinglish renders NO location clause: the header names the class; the qualified namespace is the system folders + the RELATIVE namespace', () => {
    const seeded = new Seeded().init().pack(IOR_SET);
    const thing = new M2ThingClass().init();
    thing.within(M1Layout.pathsOnly(seeded));
    const m1 = thing.createExisting(seeded).find((m) => m.name === 'UnknownTaggedComponent');
    if (m1 === undefined) throw new Error('fixture');
    expect(m1.toSource()).toMatch(/^namespace com\.ceruleanCircle\.Web4MDA\.Ior\.RepositoryId$/m);
    expect(m1.toSource()).not.toMatch(/packagedIn/);
  });

  describe('generate REALISES placement (on a copy of the repository tree)', () => {
    const base = new Scratch().at(import.meta.url).fixture('web4mda-i3');
    afterAll(() => rmSync(base, { recursive: true, force: true }));
    for (const top of ['EAMD.ucp', 'scripts', 'vitest.config.ts']) new Scratch().copy(top, join(base, top)); // H2: a copy never carries the scratch folder (it would copy into itself) // held tests import repo-root files too
    const pkg = join(base, 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA');
    const held = new Held().init(pkg);
    const before = held.snapshot;
    console.log(`Held tree: CHECKED ${before.size} held files / SKIPPED ${held.skipped} store-output folders / TOTAL ${before.size + held.skipped}`);
    expect(held.skipped, 'the copied tree holds layout-B links: the skip is exercised, never vacuous').toBeGreaterThan(0);
    expect(held.skippedRelative, 'F2: the SKIPPED folders are EXACTLY the derived store-output folders (one per component owning a part) — a stray one is RED by name').toEqual(new StoreOutputRoots().init(new M1Catalog().init()).relative);

    it('F2 is failable: a STRAY store-output folder (a component that owns no part) is RED BY NAME; a rogue folder in a model folder is CHECKED, never skipped', () => {
      const stray = join(pkg, 'StrayF2', new StoreOutputRoots().init(new M1Catalog().init()).tail);
      const rogue = join(pkg, 'Ior/latest/model/RogueF2');
      mkdirSync(stray, { recursive: true });
      mkdirSync(rogue, { recursive: true });
      writeFileSync(join(rogue, 'Rogue.ts'), 'export const rogue = 1;\n');
      try {
        const seeded = new Held().init(pkg);
        const derived = new StoreOutputRoots().init(new M1Catalog().init()).relative;
        expect(seeded.skippedRelative.filter((p) => !derived.includes(p)), 'the stray folder, by name').toEqual([stray.slice(pkg.length + 1)]);
        expect([...seeded.snapshot.keys()].filter((k) => k.includes('RogueF2')), 'the rogue model folder is walked: its file is a CHECKED held file').toEqual(['/Ior/latest/model/RogueF2/Rogue.ts']);
      } finally {
        rmSync(join(pkg, 'StrayF2'), { recursive: true, force: true });
        rmSync(rogue, { recursive: true, force: true });
      }
    });

    it('moves the held sources, removes the emptied folder, re-points moved + dependant import lines (bodies untouched); a second run is a no-move; the round trip restores every held file', async () => {
      const seeded = new Seeded().init().pack(IOR_SET);
      const moved = await seeded.realise(M1Layout.pathsOnly(seeded, base));
      expect(moved.some((p) => p.endsWith('/Ior/RepositoryId/UnknownTaggedComponent/latest/src/ts/EAM/layer2/UnknownTaggedComponent.ts'))).toBe(true);
      expect(moved.some((p) => p.endsWith('/Ior/RepositoryId/UnknownTaggedComponent/latest/test/UnknownTaggedComponent.test.ts'))).toBe(true);
      expect(moved.some((p) => p.endsWith('/Ior/RepositoryId/latest/model/TaggedProfileDefinition.ts'))).toBe(true);
      expect(existsSync(join(pkg, 'Ior/UnknownTaggedComponent'))).toBe(false); // the emptied folder is gone
      expect(existsSync(join(pkg, 'Ior/latest/src/ts/EAM/layer2/TaggedProfile.ts'))).toBe(false); // its old home (post-I5: Ior's latest)
      const dependant = readFileSync(join(pkg, 'Ior/latest/test/Ior.test.ts'), 'utf8'); // a dependant TEST (outside the model), not moved
      expect(dependant).toContain("from '../../RepositoryId/latest/src/ts/EAM/layer2/TaggedProfile.js';"); // re-pointed into the seeded container
      const strip = (t: string): string => t.split('\n').filter((l) => !/^(import|export)\b.* from '\./.test(l)).join('\n');
      expect(strip(dependant)).toBe(strip(before.get('/Ior/latest/test/Ior.test.ts') ?? '')); // only the specifier strings changed
      expect(await seeded.realise(M1Layout.pathsOnly(seeded, base))).toEqual([]); // no-move run: nothing
      const plain = new M1Catalog().init();
      const back = await plain.realise(M1Layout.pathsOnly(plain, base));
      expect(back.length).toBe(moved.length);
      expect(new Held().init(pkg).snapshot).toEqual(before); // byte-identical held tree
    }, 120000);

    it('ATOMIC + failable: a REWRITTEN file whose import would resolve nowhere THROWS before anything is written — the tree stays byte-identical', async () => {
      const test = join(pkg, 'Ior/UnknownTaggedComponent/latest/test/UnknownTaggedComponent.test.ts');
      writeFileSync(test, `import { Nowhere } from './Nowhere.js';\n${readFileSync(test, 'utf8')}`); // the seed, in a file the move rewrites
      const seededTree = new Held().init(pkg).snapshot;
      const seeded = new Seeded().init().pack(IOR_SET);
      await expect(seeded.realise(M1Layout.pathsOnly(seeded, base))).rejects.toThrow(/UnknownTaggedComponent\.test\.ts imports '[^']*Nowhere\.js', which resolves nowhere/);
      expect(new Held().init(pkg).snapshot).toEqual(seededTree); // nothing moved, nothing rewritten
      expect(existsSync(join(pkg, 'Ior/RepositoryId/UnknownTaggedComponent'))).toBe(false);
    }, 120000);

    it('ATOMIC: a model the layout rejects (an unrooted namespace) THROWS before any relocation; a valid seed renders', () => {
      const invalid = new Seeded().init().pack({ ...IOR_SET, UnknownTaggedComponent: 'Nowhere' });
      expect(() => invalid.preflight(M1Layout.pathsOnly(invalid, base))).toThrow(/rooted at the package qualified name|is not a catalogued|Nowhere/);
      const valid = new Seeded().init().pack(IOR_SET);
      expect(() => valid.preflight(M1Layout.pathsOnly(valid, base))).not.toThrow(); // GREEN direction: a valid seed renders
    }, 120000);
  });
});

describe('I4c gate (oopTester, plan d729ecd + spec 94d2ad8): packagedIn is GONE from the MODEL; NameUuid lives at its NAMESPACE (amended I4d, rule 2)', () => {
  /** The quoted values of a modelled string-union type: "'a' | 'b' | ''" -> ['a', 'b', '']. */
  const unionOf = (type: string): string[] => [...type.matchAll(/'([^']*)'/g)].map((m) => m[1] ?? '');
  /** A catalog whose class `user` additionally IMPORTS NameUuid (copied from M2OoshClass's own import) — a SECOND user, seeded in the MODEL. */
  const withSecondUser = (user: string): M1Catalog =>
    new (class extends M1Catalog {
      override classes(): ClassModel[] {
        const fresh = super.classes();
        const own = fresh.find((k) => k.name === 'M2OoshClass')?.imports.find((i) => i.declaredBy === 'NameUuid');
        const target = fresh.find((k) => k.name === user);
        if (own === undefined || target === undefined) throw new Error('fixture: no NameUuid import on M2OoshClass, or no ' + user);
        target.imports = [...target.imports, own];
        return fresh;
      }
    })().init();

  it('packagedIn is not a relationship kind, not a grammar keyword, and no class carries it — read from the MODEL, never a source grep', () => {
    const catalog = new M1Catalog().init();
    const kind = catalog.classNamed('RelationshipModel').attributes.find((a) => a.name === 'kind');
    const kinds = unionOf(kind?.type ?? '');
    expect(kinds, 'non-vacuous: the modelled kinds are read').toEqual(expect.arrayContaining(['contains', 'containedBy', 'dependency']));
    expect(kinds).not.toContain('packagedIn');
    // the grammar MODEL: ThinglishGrammarModel's `ebnf` attribute as the catalog LOADED it from its Definition (the runtime reads a GENERATED copy —
    // reading only that would miss a Definition edit; it is kept below as a second witness)
    const ebnf = catalog.classNamed('ThinglishGrammarModel').attributes.find((a) => a.name === 'ebnf')?.initializer ?? '';
    const modelTokens = [...ebnf.matchAll(/"([A-Za-z]+)"/g)].map((m) => m[1] ?? '');
    expect(modelTokens, 'non-vacuous: the grammar MODEL is read').toEqual(expect.arrayContaining(['namespace', 'dependency', 'containedBy']));
    expect(modelTokens).not.toContain('packagedIn');
    const keywords = new ThinglishGrammar().init().keywords;
    expect(keywords.length, 'non-vacuous: the generated grammar is read').toBeGreaterThan(5);
    expect(keywords).not.toContain('packagedIn');
    const relationships = [...catalog.classes(), catalog.placedModel()].flatMap((c) => c.relationships.map((r) => `${c.name}.${r.name}:${r.kind}`));
    expect(relationships.length, 'non-vacuous: relationships exist').toBeGreaterThan(10);
    expect(relationships.filter((r) => /packagedIn/.test(r))).toEqual([]);
  });

  /** A catalog whose NameUuid MODEL declares another namespace — seeded in the MODEL, the one location fact (eamd-ucp rule 2). */
  const withNamespace = (namespace: string): M1Catalog =>
    new (class extends M1Catalog {
      override classes(): ClassModel[] {
        const fresh = super.classes();
        const nameUuid = fresh.find((k) => k.name === 'NameUuid');
        if (nameUuid === undefined) throw new Error('fixture: no NameUuid');
        nameUuid.namespace = namespace;
        return fresh;
      }
    })().init();

  // AMENDED I4d (oopPO-approved, Tron rule 2 2026-10-05: "every namespace maps to a folder" — placement DERIVED from the
  // namespace, never from its users). The old I4c expectation (held by its only user M2OoshClass) was oopPO's I4c acceptance error.
  it('NameUuid: its folder is its NAMESPACE (rule 2) — its users never place it; a seeded namespace MOVES it, a seeded second user does NOT', () => {
    const catalog = new M1Catalog().init();
    const nameUuid = catalog.classNamed('NameUuid');
    expect(catalog.dependants('NameUuid'), 'non-vacuous: it has exactly one user').toEqual(['M2OoshClass']);
    const pkg = catalog.packageModel().name; // the package, DERIVED (D1) — its NAME is the owner key; its QUALIFIED name is the namespace (P2b)
    const root = catalog.packageQualifiedName();
    expect(nameUuid.namespace, 'the model declares the Package namespace').toBe(root);
    expect(M1Layout.pathsOnly(catalog).ownerOf(nameUuid), 'owner = namespace, not the only user').toBe(pkg);
    const twoUsers = withSecondUser('Link');
    expect(twoUsers.dependants('NameUuid').sort(), 'seed took').toEqual(['Link', 'M2OoshClass']);
    expect(M1Layout.pathsOnly(twoUsers).ownerOf(twoUsers.classNamed('NameUuid')), 'a second USER must not move it').toBe(pkg);
    const moved = withNamespace(`${root}.Ior`);
    expect(moved.classNamed('NameUuid').namespace, 'seed took').toBe(`${root}.Ior`);
    expect(M1Layout.pathsOnly(moved).ownerOf(moved.classNamed('NameUuid')), 'a seeded NAMESPACE must move it').not.toBe(pkg);
  });
});

describe('I4b F2 gate (oopTester, eamd-ucp rule 6): a SHARED unit lives in the SMALLEST Package enclosing every user; the exempt placed unit owns none', () => {
  /** The component folder of an owner ('' = the Package itself, which encloses everything). */
  const folderOf = (layout: M1Layout, owner: string): string => (owner === 'Web4MDA' ? '' : `${layout.classFolder(owner, 'ts').path.split(`/${owner}/latest/`)[0]}/${owner}/`);

  it('every unit whose owner does NOT enclose all its users carries an EXPLICIT earlier rule-6 fact (role-less containedBy, or an interface with ONE realiser)', () => {
    const catalog = new M1Catalog().init();
    const layout = M1Layout.pathsOnly(catalog);
    const all = [...catalog.classes(), catalog.placedModel()];
    const byName = new Map(all.map((c) => [c.name, c]));
    let shared = 0;
    const unexplained: string[] = [];
    for (const c of all) {
      const owner = layout.ownerOf(c);
      if (owner === c.name) continue;
      const userOwners = [...new Set(catalog.dependants(c.name).map((u) => { const m = byName.get(u); if (m === undefined) throw new Error(`fixture: unknown user ${u}`); return layout.ownerOf(m); }))];
      if (userOwners.length > 1) shared += 1;
      const of = folderOf(layout, owner);
      const outside = userOwners.filter((u) => of !== '' && u !== owner && (u === 'Web4MDA' || !folderOf(layout, u).startsWith(of)));
      if (outside.length === 0) continue;
      const containedBy = c.relationships.some((r) => r.kind === 'containedBy' && r.name === '');
      const realisers = all.filter((k) => k.interfaces.map((i) => i.replace(/<.*>$/, '')).includes(c.name)).map((k) => k.name);
      const oneRealiser = c.isInterface && realisers.length === 1 && realisers[0] === owner;
      if (!containedBy && !oneRealiser) unexplained.push(`${c.name} in ${owner}, used from ${outside.join(',')}`);
    }
    expect(shared, 'non-vacuous: shared units exist').toBeGreaterThan(10);
    expect(unexplained, 'a shared unit sits in ONE user component without an explicit fact').toEqual([]);
  });

  it('the exempt placed unit (M1Catalog) owns NO unit — and a unit used ONLY by M1Catalog stays in the Package (seeded in the MODEL)', () => {
    const catalog = new M1Catalog().init();
    const layout = M1Layout.pathsOnly(catalog);
    expect([...catalog.classes()].filter((c) => c.name !== 'M1Catalog' && layout.ownerOf(c) === 'M1Catalog').map((c) => c.name)).toEqual([]);
    const seeded = new (class extends M1Catalog {
      /** M2OoshClass's NameUuid import — the seed moves THIS fact to the placed unit. */
      private nameUuidImport(): ClassModel['imports'][number] {
        const own = super.classes().find((k) => k.name === 'M2OoshClass')?.imports.find((i) => i.declaredBy === 'NameUuid');
        if (own === undefined) throw new Error('fixture: M2OoshClass imports no NameUuid');
        return own;
      }
      override classes(): ClassModel[] {
        const fresh = super.classes();
        const ooshClass = fresh.find((k) => k.name === 'M2OoshClass');
        if (ooshClass !== undefined) ooshClass.imports = ooshClass.imports.filter((i) => i.declaredBy !== 'NameUuid');
        return fresh;
      }
      override placedModel(): ClassModel {
        const placed = super.placedModel(); // the placed unit is NOT in classes(): its model is answered here, fresh per call
        placed.imports = [...placed.imports, this.nameUuidImport()];
        return placed;
      }
    })().init();
    expect(seeded.dependants('NameUuid'), 'seed took: M1Catalog is the ONLY user').toEqual(['M1Catalog']);
    expect(M1Layout.pathsOnly(seeded).ownerOf(seeded.classNamed('NameUuid'))).toBe('Web4MDA');
  });
});
