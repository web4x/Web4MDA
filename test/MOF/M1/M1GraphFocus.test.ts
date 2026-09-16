import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../src/MOF/M1/M1Catalog.js';
import { M1Graph } from '../../../src/MOF/M1/M1Graph.js';
import { PlantUmlServer } from '../../../src/PlantUmlServer.js';

describe('M1Graph.focus — the interfaces relevant for Web4MDA (Tron): a FILTER on the model, generated into gen/puml/Web4MDA-interfaces.puml', () => {
  const graph = M1Graph.interfacesOfWeb4MDA();
  const puml = graph.toSource();

  it('is the closure of Web4MDA plus the interface family: exactly 9 nodes, 10 edges, from the model', () => {
    expect(graph.name).toBe('Web4MDA-interfaces');
    expect(graph.classes.map((c) => c.name)).toEqual(['Component', 'Container', 'Displayable', 'Interface', 'Tree', 'UcpComponent', 'Unit', 'View', 'Web4MDA']);
    expect(graph.edges.map((e) => e.name).sort()).toEqual(
      [
        'Component extends Container<Unit>',
        'Container extends Interface',
        'Displayable extends Interface',
        'Tree extends Container<Tree>',
        'UcpComponent implements Displayable',
        'UcpComponent implements Component',
        'UcpComponent implements Unit',
        'Unit extends Interface',
        'View extends Interface',
        'Web4MDA extends UcpComponent',
      ].sort(),
    );
    const catalog = new M1Catalog().init();
    for (const c of graph.classes) expect(catalog.classes().find((m) => m.name === c.name)?.uuid, c.name).toBe(c.uuid);
  });

  it('draws it: interfaces stereotyped, generics kept, the two implements/extends families, no machinery, no models', () => {
    expect(puml).toContain('title Web4MDA-interfaces: 9 modelled classes, 10 edges');
    expect(puml).toContain('interface Container<T>');
    expect(puml).toContain('abstract class Interface');
    expect(puml).toContain('abstract class UcpComponent');
    expect(puml).toContain('class Web4MDA');
    expect(puml).toContain('UcpComponent <|-- Web4MDA');
    expect(puml).toContain('Container <|-- Component');
    expect(puml).toContain('Container <|-- Tree');
    for (const i of ['Displayable', 'Component', 'Unit']) expect(puml).toContain(`${i} <|.. UcpComponent`);
    for (const absent of ['Model', 'ItemModel', 'Web4MDAModel', 'Package', 'M3Class', 'PlantUmlServer']) expect(puml).not.toContain(`class ${absent}\n`);
  });

  it('the committed gen/puml/Web4MDA-interfaces.puml IS what the model renders; the full graph is untouched and separate', () => {
    expect(readFileSync('gen/puml/Web4MDA-interfaces.puml', 'utf8')).toBe(puml);
    expect(readFileSync('gen/puml/Web4MDA.puml', 'utf8')).toBe(new M1Graph().init().fromModel().toSource());
    expect(readFileSync('gen/puml/Web4MDA.puml', 'utf8')).not.toBe(puml);
  });

  it('the committed svg is a real rendering (skipped visibly without a PlantUML server)', async (ctx) => {
    if (!(await new PlantUmlServer().init().isReachable())) ctx.skip();
    const svg = readFileSync('gen/svg/Web4MDA-interfaces.svg', 'utf8');
    expect(svg).toMatch(/^<svg /);
    expect(svg).not.toContain('Welcome to PlantUML');
    for (const name of ['Web4MDA', 'UcpComponent', 'Container', 'View']) expect(svg).toContain(name);
  });

  it('is failable: focusing elsewhere or dropping an implements changes the closure', () => {
    const named = new (class extends M1Graph {})();
    const other = named.init().fromModel().focus('Package');
    expect(other.classes.map((c) => c.name)).toContain('Package');
    expect(other.classes.map((c) => c.name)).not.toContain('Web4MDA');
    const seeded = M1Graph.interfacesOfWeb4MDA();
    const ucp = seeded.classes.find((c) => c.name === 'UcpComponent');
    if (ucp !== undefined) ucp.interfaces = ucp.interfaces.filter((i) => i !== 'Unit');
    expect(seeded.edges.map((e) => e.name)).not.toContain('UcpComponent implements Unit');
    expect(seeded.toSource()).not.toBe(puml);
  });
});
