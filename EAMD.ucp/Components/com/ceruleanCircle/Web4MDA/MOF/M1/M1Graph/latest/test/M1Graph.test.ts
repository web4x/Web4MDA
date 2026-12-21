import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { M1Catalog } from '../../../M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Graph } from '../src/ts/EAM/layer2/M1Graph.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';
import { M2TypescriptClass } from '../../../../M2/M2TypescriptClass/latest/src/ts/EAM/layer2/M2TypescriptClass.js';
import { PlantUmlServer } from '../../../../../PlantUmlServer/latest/src/ts/EAM/layer2/PlantUmlServer.js';
import { RadicalOopGate } from '../../../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { CatalogOracle } from '../../../../../latest/test/CatalogOracle.js';
import { Generated } from '../../../../../latest/test/Generated.js';
import { Source } from '../../../../../latest/test/Source.js';
import { Scratch } from '../../../../../latest/test/Scratch.js';

/**
 * The roots ORACLE (oopTester, I4 verdict (b); adopted in I4b): derived INDEPENDENTLY of the catalog and of M1Graph — every model
 * source `model/<X>Definition.ts` in the Package whose text holds no `kind: 'generalization'` fact is a root. The next root is a
 * new Definition, never a hand edit.
 */
class DefinitionRoots {
  private root = '';
  constructor() {}
  init(root: string = decodeURIComponent(new URL('../../../../../', import.meta.url).pathname)): this {
    this.root = root;
    return this;
  }
  names(): string[] {
    return this.files(this.root)
      .filter((f) => !readFileSync(f, 'utf8').includes("kind: 'generalization'"))
      .map((f) => (f.split('/').pop() ?? '').replace(/Definition\.ts$/, ''))
      .sort();
  }
  private files(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      const path = `${dir.replace(/\/$/, '')}/${e.name}`;
      if (e.isDirectory()) return e.name === 'src' || e.name === 'test' || e.name === 'node_modules' ? [] : this.files(path);
      return dir.endsWith('/model') && e.name.endsWith('Definition.ts') ? [path] : [];
    });
  }
}

/** I4c (Tron, DRY): `ClassModel.namespace` is RELATIVE to the package, rooted at 'Web4MDA', never empty. The oracle derives the MOF
 *  level from it by this RULE — never by matching a literal full namespace string, which silently empties on a form change. */
const ROOT = new M1Catalog().init().packageQualifiedName(); // AC9 + rule 7a: the package root is ASKED of the one reader (it reads the folders), never typed

/**
 * The generalization edges the class GRAPH must draw (oopPO ruling 74ec56cb5, precedent flagged to Tron): one per class whose
 * superclass is a CATALOGUED class — the graph is a view OF THE MODEL, so a platform supertype (PlantUmlServerError
 * `extends Error`) is no model unit and gets no node or edge; the fact stays in that class's own diagram header. The
 * catalogued set is DERIVED from the catalog, never a hand list, and never "every superclass string".
 */
const modelGeneralizations = (models: readonly { name: string; superclass: string }[]): number => {
  const catalogued = new Set(models.map((c) => c.name));
  return models.filter((c) => catalogued.has(c.superclass.replace(/<.*>$/, ''))).length;
};
class MofLevel {
  private segments: string[] = [];
  constructor() {}
  init(namespace: string): this {
    const s = namespace.split('.');
    const root = ROOT.split('.');
    if (namespace === root.slice(0, -1).join('.')) {
      this.segments = []; // rule 7a: the PACKAGE's own namespace sits one level above the root it defines — relative '' like the root itself
      return this;
    }
    if (namespace === '' || s.slice(0, root.length).join('.') !== ROOT) throw new Error(`oracle: namespace '${namespace}' is not rooted at '${ROOT}' (I4c)`);
    this.segments = s.slice(root.length);
    return this;
  }
  /** 'M2' for 'Web4MDA.MOF.M2'; '' when the class is not under MOF. */
  get mx(): string {
    return this.segments[0] === 'MOF' ? (this.segments[1] ?? '') : '';
  }
  get isMof(): boolean {
    return this.segments[0] === 'MOF';
  }
}

