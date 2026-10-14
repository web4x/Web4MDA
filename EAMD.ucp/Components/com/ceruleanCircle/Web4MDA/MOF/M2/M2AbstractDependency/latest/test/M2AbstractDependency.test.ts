import { readdirSync, readFileSync } from 'node:fs';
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
  /** A tiny model of two classes, A depends on B — its ONE stored fact is a `dependency` relationship (U1 S2: the end is read from it, never from the imports). */
  const tiny = (aImportsB: boolean): M1Catalog => {
    const b = new ClassModel().init({
      name: 'B',
      level: 'M1',
      language: '',
      namespace: '',
    });
    const a = new ClassModel().init({
      name: 'A',
      level: 'M1',
      language: '',
      namespace: '',
      relationships: aImportsB
        ? [
            new RelationshipModel().init({
              name: 'uses B',
              kind: 'dependency',
              source: '',
              target: 'B',
              multiplicity: '1',
              redefines: '',
              type: '',
              visibility: 'public',
              initializer: '',
            }),
          ]
        : [],
    });
    const placed = new ClassModel().init({
      name: 'Placed',
      level: 'M1',
      language: '',
      namespace: '',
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

  it('the dependency end IS the stored fact: per class, the declarers of its STORED dependency relationships, each once, never itself — checked against the authored imports (an independent oracle until U1 S3 removes them)', () => {
    const d = dependency();
    let checked = 0;
    for (const c of catalog.classes()) {
      // U1 S3 ruling (oopPO 2026-10-14), cond 2: the authored imports this oracle read LEFT the model; the independent oracle is now the test's own
      // re-derivation of the declarers from the STORED dependency units (ownDerived, below - not the producer's code path)
      const declared = [...new Set(ownDerived(c).map((i) => i.declaredBy))].filter((n) => n !== c.name);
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
    const stored = catalog.classes().flatMap((c) => c.relationships).filter((r) => r.kind === 'dependency');
    expect(stored.length).toBeGreaterThan(0); // U1 (Tron ruling 1, 2026-10-13): the dependency END is STORED as relationships (was: the imports)
    expect(stored.filter((r) => r.name !== `uses ${r.target}` || r.source !== '')).toEqual([]); // ...and ONLY that end: no dependants fact is ever stored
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
        type: '',
        visibility: 'public',
        initializer: '',
      }),
    );
    const opposite = r.opposite('dependants');
    expect([opposite.name, opposite.kind, opposite.source, opposite.target]).toEqual(['dependants', 'dependency', 'B', 'A']);
  });

  it('is failable: removing the ONE stored fact removes BOTH navigations (seed -> RED); a stale reverse pair is SEEN', () => {
    const linked = new M2AbstractDependency().init().over(tiny(true));
    expect([linked.dependencies('A'), linked.dependants('B')]).toEqual([['B'], ['A']]);
    const cut = new M2AbstractDependency().init().over(tiny(false)); // the seed: the stored relationship is gone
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

  it('dependantsOfAll() is failable: a seeded dependency relationship is SEEN as a new user, exactly like dependants() sees it (seed -> SEEN)', () => {
    const seed = catalog.classes();
    const user = seed.find((c) => c.name === 'Version');
    if (user === undefined) throw new Error('fixture: Version');
    user.relationships.push(
      new RelationshipModel().init({
        name: 'uses NameUuid',
        kind: 'dependency',
        source: '',
        target: 'NameUuid',
        multiplicity: '1',
        redefines: '',
        type: '',
        visibility: 'public',
        initializer: '',
      }),
    ); // the seed: a STORED fact (an authored import alone is no longer read by anyone)
    user.imports.push(new ImportModel().init({ name: 'NameUuid', declaredBy: 'NameUuid' })); // ...and the import alone moves nothing:
    expect(new M2AbstractDependency().init().over({ classes: () => seed, placedModel: () => catalog.placedModel() } as unknown as M1Catalog).dependencies('Version')).toContain('NameUuid');
    const relationship = new M2AbstractDependency().init().over({ classes: () => seed, placedModel: () => catalog.placedModel() } as unknown as M1Catalog);
    expect(relationship.dependantsOfAll().get('NameUuid')).toContain('Version');
    expect(relationship.dependants('NameUuid')).toContain('Version');
  });

  /** An import as the four facts a rendered import line is made of — what the derivation is compared on, in order. */
  const facts = (imports: ImportModel[]): string[] => imports.map((i) => `${i.name} from ${i.declaredBy}${i.isInterface ? ' interface' : ''}${i.isTypeOnly ? ' type' : ''}`);
  /**
   * U1 S3 ruling (oopPO 2026-10-14): the test's OWN derivation of a unit's imports from its STORED dependency units — independent of M2AbstractDependency
   * (its own declarer lookup: the class of that name, else the class declaring that type alias). The oracle the authored lists were.
   */
  const ownDerived = (u: ClassModel, units: ClassModel[] = [...catalog.classes(), catalog.placedModel()]): ImportModel[] =>
    u.relationships
      .filter((r) => r.kind === 'dependency')
      .map((r) => {
        const declarer = units.find((k) => k.name === r.target) ?? units.find((k) => k.typeAliases.some((t) => t.name === r.target));
        return new ImportModel().init({ name: r.target, declaredBy: declarer?.name ?? '?', isInterface: declarer?.isInterface ?? false, isTypeOnly: r.isTypeOnly });
      });
  /** Every unit whose producer-derived imports differ from the EXPECTED facts (default: the test's own derivation), named with both lists. */
  // The universe is built ONCE per call (classes() answers FRESH models - one full build per unit per call), each unit's two sides once.
  // Per CALL, never across calls: a seed applied before a call is SEEN by that call's memo (failable arms below).
  const drift = (relationship: M2AbstractDependency, units: ClassModel[], expected?: (u: ClassModel) => string[]): string[] => {
    const all = [...catalog.classes(), catalog.placedModel()];
    const want = expected ?? ((u: ClassModel) => facts(ownDerived(u, all)));
    return units.flatMap((u) => {
      const got = facts(relationship.derivedImports(u.name));
      const exp = want(u);
      return JSON.stringify(got) === JSON.stringify(exp) ? [] : [`${u.name}: derived [${got.join(', ')}] vs expected [${exp.join(', ')}]`];
    });
  };
  /** The source files the authored imports lived in: every `*Definition.ts` under a `model/` folder, and M1Catalog's own source (its placedModel). DERIVED from the tree. */
  const sourceFiles = (): string[] => {
    const out: string[] = [];
    const walk = (dir: string): void => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const path = `${dir}/${e.name}`;
        if (e.isDirectory()) {
          if (e.name !== 'node_modules' && e.name !== 'gen' && e.name !== 'Scenario') walk(path);
        } else if ((/\/model\/[^/]+Definition\.ts$/.test(path)) || path.endsWith('/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts')) out.push(path);
      }
    };
    walk('EAMD.ucp/Components');
    return out;
  };


  it('U1 S3 (plan 2026-10-13 U1 gate; U1 S3 ruling (oopPO 2026-10-14)): NO authored import left in any Definition NOR in M1Catalog (derived scan over BOTH sources, model AND files); the stored dependency units ARE the imports — one unit per derived import, each its own unit', () => {
    const relationship = new M2AbstractDependency().init().over(catalog);
    const units = [...catalog.classes(), catalog.placedModel()];
    expect(units.flatMap((u) => u.imports.map((i) => `${u.name}: ${i.name}`))).toEqual([]); // the MODEL side: every catalogued unit AND the placed one
    const files = sourceFiles();
    expect(files.filter((f) => f.endsWith('/M1Catalog.ts'))).toHaveLength(1); // non-vacuous: the 23-import source IS scanned (Definitions alone would pass while it kept them)
    expect(files.length).toBeGreaterThan(110); // guard: the walk found the Definitions (derived, not a pinned list)
    expect(files.filter((f) => /^\s+imports: \[/m.test(readFileSync(f, 'utf8')))).toEqual([]); // the FILE side
    expect(drift(relationship, units)).toEqual([]); // the producer's derivation == the independent one, every unit, in order
    const stored = units.flatMap((u) => u.relationships.filter((r) => r.kind === 'dependency'));
    expect(stored.length).toBe(units.flatMap((u) => relationship.derivedImports(u.name)).length); // one stored fact per derived import
    expect(stored.length).toBeGreaterThan(400); // guard: the real model, not an empty one
    expect(units.flatMap((u) => relationship.derivedImports(u.name)).some((i) => i.name !== i.declaredBy)).toBe(true); // the alias path (Init from Model) exercised
    expect(new Set(stored.map((r) => r.uuid)).size).toBe(stored.length); // each fact is its own unit
  });

  it('U1 S3 is failable (U1 S3 ruling (oopPO 2026-10-14)): a seeded AUTHORED import -> RED by class (both sources); a DROPPED dependency unit drops its derived import -> RED by class and import; a flipped isTypeOnly -> RED', () => {
    const seed = catalog.classes();
    const user = seed.find((c) => c.name === 'UcpUnit');
    if (user === undefined) throw new Error('fixture: UcpUnit');
    const over = { classes: () => seed, placedModel: () => catalog.placedModel() } as unknown as M1Catalog;
    const before = facts(new M2AbstractDependency().init().over(over).derivedImports('UcpUnit')); // the pre-seed snapshot
    const snapshot = (u: ClassModel): string[] => (u.name === 'UcpUnit' ? before : facts(ownDerived(u)));
    expect(drift(new M2AbstractDependency().init().over(over), [user], snapshot)).toEqual([]);
    // (a) the 0-authored scan sees a seeded authored import, NAMED by class — in the model AND in a file
    user.imports.push(new ImportModel().init({ name: 'Init', declaredBy: 'Model' }));
    expect(seed.flatMap((u) => u.imports.map(() => u.name))).toEqual(['UcpUnit']);
    user.imports.pop();
    expect(/^\s+imports: \[/m.test('      imports: [\n        new ImportModel().init({}),\n      ],')).toBe(true); // the file scan's pattern matches the authored shape it forbids
    // (b) the stored fact moves the derivation
    const dropped = user.relationships.find((r) => r.kind === 'dependency' && r.target === 'Init');
    if (dropped === undefined) throw new Error('fixture: UcpUnit uses Init');
    const at = user.relationships.indexOf(dropped);
    user.relationships.splice(at, 1); // the seed
    const red = drift(new M2AbstractDependency().init().over(over), [user], snapshot);
    expect(red).toHaveLength(1);
    const [, derived = '', expected = ''] = /^UcpUnit: derived \[(.*)\] vs expected \[(.*)\]$/.exec(red[0] ?? '') ?? [];
    expect([derived.includes('Init from Model'), expected.includes('Init from Model type')]).toEqual([false, true]); // named: the class AND the vanished import
    user.relationships.splice(at, 0, dropped);
    expect(drift(new M2AbstractDependency().init().over(over), [user], snapshot)).toEqual([]); // restored -> GREEN again
    const typeOnly = user.relationships.find((r) => r.kind === 'dependency' && r.target === 'Model');
    if (typeOnly === undefined) throw new Error('fixture: UcpUnit uses Model');
    typeOnly.isTypeOnly = !typeOnly.isTypeOnly; // the second seed
    expect(drift(new M2AbstractDependency().init().over(over), [user], snapshot)).toHaveLength(1);
    typeOnly.isTypeOnly = !typeOnly.isTypeOnly;
    expect(() => new M2AbstractDependency().init().over(over).derivedImports('Nobody')).toThrow(/'Nobody' is not a unit/);
  });

  /**
   * U1 S2 (plan 2026-10-13 ruling 2): EVERY producer reads the DERIVED imports — `create()` (the one seam every language and
   * the generator go through) takes them from the stored relationships. Per language, per unit: the class rendered as the
   * producers render it MUST be byte-identical to the same class rendered with its AUTHORED import list (the reference-end
   * imports `create()` appends after them kept as they are). Returns every drifting `<language dir>: <class>`.
   */
  // U1 S3 ruling (oopPO 2026-10-14), cond 2: the twin's imports were the AUTHORED list (gone); now the test's OWN derivation from the stored units
  // (or a pre-seed snapshot, so a dropped unit's import is SEEN vanishing) — the producer must render byte-identically
  const renderDrift = (over: M1Catalog, units: ClassModel[], expected?: (u: ClassModel) => ImportModel[]): { drift: string[]; compared: number; languages: number } => {
    const derived = new M2AbstractDependency().init().over(over).derivedImportsOfAll();
    // ONCE per call (S2 timeout fix): the universe (classes() builds every unit fresh) and each unit's expected imports, before the
    // language loop - they do not depend on the language (was: 7 languages x 113 units x a full classes() rebuild = ~90k builds).
    // Per CALL, never across calls: a seed applied before a call is SEEN by that call's memo (failable arm below).
    const all = [...catalog.classes(), catalog.placedModel()];
    const want = expected ?? ((u: ClassModel) => ownDerived(u, all));
    const expectedOf = new Map(units.map((u) => [u.name, want(u)]));
    const drift = [];
    let compared = 0;
    const languages = catalog.languages();
    const layout = catalog.homeLayout(''); // every language renders WITHIN the home layout, exactly as generate() hands it (spec 12 rule 6)
    for (const language of languages) {
      const created = new Map(language.within(layout).createExisting(over).map((m) => [m.name, m])); // the producers' own path: generate() asks every language exactly this
      for (const c of units) {
        const m1 = created.get(c.name);
        if (m1 === undefined) {
          drift.push(`${language.directory}: ${c.name} (not created)`);
          continue;
        }
        const n = (derived.get(c.name) ?? []).length;
        const twin = new ClassModel().init({
          ...m1.classModel.toJSON(),
          imports: [...(expectedOf.get(c.name) ?? []).map((i) => new ImportModel().init(i.toJSON())), ...m1.classModel.imports.slice(n)], // a fresh copy per language: no render can mutate the memo
        });
        if (language.sourceOf(twin) !== m1.toSource()) drift.push(`${language.directory}: ${c.name}`);
        compared += 1;
      }
    }
    return { drift, compared, languages: languages.length };
  };

  it('U1 S2: every rendered source in ALL languages is byte-identical with the DERIVED imports vs the AUTHORED ones — the producers read the stored relationships', () => {
    const units = catalog.classes();
    const { drift, compared, languages } = renderDrift(catalog, units);
    expect(drift).toEqual([]);
    expect(languages).toBeGreaterThanOrEqual(5); // guard: the comparison ran in every language the generator writes
    expect(compared).toBe(languages * units.length); // ...over every unit — derived, never a pinned count
    const ts = catalog.languages()[0];
    if (ts === undefined) throw new Error('fixture: a language');
    ts.within(catalog.homeLayout('')).resolving(catalog);
    const m1 = ts.create(units.find((c) => c.name === 'UcpUnit') ?? units[0] ?? new ClassModel());
    expect(m1.classModel.imports.map((i) => i.uuid)).toEqual(new M2AbstractDependency().init().over(catalog).derivedImports('UcpUnit').map((i) => i.uuid)); // the producer's imports ARE the derived ones (relationship uuids), not the authored list
  });

  it('U1 S2 is failable: a DROPPED stored dependency relationship makes its import VANISH from the rendered source -> RED by language and class', () => {
    const seed = catalog.classes();
    const user = seed.find((c) => c.name === 'UcpUnit');
    if (user === undefined) throw new Error('fixture: UcpUnit');
    const over = new Proxy(catalog, {
      get: (target, key) => (key === 'classes' ? () => seed : ((v) => (typeof v === 'function' ? v.bind(target) : v))(Reflect.get(target, key))),
    });
    const before = ownDerived(user); // the pre-seed snapshot (U1 S3: the authored list it used to be is gone)
    expect(renderDrift(over, [user], () => before).drift).toEqual([]);
    const dropped = user.relationships.find((r) => r.kind === 'dependency' && r.target === 'Init');
    if (dropped === undefined) throw new Error('fixture: UcpUnit uses Init');
    user.relationships.splice(user.relationships.indexOf(dropped), 1); // the seed
    const { drift, languages } = renderDrift(over, [user], () => before);
    expect(drift.length).toBeGreaterThan(0);
    expect(drift.every((d) => d.endsWith(': UcpUnit'))).toBe(true); // named: the class whose import vanished
    expect(drift.length).toBeLessThanOrEqual(languages);
    const ts = catalog.languages()[0];
    if (ts === undefined) throw new Error('fixture: a language');
    ts.within(catalog.homeLayout('')).resolving(over);
    expect(ts.create(user).toSource()).not.toMatch(/import type \{ Init \}/); // the import line itself is gone
  });


  it('units() reads the catalog ONCE per over(): every query on one relationship shares that read; a new over() reads again (classes() builds FRESH models per call)', () => {
    const seed = catalog.classes();
    let reads = 0;
    const counted = { classes: () => (reads++, seed), placedModel: () => catalog.placedModel() } as unknown as M1Catalog;
    const relationship = new M2AbstractDependency().init().over(counted);
    const answers = [relationship.dependencies('Version'), relationship.dependants('NameUuid'), relationship.derivedImports('UcpUnit').map((i) => i.name)];
    relationship.dependantsOfAll();
    relationship.derivedImportsOfAll();
    expect(answers.every((a) => a.length > 0)).toBe(true); // the queries ran over the real model, not an empty one
    expect(reads).toBe(1); // five queries, ONE read
    relationship.over(counted);
    relationship.dependencies('Version');
    expect(reads).toBe(2); // a new over(): the units are read again, never a stale snapshot of the previous catalog
    const fresh = new M2AbstractDependency().init().over(catalog);
    expect(JSON.stringify(fresh.dependantsOfAll().get('NameUuid'))).toBe(JSON.stringify(dependency().dependants('NameUuid'))); // same answer as an unshared read
  });
});
