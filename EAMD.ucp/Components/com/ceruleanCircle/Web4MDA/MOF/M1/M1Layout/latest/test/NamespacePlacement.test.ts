import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { M1Catalog } from '../../../M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2ThingClass } from '../../../../M2/M2ThingClass/latest/src/ts/EAM/layer2/M2ThingClass.js';
import { M1Layout } from '../src/ts/EAM/layer2/M1Layout.js';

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
  constructor() {}
  init(dir: string): this {
    this.walk(dir, dir);
    return this;
  }
  get snapshot(): Map<string, string> {
    return this.files;
  }
  private walk(root: string, dir: string): void {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) this.walk(root, p);
      else if (/\/(model|test)\/|\/src\/ts\//.test(p)) this.files.set(p.slice(root.length), readFileSync(p, 'utf8'));
    }
  }
}

const IOR_SET = { UnknownTaggedComponent: 'Ior', TaggedProfile: 'Ior', TaggedProfileModel: 'Ior' };

describe('I3 (plan d729ecd) + I4c: the RELATIVE namespace is the ONE location fact — a component containing components IS a Package; generate realises placement', () => {
  it('placement is DERIVED from the namespace: a sub-component hangs beside the container\'s own version, non-components land in its latest; isPackage is derived (failable: no fact -> not a Package)', () => {
    const seeded = new Seeded().init().pack(IOR_SET);
    const layout = M1Layout.pathsOnly(seeded);
    expect(layout.classFolder('UnknownTaggedComponent', 'ts').path).toMatch(/\/Web4MDA\/Ior\/UnknownTaggedComponent\/latest\/src\/ts\/EAM\/layer2$/);
    expect(layout.classFolder('TaggedProfile', 'ts').path).toMatch(/\/Web4MDA\/Ior\/latest\/src\/ts\/EAM\/layer2$/);
    expect(layout.classFolder('TaggedProfileModel', 'ts').path).toMatch(/\/Web4MDA\/Ior\/latest\/src\/ts\/EAM\/layer3$/);
    expect(layout.classFolder('Ior', 'ts').path).toMatch(/\/Web4MDA\/Ior\/latest\/src\/ts\/EAM\/layer2$/); // Ior's own version is unchanged
    expect(layout.isPackage('Ior')).toBe(true);
    const plain = M1Layout.pathsOnly(new M1Catalog().init());
    expect(plain.isPackage('Ior')).toBe(false); // the seed is what makes it a Package
    expect(plain.classFolder('UnknownTaggedComponent', 'ts').path).toMatch(/\/Web4MDA\/UnknownTaggedComponent\/latest\//);
  });

  it('the namespace IS the location (ONE fact): relative, rooted at the package, nested containers resolve; empty, unrooted or inconsistent is a named error', () => {
    const seeded = new Seeded().init().pack({ ...IOR_SET, Link: 'UnknownTaggedComponent' });
    expect(seeded.classNamed('UnknownTaggedComponent').namespace).toBe('Web4MDA.Ior');
    expect(seeded.classNamed('Link').namespace).toBe('Web4MDA.Ior.UnknownTaggedComponent'); // nested: the container's own namespace first
    expect(M1Layout.pathsOnly(seeded).classFolder('Link', 'ts').path).toMatch(/\/Web4MDA\/Ior\/UnknownTaggedComponent\/Link\/latest\//);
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
    expect(() => M1Layout.pathsOnly(broken(''))).toThrow(/RELATIVE to the package, rooted at 'Web4MDA', never empty/);
    expect(() => M1Layout.pathsOnly(broken('com.ceruleanCircle.Web4MDA'))).toThrow(/RELATIVE to the package/); // no system prefix
    expect(() => M1Layout.pathsOnly(broken('Web4MDA.MOF.Ior'))).toThrow(/component Ior is in 'Web4MDA', not 'Web4MDA.MOF'/); // a component segment must BE that component's place
    expect(() => M1Layout.pathsOnly(broken('Web4MDA'))).not.toThrow(); // GREEN: the plain root
  });

  it('Thinglish renders NO location clause: the header names the class; the qualified namespace is the system folders + the RELATIVE namespace', () => {
    const seeded = new Seeded().init().pack(IOR_SET);
    const thing = new M2ThingClass().init();
    thing.within(M1Layout.pathsOnly(seeded));
    const m1 = thing.createExisting(seeded).find((m) => m.name === 'UnknownTaggedComponent');
    if (m1 === undefined) throw new Error('fixture');
    expect(m1.toSource()).toMatch(/^namespace com\.ceruleanCircle\.Web4MDA\.Ior$/m);
    expect(m1.toSource()).not.toMatch(/packagedIn/);
  });

  describe('generate REALISES placement (on a copy of the repository tree)', () => {
    const base = mkdtempSync(join(tmpdir(), 'web4mda-i3-'));
    afterAll(() => rmSync(base, { recursive: true, force: true }));
    for (const top of ['EAMD.ucp', 'scripts', 'vitest.config.ts']) cpSync(top, join(base, top), { recursive: true }); // held tests import repo-root files too
    const pkg = join(base, 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA');
    const before = new Held().init(pkg).snapshot;

    it('moves the held sources, removes the emptied folder, re-points moved + dependant import lines (bodies untouched); a second run is a no-move; the round trip restores every held file', async () => {
      const seeded = new Seeded().init().pack(IOR_SET);
      const moved = await seeded.realise(M1Layout.pathsOnly(seeded, base));
      expect(moved.some((p) => p.endsWith('/Ior/UnknownTaggedComponent/latest/src/ts/EAM/layer2/UnknownTaggedComponent.ts'))).toBe(true);
      expect(moved.some((p) => p.endsWith('/Ior/UnknownTaggedComponent/latest/test/UnknownTaggedComponent.test.ts'))).toBe(true);
      expect(moved.some((p) => p.endsWith('/Ior/latest/model/TaggedProfileDefinition.ts'))).toBe(true);
      expect(existsSync(join(pkg, 'UnknownTaggedComponent'))).toBe(false); // the emptied folder is gone
      expect(existsSync(join(pkg, 'latest/src/ts/EAM/layer2/TaggedProfile.ts'))).toBe(false);
      const dependant = readFileSync(join(pkg, 'Ior/latest/test/Ior.test.ts'), 'utf8'); // a dependant TEST (outside the model), not moved
      expect(dependant).toContain("from '../src/ts/EAM/layer2/TaggedProfile.js';");
      const strip = (t: string): string => t.split('\n').filter((l) => !/^(import|export)\b.* from '\./.test(l)).join('\n');
      expect(strip(dependant)).toBe(strip(before.get('/Ior/latest/test/Ior.test.ts') ?? '')); // only the specifier strings changed
      expect(await seeded.realise(M1Layout.pathsOnly(seeded, base))).toEqual([]); // no-move run: nothing
      const plain = new M1Catalog().init();
      const back = await plain.realise(M1Layout.pathsOnly(plain, base));
      expect(back.length).toBe(moved.length);
      expect(new Held().init(pkg).snapshot).toEqual(before); // byte-identical held tree
    }, 120000);

    it('ATOMIC + failable: a REWRITTEN file whose import would resolve nowhere THROWS before anything is written — the tree stays byte-identical', async () => {
      const test = join(pkg, 'UnknownTaggedComponent/latest/test/UnknownTaggedComponent.test.ts');
      writeFileSync(test, `import { Nowhere } from './Nowhere.js';\n${readFileSync(test, 'utf8')}`); // the seed, in a file the move rewrites
      const seededTree = new Held().init(pkg).snapshot;
      const seeded = new Seeded().init().pack(IOR_SET);
      await expect(seeded.realise(M1Layout.pathsOnly(seeded, base))).rejects.toThrow(/UnknownTaggedComponent\.test\.ts imports '[^']*Nowhere\.js', which resolves nowhere/);
      expect(new Held().init(pkg).snapshot).toEqual(seededTree); // nothing moved, nothing rewritten
      expect(existsSync(join(pkg, 'Ior/UnknownTaggedComponent'))).toBe(false);
    }, 120000);

    it('ATOMIC: a model the layout rejects (an unrooted namespace) THROWS before any relocation; a valid seed renders', () => {
      const invalid = new Seeded().init().pack({ ...IOR_SET, UnknownTaggedComponent: 'Nowhere' });
      expect(() => invalid.preflight(M1Layout.pathsOnly(invalid, base))).toThrow(/RELATIVE to the package|is not a catalogued|Nowhere/);
      const valid = new Seeded().init().pack(IOR_SET);
      expect(() => valid.preflight(M1Layout.pathsOnly(valid, base))).not.toThrow(); // GREEN direction: a valid seed renders
    }, 120000);
  });
});
