import { beforeAll, describe, expect, it } from 'vitest';
import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';
import { M1Catalog } from '../../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M3Relationship } from '../../../../M3/M3Relationship/latest/src/ts/EAM/layer2/M3Relationship.js';
import { M2AbstractDependency } from '../src/ts/EAM/layer2/M2AbstractDependency.js';
import { RadicalOopGate } from '../../../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';

/**
 * M2AbstractDependency's OWN unit test (plan d729ecd I2): the Thinglish dependency is ONE bidirectional relationship —
 * the dependency end is the stored imports, the dependants end is DERIVED from the same facts, never stored twice.
 */
describe('M2AbstractDependency — the Thinglish dependency as ONE bidirectional relationship', () => {
  const catalog = new M1Catalog().init();
  const dependency = (): M2AbstractDependency => new M2AbstractDependency().init().over(catalog);
  /** A tiny model of two classes, A imports B — a fixture catalog (classes() is all a relationship navigates). */
  const tiny = (aImportsB: boolean): M1Catalog => {
    const b = new ClassModel().init({
      name: 'B',
      level: 'M1',
      language: '',
      namespace: '',
      component: '',
    });
    const a = new ClassModel().init({
      name: 'A',
      level: 'M1',
      language: '',
      namespace: '',
      component: '',
      imports: aImportsB
        ? [
            new ImportModel().init({
              name: 'B',
              declaredBy: 'B',
            }),
          ]
        : [],
    });
    const placed = new ClassModel().init({
      name: 'Placed',
      level: 'M1',
      language: '',
      namespace: '',
      component: '',
    });
    return { classes: () => [a, b], placedModel: () => placed } as unknown as M1Catalog;
  };
  /** Every stored dependency as `X -> Y`, and every derived dependant read back the other way as `X -> Y`. */
  const pairs = (d: M2AbstractDependency): { stored: string[]; derived: string[] } => {
    const units = [...catalog.classes(), catalog.placedModel()]; // the catalogued classes AND the ONE placed unit they depend on
    return {
      stored: units.flatMap((c) => d.dependencies(c.name).map((t) => `${c.name} -> ${t}`)).sort(),
      derived: units.flatMap((c) => d.dependants(c.name).map((s) => `${s} -> ${c.name}`)).sort(),
    };
  };
  beforeAll(async () => {
    await M1Catalog.load();
  });

  it('has the radical-OOP shape (spec §3); a 0..n collection of kind `dependency`, an instance of M3Relationship', () => {
    expect(new RadicalOopGate().init().check(M2AbstractDependency)).toEqual([]);
    const d = dependency();
    expect([d.name, d.kind, d.multiplicity, d.isMany]).toEqual(['dependencies', 'dependency', '0..n', true]);
    const own = catalog.classes().find((c) => c.name === 'M2AbstractDependency');
    expect(own?.relationships.filter((r) => r.kind === 'instanceOf').map((r) => r.target)).toEqual(['M3Relationship']);
  });

  it('the dependency end IS the stored fact: per class, the declaring classes of its imports, each once, never itself', () => {
    const d = dependency();
    let checked = 0;
    for (const c of catalog.classes()) {
      const declared = [...new Set(c.imports.map((i) => i.declaredBy))].filter((n) => n !== c.name);
      expect(d.dependencies(c.name), c.name).toEqual(declared);
      checked += declared.length;
    }
    expect(checked).toBeGreaterThan(200); // a guard against a vacuous pass only; every expectation above is derived
  });

  it('BIDIRECTIONAL over the WHOLE catalog: the dependants end is exactly the reverse of the dependency end', () => {
    const { stored, derived } = pairs(dependency());
    expect(stored.length).toBeGreaterThan(200);
    expect(derived).toEqual(stored);
  });

  it('the measured dependants of the plan hold (d729ecd baseline): Ior <- ScenarioUnit, Link; InternetProfile <- ScenarioIndexModel', () => {
    const d = dependency();
    expect(d.dependants('M1Catalog').length).toBeGreaterThan(0); // the placed unit is a node: catalogued classes depend on it
    expect(d.dependants('Ior')).toEqual(expect.arrayContaining(['ScenarioUnit', 'Link']));
    expect(d.dependants('InternetProfile')).toContain('ScenarioIndexModel');
    expect(d.dependencies('ScenarioUnit')).toContain('Ior');
  });

  it('NEVER stored twice: no model field and no catalogued relationship holds the dependants end; M3 derives it', () => {
    expect(Object.keys(new RelationshipModel())).not.toContain('dependants');
    expect(Object.keys(new ImportModel())).not.toContain('dependants');
    expect(catalog.classes().flatMap((c) => c.relationships).filter((r) => r.kind === 'dependency')).toEqual([]); // the dependency end is the imports
    const end = dependency().dependantsEnd;
    expect([end.name, end.kind, end.multiplicity]).toEqual(['dependants', 'dependency', '0..n']);
    const r = new M3Relationship().init(
      new RelationshipModel().init({
        name: 'dependencies',
        kind: 'dependency',
        source: 'A',
        target: 'B',
        multiplicity: '0..n',
        redefines: '',
        initializer: '',
      }),
    );
    const opposite = r.opposite('dependants');
    expect([opposite.name, opposite.kind, opposite.source, opposite.target]).toEqual(['dependants', 'dependency', 'B', 'A']);
  });

  it('is failable: removing the ONE stored fact removes BOTH navigations (seed -> RED); a stale reverse pair is SEEN', () => {
    const linked = new M2AbstractDependency().init().over(tiny(true));
    expect([linked.dependencies('A'), linked.dependants('B')]).toEqual([['B'], ['A']]);
    const cut = new M2AbstractDependency().init().over(tiny(false)); // the seed: the import is gone
    expect([cut.dependencies('A'), cut.dependants('B')]).toEqual([[], []]);
    const { stored } = pairs(dependency());
    expect([...stored, 'Ghost -> Ior'].sort()).not.toEqual(stored); // a dependant held anywhere but the facts would break the reverse equality
    expect(() => new M2AbstractDependency().init().dependants('A')).toThrow(/over\(catalog\) first/);
  });

  it('dependantsOfAll() is the SAME opposite end as dependants(), for every unit, in one pass (rule 6 layout, I4b F2)', () => {
    const relationship = new M2AbstractDependency().init().over(catalog);
    const index = relationship.dependantsOfAll();
    const units = [...catalog.classes(), catalog.placedModel()];
    expect(units.length).toBeGreaterThan(0);
    const mismatched = units.filter((u) => JSON.stringify(index.get(u.name) ?? []) !== JSON.stringify(relationship.dependants(u.name))).map((u) => u.name);
    expect(mismatched).toEqual([]);
    expect([...index.keys()].some((k) => (index.get(k) ?? []).length > 1)).toBe(true); // shared classes exist and were indexed
  });

  it('dependantsOfAll() is failable: a seeded import is SEEN as a new user, exactly like dependants() sees it (seed -> SEEN)', () => {
    const seed = catalog.classes();
    const user = seed.find((c) => c.name === 'Version');
    if (user === undefined) throw new Error('fixture: Version');
    user.imports.push(new ImportModel().init({ name: 'NameUuid', declaredBy: 'NameUuid' }));
    const relationship = new M2AbstractDependency().init().over({ classes: () => seed, placedModel: () => catalog.placedModel() } as unknown as M1Catalog);
    expect(relationship.dependantsOfAll().get('NameUuid')).toContain('Version');
    expect(relationship.dependants('NameUuid')).toContain('Version');
  });

});
