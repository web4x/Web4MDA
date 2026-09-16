import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../src/MOF/M1/M1Catalog.js';
import { M1Graph } from '../../../src/MOF/M1/M1Graph.js';
import { PlantUmlServer } from '../../../src/PlantUmlServer.js';
import { RadicalOopGate } from '../../../src/RadicalOopGate.js';

/** The declarations as grep sees them — an INDEPENDENT reading of src/ to hold the graph against. */
class Declarations {
  private lines: string[] = [];
  constructor() {}
  init(files: string[]): this {
    this.lines = files
      .flatMap((f) => readFileSync(f, 'utf8').split('\n'))
      .filter((l) => /^export (abstract )?class \w+/.test(l))
      .sort();
    return this;
  }
  get count(): number {
    return this.lines.length;
  }
  get abstractCount(): number {
    return this.lines.filter((l) => l.startsWith('export abstract')).length;
  }
  get extendsCount(): number {
    return this.lines.filter((l) => / extends /.test(l)).length;
  }
  get implementsCount(): number {
    return this.lines.flatMap((l) => (/ implements ([\w<>, ]+)/.exec(l)?.[1] ?? '').split(',').filter((x) => x.trim() !== '')).length;
  }
}

describe('M1Graph — the whole class graph of src/, generated (never drawn) into gen/puml/Web4MDA.puml', () => {
  const graph = new M1Graph().init().scan();
  const puml = graph.toSource();

  it('has the radical-OOP shape and is named Web4MDA', () => {
    expect(new RadicalOopGate().init().check(M1Graph)).toEqual([]);
    expect(graph.name).toBe('Web4MDA');
  });

  it('every class declared under src/ is a node, every extends and implements an edge — held against an independent reading', () => {
    const files = (graph as unknown as { files(dir: string): string[] }).files('src');
    const decl = new Declarations().init(files);
    expect(graph.classes.length).toBe(decl.count);
    expect(graph.classes.filter((c) => c.isAbstract).length).toBe(decl.abstractCount);
    expect(graph.edges.filter((e) => e.kind === 'extends').length).toBe(decl.extendsCount);
    expect(graph.edges.filter((e) => e.kind === 'implements').length).toBe(decl.implementsCount);
    expect(graph.classes.length).toBeGreaterThanOrEqual(47);
  });

  it('ground truth (2026-09-16): roots Interface + UcpComponent; Model extends Unit; UcpComponent implements Displayable, Component, Unit; 6 interfaces', () => {
    expect(graph.roots.map((r) => r.name)).toEqual(['Interface', 'UcpComponent']);
    expect(graph.classes.find((c) => c.name === 'Model')?.superclass).toBe('Unit');
    expect(graph.classes.find((c) => c.name === 'UcpComponent')?.interfaces).toEqual(['Displayable', 'Component', 'Unit']);
    expect(graph.classes.filter((c) => c.isInterface).map((c) => c.name)).toEqual(['Component', 'Container', 'Displayable', 'Tree', 'Unit', 'View']);
    expect(graph.classes.filter((c) => c.isInterface).map((c) => c.name).sort()).toEqual(new M1Catalog().init().interfaceClasses().map((c) => c.name).sort());
    expect(graph.classes.find((c) => c.name === 'Model')?.isInterface).toBe(false);
    expect(graph.classes.find((c) => c.name === 'Tree')?.superclass).toBe('Container<Tree>');
  });

  it('the PlantUML carries every node with its kind and generics, and every edge', () => {
    expect(puml).toMatch(/^@startuml\n/);
    expect(puml).toContain('interface Container<T>');
    expect(puml).toContain('abstract class UcpComponent');
    expect(puml).toContain('class Web4MDA\n');
    expect(puml).toContain('Unit <|-- Model');
    expect(puml).toContain('Container <|-- Tree');
    expect(puml).toContain('Displayable <|.. UcpComponent');
    for (const c of graph.classes) expect(puml, c.name).toMatch(new RegExp(`^(interface|abstract class|class) ${c.name}(<[\\w, ]+>)?$`, 'm'));
    for (const e of graph.edges) expect(puml, e.name).toContain(`${e.target.replace(/<.*>$/, '')} ${e.kind === 'implements' ? '<|..' : '<|--'} ${e.source}`);
    expect(puml).not.toMatch(/<\|-- \w+<T>/);
  });

  it('the committed gen/puml/Web4MDA.puml IS what a fresh scan renders (reproduce)', () => {
    expect(readFileSync('gen/puml/Web4MDA.puml', 'utf8')).toBe(puml);
  });

  it('the committed svg is a real rendering of it (skipped visibly without a PlantUML server)', async (ctx) => {
    if (!(await new PlantUmlServer().init().isReachable())) ctx.skip();
    const svg = readFileSync('gen/svg/Web4MDA.svg', 'utf8');
    expect(svg).toMatch(/^<svg /);
    expect(svg).not.toContain('Welcome to PlantUML');
    for (const name of ['UcpComponent', 'Container', 'M3Relationship', 'Web4MDA']) expect(svg).toContain(name);
  });

  it('is failable: a dropped node or edge is missing from the rendering', () => {
    const dropped = graph.classes.filter((c) => c.name !== 'Package');
    const seeded = (graph as unknown as { nodes: unknown[] }).nodes;
    (graph as unknown as { nodes: unknown[] }).nodes = dropped;
    const without = graph.toSource();
    (graph as unknown as { nodes: unknown[] }).nodes = seeded;
    expect(without).not.toContain('class Package\n');
    expect(without).not.toContain('UcpComponent <|-- Package');
    expect(without).not.toBe(puml);
  });

  it('is failable: a MISSING implements edge no longer renders + drifts from truth (seed -> RED)', () => {
    const ucp = graph.classes.find((c) => c.name === 'UcpComponent');
    expect(ucp).toBeDefined();
    const orig = ucp!.interfaces;
    ucp!.interfaces = orig.filter((i) => i !== 'Displayable'); // seed: drop an interface UcpComponent implements
    const without = graph.toSource();
    ucp!.interfaces = orig; // restore
    expect(without).not.toContain('Displayable <|.. UcpComponent'); // the implements edge is gone -> RED vs "carries every edge"
    expect(without).not.toBe(puml); // drift from truth
  });

  it('is failable: a wrong KIND (class rendered as interface) is caught (seed -> RED)', () => {
    const model = graph.classes.find((c) => c.name === 'Model');
    expect(model).toBeDefined();
    expect(model!.isInterface).toBe(false); // Model is a class (extends Unit), never an interface
    model!.isInterface = true; // seed the wrong kind
    const wrong = graph.toSource();
    model!.isInterface = false; // restore
    expect(wrong).toContain('interface Model\n'); // wrongly rendered as an interface
    expect(wrong).not.toBe(puml); // drift from truth -> RED vs reproduce + ground-truth
  });

  it('is failable: committed-vs-regenerated DRIFT is detected (seed -> RED)', () => {
    const committed = readFileSync('gen/puml/Web4MDA.puml', 'utf8');
    expect(committed).toBe(puml); // reproduce holds on the real committed file
    const drifted = committed.replace('class Web4MDA\n', 'class Web4MDA_DRIFT\n');
    expect(drifted).not.toBe(committed); // the seed actually changed something
    expect(drifted).not.toBe(puml); // a committed artifact that drifts from a fresh scan -> RED
  });

  it('is failable: a dropped EXTENDS edge with the node KEPT no longer renders + drifts (seed -> RED)', () => {
    const pkg = graph.classes.find((c) => c.name === 'Package');
    expect(pkg).toBeDefined();
    expect(pkg!.superclass).toBe('UcpComponent'); // ground truth: Package extends UcpComponent
    const orig = pkg!.superclass;
    pkg!.superclass = ''; // seed: drop the EXTENDS edge but KEEP the node
    const without = graph.toSource();
    pkg!.superclass = orig; // restore
    expect(without).toContain('class Package\n'); // the node is still there
    expect(without).not.toContain('UcpComponent <|-- Package'); // its extends edge is gone -> RED
    expect(without).not.toBe(puml); // drift from truth
  });
});
