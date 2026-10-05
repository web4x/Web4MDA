import { describe, expect, it } from 'vitest';
import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { DefaultFolder } from '../../../../../DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.js';
import type { UcpComponent } from '../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';
import { M1Catalog } from '../../../M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { Version } from '../../../../../Version/latest/src/ts/EAM/layer2/Version.js';
import type { M1Layout } from '../src/ts/EAM/layer2/M1Layout.js';

/** A catalog whose classes carry IN-MEMORY namespace seeds — the real model sources are never edited. */
class Seeded extends M1Catalog {
  private seeds: Record<string, string> = {};
  constructor() {
    super();
  }
  seed(seeds: Record<string, string>): this {
    this.seeds = seeds;
    return this;
  }
  override classes(): ClassModel[] {
    const fresh = super.classes();
    for (const c of fresh) c.namespace = this.seeds[c.name] ?? c.namespace;
    return fresh;
  }
}

/**
 * eamd-ucp rule 2 (Tron 2026-10-05: "every namespace maps to a folder"): the FOLDER a class is generated into, read back
 * as its dotted folder namespace (the breadcrumb without plain folders — an oracle independent of the placement code),
 * must be the deployment prefix + the class's STORED namespace (+ the component whose own folder holds it) + the Version.
 * ALL segments compared, every class, zero exemptions. Rule 6 (sharpened): a Package unit's innermost PACKAGE segment is the
 * Package rule 6 selects for it — never a folder, never a lower Namespace segment.
 */
class FolderLaw {
  private catalog: M1Catalog = new M1Catalog();
  private place: (layout: M1Layout, c: ClassModel) => UcpComponent = (layout, c) => layout.classFolder(c.name, 'ts');
  constructor() {}
  init(catalog: M1Catalog, place?: (layout: M1Layout, c: ClassModel) => UcpComponent): this {
    this.catalog = catalog;
    if (place !== undefined) this.place = place;
    return this;
  }
  /**
   * A folder is a namespace segment unless it is a PLAIN structural folder: exactly a DefaultFolder AND holding no Version.
   * The Version test is structural (a component always holds its `latest`) and is what lets the `DefaultFolder` COMPONENT —
   * itself exactly a DefaultFolder — count, which the class-only test cannot (finding reported with I4d).
   */
  private folderNamespace(f: UcpComponent): string {
    return f.breadcrumb.filter((x) => Object.getPrototypeOf(x) !== DefaultFolder.prototype || x.children.some((c) => c instanceof Version)).map((x) => x.name).join('.');
  }
  /** Every class whose folder namespace is not prefix + stored namespace (+ holder) + latest. */
  get folderMismatches(): string[] {
    const layout = this.catalog.homeLayout('');
    const pkg = layout.packageName;
    const root = this.folderNamespace(layout.classFolder(pkg, 'ts'));
    expect(root.endsWith(`.${pkg}.latest`), root).toBe(true);
    const prefix = root.slice(0, -`.${pkg}.latest`.length);
    return [...this.catalog.classes(), this.catalog.placedModel()]
      .filter((c) => {
        const held = layout.heldBy(c);
        return this.folderNamespace(this.place(layout, c)) !== `${prefix}.${c.namespace}${held === '' ? '' : `.${held}`}.latest`;
      })
      .map((c) => c.name)
      .sort();
  }
  /** Every Package unit whose namespace's innermost Package segment is not the Package rule 6 selects. */
  get packageMismatches(): string[] {
    const layout = this.catalog.homeLayout('');
    return this.catalog
      .classes()
      .filter((c) => layout.heldBy(c) === '')
      .filter((c) => [...c.namespace.split('.')].reverse().find((s) => layout.isPackageSegment(s)) !== layout.ownerOf(c))
      .map((c) => c.name)
      .sort();
  }
}

