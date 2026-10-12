// test-subject: M1Catalog — the CONTENT subject is LAYOUT placement of every MOF component (spec/mof-self.md AC5); M1Catalog is the subject by the rule (imported AND used most), oopPO W5a ruling 1
import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { M1Catalog } from '../src/ts/EAM/layer2/M1Catalog.js';
import type { M1Layout } from '../../../M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';
import { UcpComponent } from '../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';
import { Version } from '../../../../../Version/latest/src/ts/EAM/layer2/Version.js';

/**
 * spec/mof-self.md AC5 + rule 5 — MOF in the layout. Every MOF component sits at
 * `Web4MDA/MOF/<Mx>/<Component>/latest/…`, placed by its MODEL namespace (never a path read at runtime); its
 * version's dotted name is exact; everything lives in the component tree (spec 12 inc 6 C4). Every expectation is DERIVED from the catalog.
 */
class MofComponents {
  private catalog = new M1Catalog();
  constructor() {}
  init(catalog: M1Catalog = new M1Catalog().init()): this {
    this.catalog = catalog;
    return this;
  }
  /** The MOF components the layout places — catalogued (relative namespace MOF.*) plus the ONE placed unit (M1Catalog). */
  models(layout: M1Layout): ClassModel[] {
    const all = [...this.catalog.classes(), this.catalog.placedModel()];
    return all.filter((c) => new RelativeNamespace().init(c.namespace).isMof && layout.ownerOf(c) === c.name);
  }
  /**
   * Ruling 4 (Tron 2026-10-05, eamd-ucp rule 3's ONE exception): a Version inside a plain MOF Namespace is the HOME of Package
   * units, NOT a component. DERIVED from the MODEL: a level holds `latest` iff an ABSTRACT class declares that namespace (an
   * abstract class is never a component folder, rule 6) — e.g. M3Element (Web4MDA.MOF.M3) -> MOF.M3.
   */
  homes(): string[] {
    const rel = (c: ClassModel): string => new RelativeNamespace().init(c.namespace).relative;
    return [...new Set(this.catalog.classes().filter((c) => c.isAbstract && new RelativeNamespace().init(c.namespace).isMof).map(rel))].sort();
  }
  /** The component's Version folder (`<Component>/latest`), read from the layout's own tree. */
  version(layout: M1Layout, name: string): Version {
    const crumbs = layout.classFolder(name, 'ts').breadcrumb;
    const at = crumbs.findIndex((f) => f instanceof UcpComponent && f.name === name && !(f instanceof Version));
    const version = crumbs[at + 1];
    if (!(version instanceof Version)) throw new Error(`${name}: no Version folder below its component`);
    return version;
  }
}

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

/** I4c (Tron, DRY): `ClassModel.namespace` is RELATIVE to the package, rooted at the package segment, never empty — read by RULE. */
class RelativeNamespace {
  private segments: string[] = [];
  constructor() {}
  init(namespace: string): this {
    const s = namespace.split('.');
    const r = root().split('.');
    if (namespace === r.slice(0, -1).join('.')) {
      this.segments = []; // the PACKAGE itself sits AT the root (P2b, D1): the one class NOT under the root — its namespace is the root's parent
      return this;
    }
    if (namespace === '' || s.slice(0, r.length).join('.') !== root()) throw new Error(`oracle: namespace '${namespace}' is not rooted at '${root()}' (I4c, P2b)`);
    this.segments = s.slice(r.length);
    return this;
  }
  /** 'MOF.M2' for 'Web4MDA.MOF.M2'; '' for the package root itself. */
  get relative(): string {
    return this.segments.join('.');
  }
  get isMof(): boolean {
    return this.segments[0] === 'MOF';
  }
}

