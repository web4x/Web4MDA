import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Graph } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/src/ts/EAM/layer2/M1Graph.js';
import { PlantUmlServer } from '../../../Components/com/ceruleanCircle/Web4MDA/PlantUmlServer/latest/src/ts/EAM/layer2/PlantUmlServer.js';
import { Generated } from '../../Generated.js';

describe('M1Graph.focus — the interfaces relevant for Web4MDA (Tron): a FILTER on the model, generated into the Package src/puml/Web4MDA-interfaces.puml', () => {
  const gen = new Generated().init(); // eamd-ucp AC5: every generated path is ASKED of the layout
  const graph = M1Graph.interfacesOfWeb4MDA();
  const puml = graph.toSource();

  it('is the closure of Web4MDA plus the interface family: exactly 12 nodes, 15 edges, from the model (Tree = TreeNode, Container retired; File a Tree leaf; UcpUnit extends File; Process = the layer-4 marker, spec 12 inc 3)', () => {
    expect(graph.name).toBe('Web4MDA-interfaces');
    expect(graph.classes.map((c) => c.name)).toEqual(['Component', 'Displayable', 'File', 'Folder', 'Interface', 'Process', 'Tree', 'UcpComponent', 'UcpUnit', 'Unit', 'View', 'Web4MDA']);
    expect(graph.edges.map((e) => e.name).sort()).toEqual(
      [
        'Component extends Tree',
        'Displayable extends Interface',
        'File extends Tree',
        'Folder extends File',
        'Process extends Interface',
        'Tree extends Interface',
        'UcpComponent extends UcpUnit',
        'UcpComponent implements Displayable',
        'UcpComponent implements Component',
        'UcpComponent implements Folder',
        'UcpUnit extends File',
        'UcpUnit implements Unit',
        'Unit extends Interface',
        'View extends Interface',
        'Web4MDA extends UcpComponent',
      ].sort(),
    );
    const catalog = new M1Catalog().init();
    for (const c of graph.classes) expect(catalog.classes().find((m) => m.name === c.name)?.uuid, c.name).toBe(c.uuid);
  });

  it('draws it: interfaces stereotyped, generics kept, the two implements/extends families, no machinery, no models', () => {
    expect(puml).toContain('title Web4MDA-interfaces: 12 modelled classes, 15 edges');
    expect(puml).toContain('interface Tree<C');
    expect(puml).not.toContain('Container');
    expect(puml).toContain('abstract class Interface');
    expect(puml).toContain('abstract class UcpComponent');
    expect(puml).toContain('class Web4MDA');
    expect(puml).toContain('UcpComponent <|-- Web4MDA');
    expect(puml).toContain('Tree <|-- Component');
    expect(puml).toContain('Tree <|-- File');
    expect(puml).toContain('File <|-- UcpUnit');
    expect(puml).toContain('File <|-- Folder');
    expect(puml).toContain('Interface <|-- Tree');
    for (const i of ['Displayable', 'Component']) expect(puml).toContain(`${i} <|.. UcpComponent`);
    expect(puml).toContain('Unit <|.. UcpUnit');
    expect(puml).toContain('UcpUnit <|-- UcpComponent');
    for (const absent of ['Model', 'ItemModel', 'Web4MDAModel', 'Package', 'DefaultFile', 'DefaultFolder', 'M3Class', 'PlantUmlServer']) expect(puml).not.toContain(`class ${absent}\n`);
  });

  it('the committed layout puml Web4MDA-interfaces.puml IS what the model renders; the full graph is untouched and separate', () => {
    expect(readFileSync(gen.packageFile('Web4MDA-interfaces.puml', 'src', 'puml'), 'utf8')).toBe(puml);
    expect(readFileSync(gen.packageFile('Web4MDA-graph.puml', 'src', 'puml'), 'utf8')).toBe(new M1Graph().init().fromModel().toSource());
    expect(readFileSync(gen.packageFile('Web4MDA-graph.puml', 'src', 'puml'), 'utf8')).not.toBe(puml);
  });

  it('the committed svg is a real rendering (skipped visibly without a PlantUML server)', async (ctx) => {
    if (!(await new PlantUmlServer().init().isReachable())) ctx.skip();
    const svg = readFileSync(gen.packageFile('Web4MDA-interfaces.svg', 'src', 'svg'), 'utf8');
    expect(svg).toMatch(/^<svg /);
    expect(svg).not.toContain('Welcome to PlantUML');
    for (const c of graph.classes) expect(svg, c.name).toContain(c.name); // every node, derived from the graph
  });

  it('is failable: focusing elsewhere or dropping an implements changes the closure', () => {
    const named = new (class extends M1Graph {})();
    const other = named.init().fromModel().focus('Package');
    expect(other.classes.map((c) => c.name)).toContain('Package');
    expect(other.classes.map((c) => c.name)).not.toContain('Web4MDA');
    const seeded = M1Graph.interfacesOfWeb4MDA();
    const ucp = seeded.classes.find((c) => c.name === 'UcpComponent');
    if (ucp !== undefined) ucp.relationships = ucp.relationships.filter((r) => !(r.kind === 'realization' && r.target === 'Component'));
    expect(seeded.edges.map((e) => e.name)).not.toContain('UcpComponent implements Component');
    expect(seeded.toSource()).not.toBe(puml);
  });

  it('is failable: a dropped NODE removes it and its edge from the focused rendering (seed -> RED)', () => {
    const seeded = M1Graph.interfacesOfWeb4MDA();
    (seeded as unknown as { nodes: unknown[] }).nodes = seeded.classes.filter((c) => c.name !== 'View');
    expect(seeded.edges.map((e) => e.name)).not.toContain('View extends Interface'); // its edge is gone with it
    expect(seeded.toSource()).not.toContain('interface View'); // node gone from the rendering
    expect(seeded.toSource()).not.toBe(puml); // drift from truth
  });

  it('is failable: a dropped EXTENDS edge with the node KEPT no longer renders (seed -> RED)', () => {
    const seeded = M1Graph.interfacesOfWeb4MDA();
    const web4mda = seeded.classes.find((c) => c.name === 'Web4MDA');
    expect(web4mda?.superclass).toBe('UcpComponent<Web4MDAModel>'); // ground truth
    if (web4mda !== undefined) web4mda.relationships = web4mda.relationships.filter((r) => r.kind !== 'generalization'); // drop the generalization (extends edge), keep the node
    expect(seeded.edges.map((e) => e.name)).not.toContain('Web4MDA extends UcpComponent');
    expect(seeded.toSource()).toContain('class Web4MDA'); // node still present
    expect(seeded.toSource()).not.toContain('UcpComponent <|-- Web4MDA'); // its extends edge is gone -> RED
    expect(seeded.toSource()).not.toBe(puml);
  });

  it('is failable: committed-vs-model DRIFT is detected (seed -> RED)', () => {
    const committed = readFileSync(gen.packageFile('Web4MDA-interfaces.puml', 'src', 'puml'), 'utf8');
    expect(committed).toBe(puml); // reproduce holds on the real committed file
    const drifted = committed.replace('class Web4MDA\n', 'class Web4MDA_DRIFT\n');
    expect(drifted).not.toBe(committed); // the seed changed something
    expect(drifted).not.toBe(puml); // a committed artifact drifting from the model render -> RED
  });

  it('is failable: the focus FILTER is real — machinery/models in the full model are EXCLUDED from the focus (not vacuous)', () => {
    const full = new M1Graph().init().fromModel().classes.map((c) => c.name);
    const focused = graph.classes.map((c) => c.name);
    for (const machinery of ['Model', 'ItemModel', 'Web4MDAModel', 'Package']) {
      expect(full, machinery).toContain(machinery); // present in the full model graph
      expect(focused, machinery).not.toContain(machinery); // filtered OUT of the focus -> a no-op focus would fail here
    }
  });
});