describe('M1Graph — the class graph of the MODEL, generated top-down into the Package src/puml/Web4MDA-graph.puml (EAMD.ucp layout) (never from a source scan)', () => {
  const gen = new Generated().init(''); // eamd-ucp AC5: every generated path is ASKED of the layout
  const catalog = new M1Catalog().init();
  const graph = new M1Graph().init().fromModel(catalog);
  const puml = graph.toSource();

  it('has the radical-OOP shape, is named Web4MDA, and reads NO source: no fs reading, no parsing in the producer', () => {
    expect(new RadicalOopGate().init().check(M1Graph)).toEqual([]);
    expect(graph.name).toBe('Web4MDA-graph');
    const producer = readFileSync(new Source().init().of('M1Graph'), 'utf8');
    expect(producer).not.toMatch(/readFileSync|readdirSync|parseDeclaration/);
  });

  it('every modelled class is a node and every extends / implements the model declares is an edge — nothing more, nothing less', () => {
    const models = catalog.classes();
    expect(new CatalogOracle().init(catalog).setDifferences(graph.classes.map((c) => c.name)), 'graph nodes vs the catalog').toEqual([]);
    expect(modelGeneralizations(models), 'non-hollow: the model declares catalogued generalizations').toBeGreaterThan(0);
    expect(graph.edges.filter((e) => e.kind === 'generalization').length).toBe(modelGeneralizations(models));
    expect(graph.edges.filter((e) => e.kind === 'realization').length).toBe(models.reduce((n, c) => n + c.interfaces.length, 0));
  });

  it('is failable (oopPO 74ec56cb5): an edge to a CATALOGUED superclass removed -> the generalization count no longer matches (seed -> RED)', () => {
    const models = catalog.classes();
    const names = new Set(models.map((c) => c.name));
    const generalizations = graph.edges.filter((e) => e.kind === 'generalization');
    const seed = generalizations.findIndex((e) => names.has(e.target.replace(/<.*>$/, '')));
    expect(seed, 'an edge to a catalogued superclass exists to remove').toBeGreaterThanOrEqual(0);
    const dropped = generalizations.filter((_e, i) => i !== seed);
    expect(dropped.length).not.toBe(modelGeneralizations(models)); // the seeded graph is RED against the oracle
    expect(generalizations.length).toBe(modelGeneralizations(models)); // the real graph is GREEN
  });

  it('the roots oracle is failable: a NEW Definition with no generalization fact is a new root; a subclass and a file under src/ are not (seed -> SEEN)', () => {
    const dir = new Scratch().at(import.meta.url).fixture('web4mda-roots');
    try {
      for (const d of ['A/latest/model', 'B/latest/model', 'C/latest/src/model']) mkdirSync(`${dir}/${d}`, { recursive: true });
      writeFileSync(`${dir}/A/latest/model/SeedRootDefinition.ts`, "name: 'SeedRoot',\n");
      writeFileSync(`${dir}/B/latest/model/SeedChildDefinition.ts`, "name: 'SeedChild',\nkind: 'generalization',\n");
      writeFileSync(`${dir}/C/latest/src/model/SeedHiddenDefinition.ts`, "name: 'SeedHidden',\n");
      expect(new DefinitionRoots().init(dir).names()).toEqual(['SeedRoot']);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('ground truth (2026-09-30, model): root Interface — UcpUnit extends File extends Tree; Unit <|-- Model; UcpUnit implements Unit, UcpComponent adds Displayable, Component, Folder; Container retired; 8 interfaces (Process, the layer-4 marker, spec 12 inc 3)', () => {
    const derived = new DefinitionRoots().init().names(); // the DERIVED oracle (I4 verdict (b)) — no hand list: a new root is a new Definition
    expect(derived.length).toBeGreaterThan(0);
    expect(derived).toContain('Interface'); // the ground-truth root of the type family
    expect(graph.roots.map((r) => r.name).sort()).toEqual(derived);
    expect(graph.classes.find((c) => c.name === 'UcpUnit')?.interfaces).toEqual(['Unit']);
    expect(graph.classes.find((c) => c.name === 'Folder')?.interfaces).toEqual([]);
    expect(graph.classes.find((c) => c.name === 'UcpUnit')?.superclass).toBe('File');
    expect(graph.classes.find((c) => c.name === 'Folder')?.superclass).toBe('File');
    expect(graph.classes.find((c) => c.name === 'File')?.superclass).toBe('Tree'); // a File is NOT a Unit (Tron 2026-09-30)
    expect(graph.classes.find((c) => c.name === 'DefaultFile')?.superclass).toBe('UcpComponent<FileModel>');
    expect(graph.classes.find((c) => c.name === 'UcpComponent')?.interfaces).toEqual(['Displayable', 'Component', 'Folder']);
    expect(graph.classes.find((c) => c.name === 'Component')?.superclass).toBe('Tree');
    expect(graph.classes.find((c) => c.name === 'Package')?.interfaces).toEqual([]);
    expect(graph.classes.find((c) => c.name === 'Model')?.superclass).toBe('Unit');

    expect(graph.classes.filter((c) => c.isInterface).map((c) => c.name)).toEqual(['Authority', 'Component', 'Displayable', 'File', 'Folder', 'Process', 'Tree', 'Unit', 'View']);
    expect(graph.classes.find((c) => c.name === 'Model')?.isInterface).toBe(false);
    expect(graph.classes.find((c) => c.name === 'Tree')?.superclass).toBe('Interface');
    expect(graph.classes.find((c) => c.name === 'Container')).toBeUndefined(); // retired into Tree
  });

  it('the model is faithful to its OUTPUT: each modelled class declaration on disk says what the model says (a gate may read the prod surface; the producer may not)', () => {
    const ts = new M2TypescriptClass().init();
    for (const c of graph.classes) {
      const onDisk = ts.parseDeclaration(readFileSync(new Source().init().of(c.name), 'utf8'));
      expect([onDisk.name, onDisk.isAbstract, onDisk.superclass, onDisk.interfaces, onDisk.typeParameters], c.name).toEqual([c.name, c.isAbstract, c.superclass, c.interfaces, c.typeParameters]);
    }
  });

  it('the PlantUML carries every node with its kind and generics, and every edge', () => {
    expect(puml).toMatch(/^@startuml\n/);
    expect(puml).toContain('generated top-down, never from source');
    expect(puml).toContain('interface Tree<C');
    expect(puml).not.toContain('Container');
    expect(puml).toContain('abstract class UcpComponent');
    expect(puml).toContain('class Web4MDA\n');
    expect(puml).toContain('Unit <|-- Model');
    expect(puml).toContain('Tree <|-- File');
    expect(puml).toContain('File <|-- UcpUnit');
    expect(puml).toContain('Interface <|-- Tree');
    expect(puml).toContain('Displayable <|.. UcpComponent');
    for (const c of graph.classes) expect(puml, c.name).toMatch(new RegExp(`^(interface|abstract class|class) ${c.name}(<[\\w, ]+>)?$`, 'm'));
    for (const e of graph.edges) {
      const target = e.target.replace(/<.*>$/, '');
      expect(puml, e.name).toContain(e.kind === 'instanceOf' ? `${e.source} ..> ${target} : <<instanceOf>>` : `${target} ${e.kind === 'realization' ? '<|..' : '<|--'} ${e.source}`);
    }
    expect(puml).not.toMatch(/<\|-- \w+<T>/);
  });

  it('the committed layout puml Web4MDA-graph.puml IS what the model renders (reproduce, model-generated)', () => {
    expect(readFileSync(gen.packageFile('Web4MDA-graph.puml', 'src', 'puml'), 'utf8')).toBe(puml);
  });

  it('the committed svg is a real rendering of it (skipped visibly without a PlantUML server)', async (ctx) => {
    if (!(await new PlantUmlServer().init().isReachable())) ctx.skip();
    const svg = readFileSync(gen.packageFile('Web4MDA-graph.svg', 'src', 'svg'), 'utf8');
    expect(svg).toMatch(/^<svg /);
    expect(svg).not.toContain('Welcome to PlantUML');
    for (const c of graph.classes) expect(svg, c.name).toContain(c.name); // every node, derived from the graph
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
    const orig = ucp!.relationships;
    ucp!.relationships = orig.filter((r) => !(r.kind === 'realization' && r.target === 'Displayable')); // seed: drop a realization UcpComponent declares
    const without = graph.toSource();
    ucp!.relationships = orig; // restore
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
    const committed = readFileSync(gen.packageFile('Web4MDA-graph.puml', 'src', 'puml'), 'utf8');
    expect(committed).toBe(puml); // reproduce holds on the real committed file
    const drifted = committed.replace('class Web4MDA\n', 'class Web4MDA_DRIFT\n');
    expect(drifted).not.toBe(committed); // the seed actually changed something
    expect(drifted).not.toBe(puml); // a committed artifact that drifts from a fresh scan -> RED
  });

  it('is failable: a dropped EXTENDS edge with the node KEPT no longer renders + drifts (seed -> RED)', () => {
    const pkg = graph.classes.find((c) => c.name === 'Package');
    expect(pkg).toBeDefined();
    expect(pkg!.superclass).toBe('UcpComponent<PackageModel>'); // ground truth: Package extends UcpComponent<PackageModel>
    const orig = pkg!.relationships;
    pkg!.relationships = orig.filter((r) => r.kind !== 'generalization'); // seed: drop the generalization (EXTENDS edge) but KEEP the node
    const without = graph.toSource();
    pkg!.relationships = orig; // restore
    expect(without).toContain('class Package\n'); // the node is still there
    expect(without).not.toContain('UcpComponent <|-- Package'); // its extends edge is gone -> RED
    expect(without).not.toBe(puml); // drift from truth
  });

  it('is failable: ADDING a realization to a model produces a new <|.. edge in the graph (seed -> RED)', () => {
    const g = new M1Graph().init().fromModel();
    const pkg = g.classes.find((c) => c.name === 'Package');
    expect(pkg).toBeDefined();
    expect(g.toSource()).not.toContain('Displayable <|.. Package'); // no such realization in the truth
    const orig = pkg!.relationships;
    const rel = new RelationshipModel();
    rel.kind = 'realization';
    rel.source = 'Package';
    rel.target = 'Displayable';
    rel.name = 'Package implements Displayable';
    pkg!.relationships = [...orig, rel]; // seed: ADD a realization Package -> Displayable
    expect(g.toSource()).toContain('Displayable <|.. Package'); // the new realization edge appears -> RED (drift)
    pkg!.relationships = orig; // restore
  });

  it('is failable: dropping a generalization empties the superclass getter AND the TS rendering loses extends (seed -> RED)', () => {
    const c = new M1Catalog().init().classNamed('Folder');
    expect(c.superclass).toBe('File'); // derived getter reads the generalization relationship
    expect(new M2TypescriptClass().init().create(c).toSource()).toContain('extends File');
    c.relationships = c.relationships.filter((r) => r.kind !== 'generalization'); // seed: drop the generalization
    expect(c.superclass).toBe(''); // the derived getter is now empty -> RED
    expect(new M2TypescriptClass().init().create(c).toSource()).not.toContain('extends File'); // TS loses its extends clause -> RED
  });

  it('INC-1b: the node oracle is FAILABLE — a graph produced from a catalog that loses one class is RED against the REAL catalog', () => {
    class Losing extends M1Catalog {
      override classes(): ReturnType<M1Catalog['classes']> {
        return super.classes().slice(1);
      }
    }
    const real = new M1Catalog().init();
    const dropped = new M1Graph().init().fromModel(new Losing().init());
    expect(new CatalogOracle().init(real).setDifferences(dropped.classes.map((c) => c.name))).toEqual([`missing ${real.classes()[0]?.name ?? ''}`]);
  });
});

/** Every class file under src/MOF, RECURSIVELY — the ground truth on disk (independent of the catalog): the WHOLE MOF machinery, the placed unit included. */
/**
 * The INDEPENDENT oracle for spec rule 2: an M2 class is an instance of the M3 element that binds the SAME model type
 * (M2X binds UcpComponent<XModel> along its superclass chain; the M3 element binds M3Element<XModel>). Read from
 * typeArguments + generalizations — never from the instanceOf relationships it judges.
 */
class InstanceOfOracle {
  private classes: ClassModel[] = [];
  constructor() {}
  init(catalog: M1Catalog): this {
    this.classes = catalog.classes();
    return this;
  }
  /** Every M2 class whose modelled instanceOf targets are not EXACTLY [its oracle M3 element] — the gate's ONE check. */
  mismatches(catalog: M1Catalog): string[] {
    return catalog
      .classes()
      .filter((c) => new MofLevel().init(c.namespace).mx === 'M2')
      .filter((c) => JSON.stringify(c.relationships.filter((r) => r.kind === 'instanceOf').map((r) => r.target)) !== JSON.stringify([this.m3Of(c.name)]))
      .map((c) => c.name);
  }
  m3Of(m2: string): string {
    const model = this.bound(m2, 'UcpComponent');
    const matches = this.classes.filter((c) => new MofLevel().init(c.namespace).mx === 'M3' && this.bound(c.name, 'M3Element') === model).map((c) => c.name);
    if (matches.length !== 1) throw new Error(`oracle: ${m2} binds ${model}, matching M3 elements ${JSON.stringify(matches)}`);
    return matches[0] ?? '';
  }
  private bound(name: string, base: string): string {
    for (let c = this.classes.find((k) => k.name === name); c !== undefined; c = this.classes.find((k) => k.name === c?.superclass.replace(/<.*>$/, ''))) {
      const args = c.typeArguments[base];
      if (args?.[0] !== undefined) return args[0];
    }
    return '';
  }
}

class MofOnDisk {
  constructor() {}
  init(): this {
    return this;
  }
  /**
   * Every MOF class on disk: each source file in the WHOLE tree whose class carries a meta-level name (`M1…`, `M2…`, `M3…`).
   * Independent of the namespace field under test AND of the folder: since AC4 an abstract MOF class (M3Element) sits in
   * the Package's own src, not under `MOF/` — a folder walk would miss it.
   */
  names(): string[] {
    return this.walk('EAMD.ucp/Components')
      .filter((f) => !f.includes('/latest/test/') && !f.includes('/latest/model/')) // spec 12 rule 4: model sources define classes
      .filter((f) => !new M1Catalog().init().isGenerated(f)) // spec 12 rule 6 (a): generated thinglish.ts is output, not a class source
      .map((f) => (f.split('/').pop() ?? '').replace(/\.ts$/, ''))
      .filter((n) => /^M[123][A-Z]/.test(n))
      .sort();
  }
  private walk(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (new M1Catalog().isScratch(`${dir}/${e.name}`) ? [] : this.walk(`${dir}/${e.name}`)) : e.name.endsWith('.ts') ? [`${dir}/${e.name}`] : []));
  }
}

describe('AC4 (spec/mof-self.md) — MOF diagrams are GENERATED from catalog ClassModels, never from src/', () => {
  const gen = new Generated().init('');
  const catalog = new M1Catalog().init();
  const mof = M1Graph.mofOfWeb4MDA();
  const chain = M1Graph.m2AbstractClassChain();
  const kinds = ['generalization', 'realization', 'instanceOf'];

  it('Web4MDA-MOF: nodes == the WHOLE MOF on DISK (independent oracle) == the catalogued MOF classes + the PLACED unit (from its model)', () => {
    const nodes = mof.classes.map((c) => c.name).sort();
    expect(nodes.length).toBeGreaterThan(20);
    expect(nodes, 'vs src/MOF on disk').toEqual(new MofOnDisk().init().names());
    expect(nodes, 'vs the catalog + placedModel').toEqual([...catalog.classes().filter((c) => new MofLevel().init(c.namespace).isMof), catalog.placedModel()].map((c) => c.name).sort());
  });

  it('the PLACED unit is ONE node marked <<placed>>, drawn from catalog.placedModel() — never from its source (a renamed placed MODEL renames the node)', () => {
    const placed = catalog.placedModel().name;
    const lines = mof.toSource().split('\n');
    expect(lines.filter((l) => l.endsWith(' <<placed>>'))).toEqual([`class ${placed} <<placed>>`]);
    const renamed = new (class extends M1Catalog {
      override placedModel() {
        const m = super.placedModel();
        m.name = 'M1PlacedFromModel'; // the seed: the MODEL says a different name than the source file
        return m;
      }
    })().init();
    const g = new M1Graph().init().fromModel(renamed).mof(renamed);
    expect(g.toSource()).toContain('class M1PlacedFromModel <<placed>>');
    expect(g.toSource()).not.toContain(`class ${placed} <<placed>>`);
  });

  it('Web4MDA-MOF: edges == every generalization / realization / instanceOf relationship the catalog models between MOF nodes (derived), each rendered', () => {
    const names = new Set(mof.classes.map((c) => c.name));
    const expected = [...catalog.classes(), catalog.placedModel()]
      .filter((c) => names.has(c.name))
      .flatMap((c) => c.relationships.filter((r) => kinds.includes(r.kind) && names.has(r.target.replace(/<.*>$/, ''))).map((r) => `${c.name} ${r.kind} ${r.target.replace(/<.*>$/, '')}`))
      .sort();
    expect(expected.length).toBeGreaterThan(10);
    expect(mof.edges.map((e) => `${e.source} ${e.kind} ${e.target.replace(/<.*>$/, '')}`).sort()).toEqual(expected);
    const source = mof.toSource();
    expect(source).toContain(`title Web4MDA-MOF: ${names.size} modelled classes, ${expected.length} edges`);
    for (const e of mof.edges) {
      const target = e.target.replace(/<.*>$/, '');
      const line = e.kind === 'instanceOf' ? `${e.source} ..> ${target} : <<instanceOf>>` : `${target} ${e.kind === 'realization' ? '<|..' : '<|--'} ${e.source}`;
      expect(source, e.name).toContain(line);
    }
  });

  it('the focused M2AbstractClass diagram is its superclass CHAIN to UcpComponent<ClassModel> — derived from the model, the binding shown', () => {
    const expected = ['M2AbstractClass'];
    for (let c = catalog.classes().find((k) => k.name === 'M2AbstractClass'); c !== undefined && c.name !== 'UcpComponent' && c.superclass !== ''; ) {
      const parent = c.superclass.replace(/<.*>$/, '');
      expected.push(parent);
      c = catalog.classes().find((k) => k.name === parent);
    }
    expect(expected[expected.length - 1]).toBe('UcpComponent');
    expect(chain.classes.map((c) => c.name).sort()).toEqual([...expected].sort());
    expect(chain.edges).toHaveLength(expected.length - 1);
    const source = chain.toSource();
    const binder = expected[expected.length - 2] ?? '';
    expect(source).toContain(`UcpComponent <|-- ${binder} : <ClassModel>`);
  });

  it('the committed puml of BOTH diagrams IS what the model renders (reproduce), and each svg is a real rendering (skipped visibly without a server)', async (ctx) => {
    for (const g of [mof, chain]) expect(readFileSync(gen.packageFile(`${g.name}.puml`, 'src', 'puml'), 'utf8'), g.name).toBe(g.toSource());
    if (!(await new PlantUmlServer().init().isReachable())) ctx.skip();
    for (const g of [mof, chain]) {
      const svg = readFileSync(gen.packageFile(`${g.name}.svg`, 'src', 'svg'), 'utf8');
      expect(svg, g.name).toMatch(/^<svg /);
      expect(svg, g.name).not.toContain('Welcome to PlantUML');
      for (const c of g.classes) expect(svg, `${g.name}: ${c.name}`).toContain(c.name);
    }
  });

  it('INC 4b — every M2 class is modelled instanceOf EXACTLY ONE M3 element (spec rule 2): 15 edges, each target agreeing with an INDEPENDENT oracle (the model type both bind)', () => {
    const oracle = new InstanceOfOracle().init(catalog);
    const m2 = catalog.classes().filter((c) => new MofLevel().init(c.namespace).mx === 'M2');
    expect(m2.length).toBeGreaterThan(10);
    expect(oracle.mismatches(catalog)).toEqual([]);
    const edges = mof.edges.filter((e) => e.kind === 'instanceOf');
    expect(edges).toHaveLength(m2.length); // derived: one per M2 class
    expect(mof.toSource().split('\n').filter((l) => l.includes('..>') && l.endsWith(': <<instanceOf>>'))).toHaveLength(m2.length);
  });

  it('INC 4b is failable: a WRONG instanceOf target in the model is RED against the oracle (seed -> RED)', () => {
    const oracle = new InstanceOfOracle().init(catalog);
    const seeded = new (class extends M1Catalog {
      override classes() {
        const all = super.classes();
        const rel = all.find((c) => c.name === 'M2MermaidClass')?.relationships.find((r) => r.kind === 'instanceOf');
        if (rel !== undefined) rel.target = 'M3Attribute'; // the seed: a wrong M3 element
        return all;
      }
    })().init();
    expect(oracle.mismatches(seeded)).toEqual(['M2MermaidClass']);
    const dropped = new (class extends M1Catalog {
      override classes() {
        const all = super.classes();
        const c = all.find((k) => k.name === 'M2TypescriptAttribute');
        if (c !== undefined) c.relationships = c.relationships.filter((r) => r.kind !== 'instanceOf'); // the seed: a MISSING instanceOf
        return all;
      }
    })().init();
    expect(oracle.mismatches(dropped)).toEqual(['M2TypescriptAttribute']);
  });

  it('is failable: a MOF class DROPPED from the model, an EXTRA MOF edge, and a modelled instanceOf each change the diagram (seed -> RED)', () => {
    const dropped = new M1Graph().init().fromModel().mof();
    const first = dropped.classes.find((c) => c.name !== catalog.placedModel().name)?.name ?? ''; // a CATALOGUED MOF class (the placed unit is not in classes())
    const lost = new M1Graph().init().fromModel(new (class extends M1Catalog {
      override classes() {
        return super.classes().filter((c) => c.name !== first);
      }
    })().init()).mof();
    expect(lost.classes.map((c) => c.name).sort()).not.toEqual(new MofOnDisk().init().names()); // the disk oracle sees the loss
    const seeded = new M1Graph().init().fromModel().mof();
    const target = seeded.classes.find((c) => c.name === 'M3Class');
    if (target === undefined) throw new Error('fixture: no M3Class');
    target.relationships.push(new RelationshipModel().init({ name: 'M3Class instanceOf M3Element', kind: 'instanceOf', source: 'M3Class', target: 'M3Element', multiplicity: '1', redefines: '', initializer: '' }));
    expect(seeded.edges.length).toBe(mof.edges.length + 1);
    expect(seeded.toSource()).toContain('M3Class ..> M3Element : <<instanceOf>>');
    expect(seeded.toSource()).not.toBe(mof.toSource());
  });

  it('the MOF diagram is produced from the MODEL: a MOF class present only in a catalog (not on disk) IS a node — the producer never looks at src/', () => {
    const ghost = new M1Graph().init().fromModel(new (class extends M1Catalog {
      override classes() {
        const extra = super.classes().find((c) => c.name === 'M3Class');
        if (extra === undefined) return super.classes();
        const copy = Object.assign(Object.create(Object.getPrototypeOf(extra)), extra);
        copy.name = 'M3Ghost';
        return [...super.classes(), copy];
      }
    })().init()).mof();
    expect(ghost.classes.map((c) => c.name)).toContain('M3Ghost');
  });
});