describe('spec/mof-self.md AC5 — MOF in the layout, placed by the MODEL namespace (rule 5)', () => {
  const catalog = new M1Catalog().init();
  const layout = catalog.homeLayout();
  const mof = new MofComponents().init(catalog);

  it('the oracle ROOT is derived from RULE + DATA, never from packageModel() — it agrees with the implementation, and a seeded WRONG package root is RED by name', () => {
    expect(root()).toBe(catalog.packageQualifiedName()); // two INDEPENDENT derivations agree — not x==x
    const seeded = [...catalog.classes(), { name: 'Stray', namespace: 'org.elsewhere' }]; // a class OUTSIDE every candidate root
    expect(() => new PackageRoot().init(seeded)).toThrow("PackageRoot: exactly ONE class's qualified name must root every namespace (rule 2, D1) — found 0");
    expect(() => new RelativeNamespace().init('org.wrong.Web4MDA.MOF.M3')).toThrow(`oracle: namespace 'org.wrong.Web4MDA.MOF.M3' is not rooted at '${root()}' (I4c, P2b)`);
  });

  it('every MOF component sits at Web4MDA/MOF/<Mx>/<Component>/latest/src/… and its dotted name is EXACT', () => {
    const models = mof.models(layout);
    expect(models.length).toBeGreaterThan(20); // derived; guards only a vacuous pass
    for (const c of models) {
      const segments = new RelativeNamespace().init(c.namespace).relative.split('.'); // e.g. Web4MDA.MOF.M2 → MOF/M2
      const path = layout.classFolder(c.name, 'ts').path;
      expect(path, c.name).toContain(`/com/ceruleanCircle/Web4MDA/${segments.join('/')}/${c.name}/latest/src/ts/EAM/`);
      expect(mof.version(layout, c.name).namespace, c.name).toBe(`com.ceruleanCircle.Web4MDA.${new RelativeNamespace().init(c.namespace).relative}.${c.name}.latest`);
    }
    expect(mof.version(layout, 'M2AbstractClass').namespace).toBe('com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractClass.latest'); // the spec's own example, verbatim
  });

  it('the component tree holds exactly the derived MOF components per <Mx> folder, and gen/ is retired (spec 12 inc 6 C4)', () => {
    expect(existsSync('gen')).toBe(false);
    const pkg = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA'; // the Package: its Version `latest` and, BESIDE it, MOF/ (rule 4)
    const models = mof.models(layout);
    const levels = [...new Set(models.map((c) => new RelativeNamespace().init(c.namespace).relative))].sort();
    expect(levels).toEqual(['MOF.M1', 'MOF.M2', 'MOF.M3']);
    expect(readdirSync(`${pkg}/MOF`).sort()).toEqual(levels.map((l) => l.split('.')[1]));
    expect(existsSync(`${pkg}/latest/MOF`)).toBe(false); // never INSIDE the Version (the pre-b8269f9 placement)
    const homes = mof.homes();
    expect(homes, 'non-vacuous: ruling 4 home derived from the model').toEqual(['MOF.M3']);
    for (const level of levels) {
      const onDisk = readdirSync(`${pkg}/${level.replace('.', '/')}`).sort();
      const components = models.filter((c) => new RelativeNamespace().init(c.namespace).relative === level).map((c) => c.name); // the placed M1Catalog is a real component folder too
      expect(onDisk, level).toEqual([...components, ...(homes.includes(level) ? ['latest'] : [])].sort()); // + the Package-unit HOME (ruling 4)
    }
    expect(existsSync(`${pkg}/latest/src/ts/EAM/layer2/M2AbstractClass.ts`)).toBe(false); // not hoisted to the package
  });

  it('rule 5 is failable: the NAMESPACE in the model moves the folder — a seeded Web4MDA.MOF.M9 relocates the component, the src path does not', () => {
    const seeded = new M1Catalog().init();
    const entries = seeded.classes();
    const original = entries.find((c) => c.name === 'M2AbstractClass');
    if (original === undefined) throw new Error('fixture: no M2AbstractClass entry');
    const moved = new ClassModel().init({ ...original.toJSON(), namespace: `${root()}.MOF.M9` }); // the seed: the MODEL field only (rooted, I4c)
    const shadow = Object.create(seeded) as M1Catalog;
    shadow.classes = (): ClassModel[] => entries.map((c) => (c === original ? moved : c));
    const relaid = shadow.homeLayout();
    expect(relaid.classFolder('M2AbstractClass', 'ts').path).toContain('/Web4MDA/MOF/M9/M2AbstractClass/latest/');
    expect(mof.version(relaid, 'M2AbstractClass').namespace).toBe('com.ceruleanCircle.Web4MDA.MOF.M9.M2AbstractClass.latest');
    expect(moved.sourceUnit(seeded.packageQualifiedName())).toBe('MOF/M9/M2AbstractClass'); // derived from the model too — nothing read the file's real location
    // and the gate above REDs on it: the seeded layout no longer matches the expectation the real model derives
    expect(relaid.classFolder('M2AbstractClass', 'ts').path).not.toContain('/Web4MDA/MOF/M2/M2AbstractClass/latest/');
  });

  it('rule 5 — the namespace is a MODEL field: a namespace that IS the package root places the class in the package, never under MOF (I4c: never empty, so the root replaces the old empty form)', () => {
    const plain = catalog.classes().find((c) => c.namespace === root() && layout.ownerOf(c) === c.name);
    if (plain === undefined) throw new Error('fixture: no top-level component');
    expect(layout.classFolder(plain.name, 'ts').path).not.toContain('/MOF/');
  });
});
