import { describe, expect, it } from 'vitest';
import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { M1Catalog } from '../../../M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';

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

/** Every class whose STORED namespace disagrees with the namespace its PLACEMENT implies — derived over the whole catalog. */
class Disagreements {
  private catalog: M1Catalog = new M1Catalog();
  constructor() {}
  init(catalog: M1Catalog): this {
    this.catalog = catalog;
    return this;
  }
  get names(): string[] {
    const layout = this.catalog.homeLayout('');
    return this.catalog
      .classes()
      .filter((c) => layout.placedNamespace(c) !== c.namespace)
      .map((c) => c.name)
      .sort();
  }
  get report(): string[] {
    const layout = this.catalog.homeLayout('');
    return this.catalog
      .classes()
      .filter((c) => layout.placedNamespace(c) !== c.namespace)
      .map((c) => `${c.name}: stored ${c.namespace}, placed ${layout.placedNamespace(c)}`);
  }
}

describe('I4d/I5 (oopPO): folder == namespace — every class STORES the namespace its placement implies (ONE location fact, I4c)', () => {
  it('holds for EVERY class of the real catalog — derived over the whole catalog, no allowance list', () => {
    const catalog = new M1Catalog().init();
    expect(catalog.classes().length).toBeGreaterThan(100); // the whole catalog, not a sample
    expect(new Disagreements().init(catalog).report).toEqual([]);
  });

  it('is failable: the pre-I4d state (M3Element at the Package root stored as MOF.M3; NameUuid held by M2OoshClass stored as Web4MDA) is RED, by name', () => {
    const seeded = new Seeded().init().seed({ M3Element: 'Web4MDA.MOF.M3', NameUuid: 'Web4MDA' });
    expect(new Disagreements().init(seeded).names).toEqual(['M3Element', 'NameUuid']);
  });

  it('is failable: a model LEFT BEHIND by its moving component (the I5 hole: ObjectKey in Ior, ObjectKeyModel still Web4MDA) is RED', () => {
    const seeded = new Seeded().init().seed({ ObjectKey: 'Web4MDA.Ior' });
    expect(new Disagreements().init(seeded).names).toEqual(['ObjectKeyModel']);
  });
});
