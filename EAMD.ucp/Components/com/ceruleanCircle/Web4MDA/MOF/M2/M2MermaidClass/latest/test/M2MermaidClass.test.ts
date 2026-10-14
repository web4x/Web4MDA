import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2MermaidClass } from '../src/ts/EAM/layer2/M2MermaidClass.js';
import { RadicalOopGate } from '../../../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { CatalogOracle } from '../../../../../latest/test/CatalogOracle.js';
import type { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';

describe('M2MermaidClass', () => {
  it('has the radical-OOP shape (spec §3)', () => {
    expect(new RadicalOopGate().init().check(M2MermaidClass)).toEqual([]);
    const m2 = new M2MermaidClass().init();
    expect(m2.language).toBe('Mermaid');
    expect(m2.extension).toBe('mmd');
  });

  it('renders every existing M1 class as a Mermaid classDiagram carrying its uuid', () => {
    const catalog = new M1Catalog().init();
    const m1s = new M2MermaidClass().init().createExisting(catalog);
    expect(new CatalogOracle().init().differences(m1s.map((c) => c.name)), 'renderer output vs the catalog').toEqual([]);
    for (const [i, m1] of m1s.entries()) {
      const mmd = m1.toSource();
      expect(mmd, m1.name).toMatch(/^classDiagram\n/);
      expect(mmd, m1.name).toContain(catalog.classes()[i]?.uuid ?? 'no-uuid');
      expect(mmd, m1.name).toMatch(new RegExp(`  class ${m1.name}(~[\\w, ]+~)? \\{`));
    }
  });

  it('carries abstract, inheritance, visibility, static and getters in Mermaid syntax', () => {
    const catalog = new M1Catalog().init();
    const m2 = new M2MermaidClass().init();
    const typed = m2.create(catalog.classNamed('ModelUnit')).toSource();
    expect(typed).toContain('    <<abstract>>');
    expect(typed).toContain('  Model <|-- ModelUnit');
    const ucp = m2.create(catalog.classNamed('UcpUnit')).toSource();
    expect(ucp).toContain('    #Partial~M~ model');
    expect(ucp).toContain('    +init(json) this');
    expect(ucp).toContain('    +isInitialized boolean');
    expect(ucp).toContain('    #defaults() Init<M>');
    expect(ucp).toContain('  Unit <|.. UcpUnit');
    const component = m2.create(catalog.classNamed('UcpComponent')).toSource();
    expect(component).toContain('  Displayable <|.. UcpComponent');
    expect(component).toContain('  Component <|.. UcpComponent');
    expect(component).toContain('  UcpUnit <|-- UcpComponent');
    const displayable = m2.create(catalog.classNamed('Displayable')).toSource();
    expect(displayable).toContain('    <<interface>>');
    expect(displayable).toContain('    +displayName* string');
    expect(displayable).toContain('  Interface <|-- Displayable');
    expect(displayable).not.toContain('constructor');
    const web4mda = m2.create(catalog.classNamed('Web4MDA')).toSource();
    expect(web4mda).toContain('  UcpComponent <|-- Web4MDA');
    expect(web4mda).toContain('    +start(argv, entry)$ boolean');
    expect(web4mda).not.toContain('<|..');
  });

  it('derives nothing (no Mermaid renderer on the host; GitHub renders .mmd natively)', async () => {
    const catalog = new M1Catalog().init();
    const m1 = new M2MermaidClass().init().create(catalog.classNamed('Model'));
    expect(await new M2MermaidClass().init().derived(m1, catalog.homeLayout('/nonexistent'))).toEqual([]);
  });

  it('INC-1b: the catalog oracle is FAILABLE — a M2MermaidClass that drops one class is RED (output vs catalog, never output vs itself)', () => {
    class Dropping extends M2MermaidClass {
      override createExisting(catalog: M1Catalog): ReturnType<M2MermaidClass['createExisting']> {
        return super.createExisting(catalog).slice(1);
      }
    }
    const catalog = new M1Catalog().init();
    const produced = new Dropping().init().createExisting(catalog).map((c) => c.name);
    expect(new CatalogOracle().init(catalog).differences(produced)).toEqual([`missing ${catalog.classes()[0]?.name ?? ''}`]);
  });
});

/**
 * spec/puml.md rule-2 PARITY for Mermaid (R1): Mermaid has no section headers, so the five sections are an ORDER — attributes,
 * properties (getters), relationships (0..1 ends), collections (0..n ends), the constructor (a class only), methods — and rule 1
 * holds (no `=` in a member line). The oracle is the MODEL: each member is matched to a line of ITS kind (an attribute is
 * `+Type name`, a getter `+name Type`, a method `+name(…)`, an end `+Target name`), never parsed back from the renderer.
 */
class MermaidOrder {
  constructor() {}
  init(): this {
    return this;
  }
  private kind(re: string): (l: string) => boolean {
    return (l) => new RegExp(re).test(l);
  }
  expected(c: ClassModel): Array<{ name: string; is: (l: string) => boolean }> {
    const v = '^[+\\-#~]';
    const n = (x: string): string => x.replace(/\$/g, '\\$');
    const ends = c.relationships.filter((r) => (r.kind === 'contains' || r.kind === 'containedBy') && r.name !== '');
    return [
      ...c.attributes.map((a) => ({ name: a.name, is: this.kind(`${v}(?:.+ )?${n(a.name)}\\$?$`) })),
      ...c.methods.filter((m) => m.isGetter).map((m) => ({ name: m.name, is: this.kind(`${v}${n(m.name)}[$*]*(?: |$)`) })),
      ...ends.filter((r) => !r.multiplicity.endsWith('n')).map((r) => ({ name: r.name, is: this.kind(`^\\+\\S+ ${n(r.name)}$`) })),
      ...ends.filter((r) => r.multiplicity.endsWith('n')).map((r) => ({ name: r.name, is: this.kind(`^\\+List~.+~ ${n(r.name)}$`) })),
      ...(c.isInterface ? [] : [{ name: 'constructor', is: this.kind('^\\+constructor\\(\\)$') }]),
      ...c.methods.filter((m) => !m.isGetter).map((m) => ({ name: m.name, is: this.kind(`${v}${n(m.name)}\\(`) })),
    ];
  }
  /** Every member missing or out of the rule-2 order, and every member line carrying `=` — NAMED `<Class>.<member>`. */
  findings(c: ClassModel, mmd: string): string[] {
    const lines = mmd.split('\n').filter((l) => /^ {4}[+\-#~]/.test(l)).map((l) => l.trim());
    const out: string[] = [];
    const used = new Set<number>();
    let last = -1;
    for (const m of this.expected(c)) {
      const k = lines.findIndex((l, i) => !used.has(i) && m.is(l));
      if (k < 0) {
        out.push(`${c.name}.${m.name}: missing`);
        continue;
      }
      used.add(k);
      if (k < last) out.push(`${c.name}.${m.name}: out of rule-2 order`);
      last = Math.max(last, k);
    }
    for (const l of lines) if (/(?<![=<>!])=(?![=>])/.test(l)) out.push(`${c.name}: = in ${l}`);
    return out;
  }
}

describe('M2MermaidClass R1 — rule-2 ORDER + rule-1 type notation, parity with PlantUML (spec/puml.md)', () => {
  it('every catalogued class: members in rule-2 order, no `=`; NAMED by Class.member', () => {
    const catalog = new M1Catalog().init();
    const classes = catalog.classes();
    expect(classes.length).toBeGreaterThan(50);
    const mermaid = new M2MermaidClass().init();
    expect(classes.flatMap((c) => new MermaidOrder().init().findings(c, mermaid.sourceOf(c)))).toEqual([]);
  });

  it('is FAILABLE — a getter seeded after the methods is RED by name, an initializer is RED by line', () => {
    const c = new M1Catalog().init().classes().find((x) => !x.isInterface && x.methods.some((m) => m.isGetter) && x.methods.some((m) => !m.isGetter));
    if (c === undefined) throw new Error('parity seed: no class with a getter AND a method — the seed would be vacuous');
    const getter = c.methods.find((m) => m.isGetter)?.name ?? '';
    const order = new MermaidOrder().init();
    const lines = new M2MermaidClass().init().sourceOf(c).split('\n');
    const from = lines.findIndex((l) => order.expected(c).find((m) => m.name === getter)?.is(l.trim()) === true);
    const [moved] = lines.splice(from, 1);
    lines.splice(lines.lastIndexOf('  }'), 0, moved ?? '');
    expect(order.findings(c, lines.join('\n')).some((f) => f.endsWith(': out of rule-2 order'))).toBe(true);
    expect(order.findings(c, `classDiagram\n  class ${c.name} {\n    +string seeded = 'x'\n  }\n`).filter((f) => f.includes('= in'))).toEqual([`${c.name}: = in +string seeded = 'x'`]);
  });
});
