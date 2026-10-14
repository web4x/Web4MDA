import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2PlantUmlClass } from '../src/ts/EAM/layer2/M2PlantUmlClass.js';
import { RadicalOopGate } from '../../../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { CatalogOracle } from '../../../../../latest/test/CatalogOracle.js';
import { AttributeModel } from '../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { TrackedTree } from '../../../../../latest/test/TrackedTree.js';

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
    expect(ucp).toContain('  #model: Partial<M>'); // spec/puml.md rule 1: type notation only
    expect(ucp).not.toContain('= {}');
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
 * Rule-2 oracle (spec/puml.md; was U2 ruling 3), DERIVED from the MODEL, never from the output: Attributes = fields,
 * Properties = getters, Relationships = the `0..1` ends and Collections = the `0..n` ends (named `contains`/`containedBy`
 * units; many = multiplicity ending in `n`), Methods = the constructor (classes only) + every other method.
 * Every difference is NAMED `<Class>.<member>: …` so a seed reds by member name.
 */
class SectionOracle {
  /** spec/puml.md rule 2: the five headers, in this order, always. */
  static readonly SECTIONS = ['Attributes', 'Properties', 'Relationships', 'Collections', 'Methods'];

  constructor() {}
  init(): this {
    return this;
  }
  expected(c: ClassModel): Record<string, string[]> {
    const ends = c.relationships.filter((r) => (r.kind === 'contains' || r.kind === 'containedBy') && r.name !== '');
    return {
      Attributes: c.attributes.map((a) => a.name),
      Properties: c.methods.filter((m) => m.isGetter).map((m) => m.name),
      Relationships: ends.filter((r) => !r.multiplicity.endsWith('n')).map((r) => r.name),
      Collections: ends.filter((r) => r.multiplicity.endsWith('n')).map((r) => r.name),
      Methods: [...(c.isInterface ? [] : ['constructor']), ...c.methods.filter((m) => !m.isGetter).map((m) => m.name)],
    };
  }
  differences(c: ClassModel, puml: string): string[] {
    const box = new BoxSections().init(puml);
    const out: string[] = [];
    if (box.headers.join('|') !== SectionOracle.SECTIONS.join('|')) out.push(`${c.name}: headers [${box.headers.join(', ')}], expected [${SectionOracle.SECTIONS.join(', ')}]`);
    const expected = this.expected(c);
    const actual = box.members;
    const getters = expected['Properties'] ?? [];
    for (const section of SectionOracle.SECTIONS) {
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

describe('M2PlantUmlClass rule 2 / AC P2 — headed sections (spec/puml.md; was U2): all five headers always', () => {
  it('every class and interface box has Attributes / Properties / Relationships / Collections / Methods, in order, each member in exactly its section', () => {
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
    expect(box.headers).toEqual(SectionOracle.SECTIONS);
    expect(box.members).toEqual({ Attributes: ['probe'], Properties: [], Relationships: [], Collections: [], Methods: [] });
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

/** The class / interface boxes of ONE committed `.puml` (a graph or component file holds many). An M0 `object` box is instance DATA, not members. */
class PumlBoxes {
  private text = '';
  constructor() {}
  init(puml: string): this {
    this.text = puml;
    return this;
  }
  get boxes(): Array<{ name: string; lines: string[] }> {
    const out: Array<{ name: string; lines: string[] }> = [];
    let open: { name: string; lines: string[] } | null = null;
    for (const line of this.text.split('\n')) {
      const head = /^\s*(?:abstract class|class|interface)\s+([\w$]+)[^{]*\{\s*$/.exec(line);
      if (open === null && head !== null) open = { name: head[1] ?? '', lines: [] };
      else if (open !== null && line.trim() === '}') {
        out.push(open);
        open = null;
      } else if (open !== null) open.lines.push(line);
    }
    return out;
  }
  /** AC P1: every member line carrying `=` — NAMED `<file>: <Box>.<member>` (a `== X ==` header is not a member). */
  initializers(file: string): string[] {
    return this.boxes.flatMap((b) => b.lines.filter((l) => !/^\s*==/.test(l) && /(?<![=<>!])=(?![=>])/.test(l)).map((l) => `${file}: ${b.name}.${new BoxSections().init(`== S ==\n${l}`).members['S']?.[0] ?? l.trim()}`));
  }
}

/** AC P4: a LEFT edge says `uses`, a RIGHT edge `usedBy` (spec/puml.md rule 4). */
const labelled = (edge: string): boolean => (edge.includes(' -left-> ') ? / : uses$/.test(edge) : / : usedBy$/.test(edge));
/** Every COMMITTED diagram of a kind, derived from git (TrackedTree), never a list. */
const committed = (suffix: string): string[] => new TrackedTree().init().list('*.puml').filter((f) => f.endsWith(suffix));

describe('M2PlantUmlClass R1 — type notation only (rule 1 / P1), five headers in every committed box (P2), uses/usedBy (rule 4 / P4)', () => {
  it('P1 — no member line of ANY committed .puml carries `=`; derived over every committed .puml, NAMED by file: Box.member', () => {
    const files = committed('.puml');
    expect(files.length, 'the derived .puml list').toBeGreaterThan(50);
    let members = 0;
    const findings = files.flatMap((f) => {
      const puml = new PumlBoxes().init(readFileSync(f, 'utf8'));
      members += puml.boxes.reduce((n, b) => n + b.lines.length, 0);
      return puml.initializers(f);
    });
    expect(members, 'member lines scanned (non-vacuous)').toBeGreaterThan(500);
    expect(findings).toEqual([]);
  });

  it('P1 is FAILABLE — an initializer seeded back into ONE attribute line is RED by Box.member; an M0 object field is not a member', () => {
    const box = '@startuml\nclass ThinglishGrammar {\n  == Attributes ==\n  +ebnf: string\n  == Properties ==\n  == Relationships ==\n  == Collections ==\n  == Methods ==\n  +constructor()\n}\n@enduml\n';
    expect(new PumlBoxes().init(box).initializers('Seed.puml')).toEqual([]);
    expect(new PumlBoxes().init(box.replace('+ebnf: string', '+ebnf: string = `grammar`')).initializers('Seed.puml')).toEqual(['Seed.puml: ThinglishGrammar.ebnf']);
    expect(new PumlBoxes().init('object "x : Unit" as o1 {\n  name = x\n}\n').initializers('M0.puml')).toEqual([]);
  });

  it('P2 — every class / interface box of EVERY committed .puml carries the five headers, in order; NAMED by file: Box', () => {
    let boxes = 0;
    const findings = committed('.puml').flatMap((f) =>
      new PumlBoxes()
        .init(readFileSync(f, 'utf8'))
        .boxes.filter((b) => (boxes++, new BoxSections().init(b.lines.join('\n')).headers.join('|') !== SectionOracle.SECTIONS.join('|')))
        .map((b) => `${f}: ${b.name}`),
    );
    expect(boxes, 'boxes scanned (non-vacuous)').toBeGreaterThan(100);
    expect(findings).toEqual([]);
  });

  it('P2 is FAILABLE — an end seeded under Attributes is RED naming that end', () => {
    const c = new M1Catalog().init().classes().find((x) => x.relationships.some((r) => r.kind === 'contains' && r.name !== '' && !r.multiplicity.endsWith('n')));
    const end = c?.relationships.find((r) => r.kind === 'contains' && r.name !== '' && !r.multiplicity.endsWith('n'));
    if (c === undefined || end === undefined) throw new Error('P2 seed: no catalogued class with a 0..1 end — the seed would be vacuous');
    const lines = new M2PlantUmlClass().init().sourceOf(c).split('\n');
    const from = lines.findIndex((l) => l.startsWith(`  +${end.name}: `));
    const [moved] = lines.splice(from, 1);
    lines.splice(lines.indexOf('  == Attributes ==') + 1, 0, moved ?? '');
    expect(new SectionOracle().init().differences(c, lines.join('\n'))).toEqual([`${c.name}.${end.name}: in Attributes, not a Attributes member of the model`, `${c.name}.${end.name}: missing from Relationships`]);
  });

  it('P4 — every LEFT edge of every committed .component.puml says `uses`, every RIGHT edge `usedBy`; NAMED by component', () => {
    const files = committed('.component.puml');
    expect(files.length, 'one component diagram per component').toBeGreaterThan(50);
    const edges = files.flatMap((f) => readFileSync(f, 'utf8').split('\n').filter((l) => / -left-> | <-right- /.test(l)).map((l) => ({ f, l: l.trim() })));
    expect(edges.length, 'LEFT/RIGHT edges scanned (non-vacuous)').toBeGreaterThan(50);
    expect(edges.filter((e) => !labelled(e.l)).map((e) => `${e.f}: ${e.l}`)).toEqual([]);
  });

  it('P4 is FAILABLE — a stripped label is RED; componentSource labels both sides', () => {
    expect(labelled('M2PlantUmlClass -left-> M1Class')).toBe(false);
    expect(labelled('M2PlantUmlClass <-right- M1Graph : uses')).toBe(false); // the WRONG label is RED too
    const c = new M1Catalog().init().classes()[0] as ClassModel;
    const edges = new M2PlantUmlClass().init().componentSource(c, {}, [], [c], [c], []).split('\n').filter((l) => / -left-> | <-right- /.test(l));
    expect(edges.map(labelled)).toEqual([true, true]);
  });

  it('ThinglishGrammar (the defect that started rule 1) — ONE line per member + the five headers, and it shows `ebnf: string`', () => {
    const c = new M1Catalog().init().classNamed('ThinglishGrammar');
    const box = new PumlBoxes().init(new M2PlantUmlClass().init().sourceOf(c)).boxes[0]?.lines ?? [];
    const members = Object.values(new SectionOracle().init().expected(c)).reduce((n, xs) => n + xs.length, 0);
    expect(box.length, box.join('\n')).toBe(members + SectionOracle.SECTIONS.length);
    expect(box.filter((l) => /^\s*[-+#~]?(\{\w+\} )*ebnf: string$/.test(l)).length, box.join('\n')).toBe(1);
  });
});

/**
 * spec/puml.md rule 3 / AC P3 (R2): every relationship END whose target box is in the diagram is ALSO a line, the role name and
 * multiplicity at the FAR end; a containment (`contains`) end as composition. ORACLE = the MODEL (catalog ends, kind + multiplicity),
 * never the renderer: for every committed .puml, each shown node's ends to shown targets must appear as EXACTLY ONE such line.
 */
class EndLines {
  private byName = new Map<string, ClassModel>();
  constructor() {}
  init(classes: ClassModel[]): this {
    this.byName = new Map(classes.map((c) => [c.name, c]));
    return this;
  }
  /** Every node a diagram SHOWS: a box (`class X {`) or a graph node (`class X`), by name. */
  shown(puml: string): Set<string> {
    return new Set([...puml.matchAll(/^\s*(?:abstract class|class|interface)\s+([\w$]+)/gm)].map((m) => m[1] ?? ''));
  }
  /** The line each in-diagram end must have, from the MODEL. */
  expected(puml: string): Array<{ end: string; line: string }> {
    const shown = this.shown(puml);
    return [...shown].flatMap((name) => {
      const c = this.byName.get(name);
      if (c === undefined) return []; // a placed / unmodelled node has no ends to draw
      return c.relationships
        .filter((r) => (r.kind === 'contains' || r.kind === 'containedBy') && r.name !== '' && shown.has(r.target.replace(/<.*>$/, '')))
        .map((r) => ({ end: `${c.name}.${r.name}`, line: `${c.name} ${r.kind === 'contains' ? '*--' : '-->'} "${r.name} ${r.multiplicity}" ${r.target.replace(/<.*>$/, '')}` }));
    });
  }
  /** Every in-diagram end NOT drawn as exactly one line — NAMED `<file>: <Class>.<end>`. */
  findings(file: string, puml: string): string[] {
    const lines = puml.split('\n').map((l) => l.trim());
    return this.expected(puml).filter((e) => lines.filter((l) => l === e.line).length !== 1).map((e) => `${file}: ${e.end}`);
  }
}

describe('M2PlantUmlClass R2 — relationship LINES, role + multiplicity at the far end (spec/puml.md rule 3, AC P3)', () => {
  it('P3 — in every committed .puml each end whose target is shown is EXACTLY ONE labelled line; NAMED by file: Class.end', () => {
    const lines = new EndLines().init(new M1Catalog().init().classes());
    const files = committed('.puml');
    const drawn = files.reduce((n, f) => n + lines.expected(readFileSync(f, 'utf8')).length, 0);
    expect(drawn, 'in-diagram ends across the committed diagrams (non-vacuous)').toBeGreaterThan(5);
    expect(files.flatMap((f) => lines.findings(f, readFileSync(f, 'utf8')))).toEqual([]);
  });

  it('P3 is FAILABLE — dropping one end line is RED by Class.end; the renderer draws a self end as a line', () => {
    const catalog = new M1Catalog().init();
    const c = catalog.classes().find((x) => x.relationships.some((r) => (r.kind === 'contains' || r.kind === 'containedBy') && r.name !== '' && r.target.replace(/<.*>$/, '') === x.name));
    if (c === undefined) throw new Error('P3 seed: no catalogued class with a SELF end (Tree parent: Tree) — the seed would be vacuous');
    const lines = new EndLines().init(catalog.classes());
    const puml = new M2PlantUmlClass().init().sourceOf(c);
    const want = lines.expected(puml);
    expect(want.length, 'the self ends of the seed class').toBeGreaterThan(0);
    expect(lines.findings('Seed.puml', puml)).toEqual([]);
    const first = want[0];
    if (first === undefined) throw new Error('unreachable');
    expect(lines.findings('Seed.puml', puml.replace(`${first.line}\n`, ''))).toEqual([`Seed.puml: ${first.end}`]);
  });
});
