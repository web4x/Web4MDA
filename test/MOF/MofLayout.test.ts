import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ClassModel } from '../../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/ClassModel.js';
import { M1Catalog } from '../../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import type { M1Layout } from '../../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';
import { UcpComponent } from '../../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/UcpComponent.js';
import { Version } from '../../Components/com/ceruleanCircle/Web4MDA/Version/latest/src/ts/EAM/layer2/Version.js';

/**
 * spec/mof-self.md AC5 + rule 5 — MOF in the layout. Every MOF component sits at
 * `Web4MDA/MOF/<Mx>/<Component>/latest/…`, placed by its MODEL namespace (never a path read at runtime); its
 * version's dotted name is exact; `gen/` holds only `EAMD.ucp`. Every expectation is DERIVED from the catalog.
 */
class MofComponents {
  private catalog = new M1Catalog();
  constructor() {}
  init(catalog: M1Catalog = new M1Catalog().init()): this {
    this.catalog = catalog;
    return this;
  }
  /** The MOF components the layout places — catalogued (namespace MOF.*) plus the ONE placed unit (M1Catalog). */
  models(layout: M1Layout): ClassModel[] {
    const all = [...this.catalog.classes(), this.catalog.placedModel()];
    return all.filter((c) => c.namespace.startsWith('MOF.') && layout.ownerOf(c) === c.name);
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

describe('spec/mof-self.md AC5 — MOF in the layout, placed by the MODEL namespace (rule 5)', () => {
  const catalog = new M1Catalog().init();
  const layout = catalog.layout('gen');
  const mof = new MofComponents().init(catalog);

  it('every MOF component sits at Web4MDA/MOF/<Mx>/<Component>/latest/src/… and its dotted name is EXACT', () => {
    const models = mof.models(layout);
    expect(models.length).toBeGreaterThan(20); // derived; guards only a vacuous pass
    for (const c of models) {
      const segments = c.namespace.split('.'); // e.g. MOF.M2 → MOF/M2
      const path = layout.classFolder(c.name, 'ts').path;
      expect(path, c.name).toContain(`/com/ceruleanCircle/Web4MDA/${segments.join('/')}/${c.name}/latest/src/ts/EAM/`);
      expect(mof.version(layout, c.name).namespace, c.name).toBe(`com.ceruleanCircle.Web4MDA.${c.namespace}.${c.name}.latest`);
    }
    expect(mof.version(layout, 'M2AbstractClass').namespace).toBe('com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractClass.latest'); // the spec's own example, verbatim
  });

  it('the committed gen/ holds exactly the derived MOF components per <Mx> folder, and gen/ holds only EAMD.ucp', () => {
    expect(readdirSync('gen')).toEqual(['EAMD.ucp']);
    const pkg = 'gen/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA'; // the Package: its Version `latest` and, BESIDE it, MOF/ (rule 4)
    const models = mof.models(layout);
    const levels = [...new Set(models.map((c) => c.namespace))].sort();
    expect(levels).toEqual(['MOF.M1', 'MOF.M2', 'MOF.M3']);
    expect(readdirSync(`${pkg}/MOF`).sort()).toEqual(levels.map((l) => l.split('.')[1]));
    expect(existsSync(`${pkg}/latest/MOF`)).toBe(false); // never INSIDE the Version (the pre-b8269f9 placement)
    for (const level of levels) {
      const onDisk = readdirSync(`${pkg}/${level.replace('.', '/')}`).sort();
      expect(onDisk, level).toEqual(models.filter((c) => c.namespace === level).map((c) => c.name).sort());
    }
    expect(existsSync(`${pkg}/latest/src/ts/EAM/layer2/M2AbstractClass.ts`)).toBe(false); // not hoisted to the package
  });

  it('rule 5 is failable: the NAMESPACE in the model moves the folder — a seeded MOF.M9 relocates the component, the src path does not', () => {
    const seeded = new M1Catalog().init();
    const entries = seeded.classes();
    const original = entries.find((c) => c.name === 'M2AbstractClass');
    if (original === undefined) throw new Error('fixture: no M2AbstractClass entry');
    const moved = new ClassModel().init({ ...original.toJSON(), namespace: 'MOF.M9' }); // the seed: the MODEL field only
    const shadow = Object.create(seeded) as M1Catalog;
    shadow.classes = (): ClassModel[] => entries.map((c) => (c === original ? moved : c));
    const relaid = shadow.layout('gen');
    expect(relaid.classFolder('M2AbstractClass', 'ts').path).toContain('/Web4MDA/MOF/M9/M2AbstractClass/latest/');
    expect(mof.version(relaid, 'M2AbstractClass').namespace).toBe('com.ceruleanCircle.Web4MDA.MOF.M9.M2AbstractClass.latest');
    expect(moved.sourceUnit).toBe('MOF/M9/M2AbstractClass'); // derived from the model too — nothing read the file's real location
    // and the gate above REDs on it: the seeded layout no longer matches the expectation the real model derives
    expect(relaid.classFolder('M2AbstractClass', 'ts').path).not.toContain('/Web4MDA/MOF/M2/M2AbstractClass/latest/');
  });

  it('rule 5 — the namespace is a MODEL field: an empty namespace places the class in the package, never under MOF', () => {
    const plain = catalog.classes().find((c) => c.namespace === '' && layout.ownerOf(c) === c.name);
    if (plain === undefined) throw new Error('fixture: no top-level component');
    expect(layout.classFolder(plain.name, 'ts').path).not.toContain('/MOF/');
  });
});