describe('I4d (Tron 2026-10-05): EVERY namespace maps to a folder — placement := namespace, segment by segment (eamd-ucp rules 2 + 6)', () => {
  it('holds for EVERY class of the real catalog (+ the placed M1Catalog): folder namespace == stored namespace, ALL segments, zero exemptions', () => {
    const catalog = new M1Catalog().init();
    expect(catalog.classes().length).toBeGreaterThan(100); // the whole catalog, not a sample
    expect(new FolderLaw().init(catalog).folderMismatches).toEqual([]);
  });

  it('rule 6 picks ONLY the Package segment: every Package unit\'s innermost Package segment is the Package rule 6 selects', () => {
    expect(new FolderLaw().init(new M1Catalog().init()).packageMismatches).toEqual([]);
  });

  it('EVERY M3 class is its OWN UcpComponent (Tron 2026-10-05: "m3xxx … should be themselves UcpComponents") — M3Element at MOF/M3/M3Element/latest, namespace unchanged; NameUuid stays Web4MDA at the root', () => {
    const catalog = new M1Catalog().init();
    const layout = catalog.homeLayout('');
    const m3 = catalog.classes().filter((c) => c.level === 'M3'); // derived, never a hand list
    expect(m3.map((c) => c.name)).toContain('M3Element'); // the abstract one is IN the set
    expect(m3.filter((c) => layout.ownerOf(c) !== c.name).map((c) => c.name), 'every M3 class owns itself').toEqual([]);
    const ns = (n: string): string => catalog.classes().find((c) => c.name === n)?.namespace ?? '';
    expect([ns('M3Element'), ns('NameUuid')]).toEqual(['Web4MDA.MOF.M3', 'Web4MDA']);
    expect(layout.classFolder('M3Element', 'ts').path).toMatch(/\/Web4MDA\/MOF\/M3\/M3Element\/latest\/src\/ts\/EAM\/layer2$/);
    expect(layout.classFolder('NameUuid', 'ts').path).toMatch(/\/Web4MDA\/latest\/src\/ts\/EAM\/layer2$/);
  });

  it('is failable: the OLD rule (every Package unit at the Package root) is RED for exactly the Package units with lower namespace segments — none remain since M3Element became a component, so ONE is SEEDED', () => {
    const catalog = new M1Catalog().init();
    const oldRule = (layout: M1Layout, c: ClassModel): UcpComponent => (layout.heldBy(c) === '' ? layout.packageUnitFolder(c, 'ts') : layout.classFolder(c.name, 'ts'));
    const real = catalog.homeLayout('');
    expect(catalog.classes().filter((c) => real.heldBy(c) === '' && c.namespace !== real.packageName).map((c) => c.name)).toEqual([]); // M3Element no longer one
    const orig = catalog.classes.bind(catalog);
    catalog.classes = () => orig().map((c) => (c.name === 'NameUuid' ? Object.assign(c, { namespace: 'Web4MDA.MOF.M3' }) : c)); // the seed: a Package unit WITH a lower segment
    const layout = catalog.homeLayout('');
    const deep = catalog.classes().filter((c) => layout.heldBy(c) === '' && c.namespace !== layout.packageName).map((c) => c.name).sort(); // derived
    expect(deep).toEqual(['NameUuid']);
    expect(new FolderLaw().init(catalog).folderMismatches, 'the law holds for the seed').toEqual([]);
    expect(new FolderLaw().init(catalog, oldRule).folderMismatches, 'the old rule REDs exactly it').toEqual(deep);
  });

  it('is failable: a model LEFT BEHIND by its moving component (the I5 hole: ObjectKey in Ior, ObjectKeyModel still Web4MDA) is RED', () => {
    const seeded = new Seeded().init().seed({ ObjectKey: 'Web4MDA.Ior' });
    expect(new FolderLaw().init(seeded).folderMismatches).toEqual(['ObjectKeyModel']);
  });

  it('is failable: a shared unit whose rule-6 Package CHANGES but whose namespace keeps the old Package segment is RED (seed: ObjectKey + its model moved INTO M2OoshClass, which thereby becomes a Package — the sole user of NameUuid)', () => {
    const seeded = new Seeded().init().seed({ ObjectKey: 'Web4MDA.MOF.M2.M2OoshClass', ObjectKeyModel: 'Web4MDA.MOF.M2.M2OoshClass' });
    expect(new FolderLaw().init(seeded).folderMismatches).toEqual([]); // every folder still follows its namespace
    expect(new FolderLaw().init(seeded).packageMismatches).toEqual(['NameUuid']); // rule 6 now selects M2OoshClass for it; its namespace still says Web4MDA — the segment a move() must rewrite
  });
});
