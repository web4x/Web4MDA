import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2PlantUmlClass } from '../src/ts/EAM/layer2/M2PlantUmlClass.js';
import { RadicalOopGate } from '../../../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { CatalogOracle } from '../../../../../latest/test/CatalogOracle.js';
import { AttributeModel } from '../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';

describe('M2PlantUmlClass', () => {
  it('has the radical-OOP shape (spec §3)', () => {
    expect(new RadicalOopGate().init().check(M2PlantUmlClass)).toEqual([]);
    const m2 = new M2PlantUmlClass().init();
    expect(m2.language).toBe('PlantUML');
    expect(m2.extension).toBe('puml');
  });

  it('renders every existing M1 class as a PlantUML class diagram carrying its uuid', () => {
    const catalog = new M1Catalog().init();
    const m1s = new M2PlantUmlClass().init().createExisting(catalog);
    expect(new CatalogOracle().init().differences(m1s.map((c) => c.name)), 'renderer output vs the catalog').toEqual([]);
    for (const [i, m1] of m1s.entries()) {
      const puml = m1.toSource();
      expect(puml, m1.name).toMatch(/^@startuml\n/);
      expect(puml, m1.name).toMatch(/\n@enduml\n$/);
      expect(puml, m1.name).toContain(catalog.classes()[i]?.uuid ?? 'no-uuid');
      if (catalog.classes()[i]?.isInterface === true) expect(puml, m1.name).not.toContain('constructor');
      else expect(puml, m1.name).toContain('+constructor()');
    }
  });

  it('carries abstract, extends, visibility, static and getters in PlantUML syntax', () => {
    const catalog = new M1Catalog().init();
    const m2 = new M2PlantUmlClass().init();
    expect(m2.create(catalog.classNamed('ModelUnit')).toSource()).toContain('abstract class ModelUnit extends Model {');
    const ucp = m2.create(catalog.classNamed('UcpUnit')).toSource();
    expect(m2.create(catalog.classNamed('UcpComponent')).toSource()).toContain('abstract class UcpComponent<M extends Model = Model> extends UcpUnit implements Displayable, Component, Folder {');
    expect(ucp).toContain('abstract class UcpUnit<M extends Model = Model> extends File implements Unit {');
    expect(ucp).toContain('  #model: Partial<M> = {}');
    expect(ucp).toContain('  +init(json: Init<M> | M): this');
    expect(ucp).toContain('  +isInitialized: boolean');
    expect(ucp).toContain('  #defaults(): Init<M>');
    const displayable = m2.create(catalog.classNamed('Displayable')).toSource();
    expect(displayable).toContain('interface Displayable extends Interface {');
    expect(displayable).toContain('  +{abstract} displayName: string');
    expect(displayable).not.toContain('constructor');
    const web4mda = m2.create(catalog.classNamed('Web4MDA')).toSource();
    expect(web4mda).toContain('class Web4MDA extends UcpComponent {');
    expect(web4mda).toContain('  +{static} start(argv: readonly string[], entry: string): boolean');
  });

  it('INC-1b: the catalog oracle is FAILABLE — a M2PlantUmlClass that drops one class is RED (output vs catalog, never output vs itself)', () => {
    class Dropping extends M2PlantUmlClass {
      override createExisting(catalog: M1Catalog): ReturnType<M2PlantUmlClass['createExisting']> {
        return super.createExisting(catalog).slice(1);
      }
    }
    const catalog = new M1Catalog().init();
    const produced = new Dropping().init().createExisting(catalog).map((c) => c.name);
    expect(new CatalogOracle().init(catalog).differences(produced)).toEqual([`missing ${catalog.classes()[0]?.name ?? ''}`]);
  });
});

/** The headed sections of ONE rendered box (plan 2026-10-13 ruling 3): the header order and the member NAMES under each header. */
class BoxSections {
  private text = '';
  constructor() {}
  init(puml: string): this {
    this.text = puml;
    return this;
  }
  /** The section headers, in the order they appear (`== X ==`). */
  get headers(): string[] {
    return this.text
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => /^== .+ ==$/.test(l))
      .map((l) => l.slice(3, -3));
  }
  /** The member names under each header: visibility and `{static}`/`{abstract}` stripped, the name up to `(`, `:`, `<` or a blank. */
  get members(): Record<string, string[]> {
    const out: Record<string, string[]> = {};
    let current = '';
    for (const raw of this.text.split('\n')) {
      const line = raw.trim();
      if (/^== .+ ==$/.test(line)) {
        current = line.slice(3, -3);
        out[current] = [];
      } else if (line === '}') current = '';
      else if (current !== '') {
        const name = line.replace(/^[-+#~]/, '').replace(/^(\{static\} |\{abstract\} )+/, '').match(/^[A-Za-z_$][\w$]*/)?.[0];
        if (name !== undefined) out[current]?.push(name);
      }
    }
    return out;
  }
}

/**
 * U2 oracle (ruling 3), DERIVED from the MODEL, never from the output: Attributes = fields + containment ends (named
 * `contains`/`containedBy`), Properties = getters, Methods = the constructor (classes only) + every other method.
 * Every difference is NAMED `<Class>.<member>: …` so a seed reds by member name.
 */
class SectionOracle {
  constructor() {}
  init(): this {
    return this;
  }
  expected(c: ClassModel): Record<string, string[]> {
    const ends = c.relationships.filter((r) => (r.kind === 'contains' || r.kind === 'containedBy') && r.name !== '').map((r) => r.name);
    return {
      Attributes: [...c.attributes.map((a) => a.name), ...ends],
      Properties: c.methods.filter((m) => m.isGetter).map((m) => m.name),
      Methods: [...(c.isInterface ? [] : ['constructor']), ...c.methods.filter((m) => !m.isGetter).map((m) => m.name)],
    };
  }
  differences(c: ClassModel, puml: string): string[] {
    const box = new BoxSections().init(puml);
    const out: string[] = [];
    if (box.headers.join('|') !== 'Attributes|Properties|Methods') out.push(`${c.name}: headers [${box.headers.join(', ')}], expected [Attributes, Properties, Methods]`);
    const expected = this.expected(c);
    const actual = box.members;
    const getters = expected['Properties'] ?? [];
    for (const section of ['Attributes', 'Properties', 'Methods']) {
      const want = [...(expected[section] ?? [])];
      for (const name of actual[section] ?? []) {
        const k = want.indexOf(name);
        if (k >= 0) want.splice(k, 1);
        else out.push(section === 'Methods' && getters.includes(name) ? `${c.name}.${name}: getter in Methods` : `${c.name}.${name}: in ${section}, not a ${section} member of the model`);
      }
      for (const name of want) out.push(`${c.name}.${name}: missing from ${section}`);
    }
    return out;
  }
}

describe('M2PlantUmlClass U2 — headed sections (plan 2026-10-13 ruling 3, Q2: all three headers always)', () => {
  it('every class and interface box has Attributes / Properties / Methods, in order, each member in exactly its section', () => {
    const catalog = new M1Catalog().init();
    const classes = catalog.classes();
    const m1s = new M2PlantUmlClass().init().createExisting(catalog);
    const oracle = new SectionOracle().init();
    expect(m1s.length, 'boxes rendered').toBe(classes.length);
    const diffs = m1s.flatMap((m1, i) => {
      const c = classes[i];
      return c === undefined ? [`box ${i}: no model`] : oracle.differences(c, m1.toSource());
    });
    expect(diffs.join('\n'), 'every NAMED section difference (empty = green)').toBe('');
  });

  it('every header is present even when its section is empty (Q2), and an interface box carries its attributes', () => {
    const probe = new ClassModel().init({
      name: 'ProbeInterface',
      isInterface: true,
      attributes: [new AttributeModel().init({ name: 'probe', type: 'string', initializer: "''" } as never)],
    } as never);
    const puml = new M2PlantUmlClass().init().sourceOf(probe);
    const box = new BoxSections().init(puml);
    expect(box.headers).toEqual(['Attributes', 'Properties', 'Methods']);
    expect(box.members).toEqual({ Attributes: ['probe'], Properties: [], Methods: [] });
    expect(puml).toContain('interface ProbeInterface');
  });

  it('is FAILABLE by member name: a getter seeded into Methods is RED naming that getter', () => {
    const catalog = new M1Catalog().init();
    const classes = catalog.classes();
    const k = classes.findIndex((c) => !c.isInterface && c.methods.some((m) => m.isGetter));
    const c = classes[k];
    const getter = c?.methods.find((m) => m.isGetter);
    if (c === undefined || getter === undefined) throw new Error('U2 seed: no catalogued class with a getter — the seed would be vacuous');
    const puml = new M2PlantUmlClass().init().sourceOf(c);
    const lines = puml.split('\n');
    const from = lines.findIndex((l, i) => i > lines.indexOf('  == Properties ==') && new BoxSections().init(`== S ==\n${l}`).members['S']?.[0] === getter.name);
    expect(from, 'the getter line in the clean box').toBeGreaterThan(0);
    const [moved] = lines.splice(from, 1);
    lines.splice(lines.indexOf('  == Methods ==') + 1, 0, moved ?? '');
    expect(new SectionOracle().init().differences(c, lines.join('\n')).join('\n')).toBe(`${c.name}.${getter.name}: missing from Properties\n${c.name}.${getter.name}: getter in Methods`);
  });
});
