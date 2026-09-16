import { mkdirSync, writeFileSync } from 'node:fs';
import { ClassModel } from '../../ClassModel.js';
import { Model } from '../../Model.js';
import { PlantUmlServer } from '../../PlantUmlServer.js';
import { RelationshipModel } from '../../RelationshipModel.js';
import { UcpComponent } from '../../UcpComponent.js';
import { M1Catalog } from './M1Catalog.js';
import { M2PlantUmlClass } from '../M2/M2PlantUmlClass.js';

/**
 * M1Graph — the class graph of the MODEL: every class the catalog models as a node, every `extends` and
 * `implements` those models declare as an edge. Generated top-down from the model — M3 makes the PlantUML
 * language (`M2PlantUmlClass.create()`), the language renders the M1 models (`graphSource`) — NEVER from a scan
 * of `src/` (Tron: parsing source to draw the graph inverts MDA; the model is the truth, source is its output).
 * Whatever the model does not describe is not in the graph — that is a measurement of the model's completeness,
 * not a gap to paper over with a parser (spec/mof.md, "B — the self-describing MDA").
 * `gen/puml/Web4MDA.puml` + `gen/svg/Web4MDA.svg`. Scope: generalization + realization; containment is not drawn.
 */
export class M1Graph extends UcpComponent {
  private nodes: ClassModel[] = [];

  constructor() {
    super();
  }

  /** Takes the graph from the catalog's models — superclass, interfaces, type parameters, kind are all theirs. */
  fromModel(catalog: M1Catalog = new M1Catalog().init()): this {
    this.nodes = [...catalog.classes()].sort((a, b) => a.name.localeCompare(b.name));
    return this;
  }

  get classes(): ClassModel[] {
    return this.nodes;
  }

  /** The `extends` (one per class with a superclass) and `implements` (one per interface listed) edges. */
  get edges(): RelationshipModel[] {
    const edges: RelationshipModel[] = [];
    for (const n of this.nodes) {
      if (n.superclass !== '') edges.push(this.edge(n.name, n.superclass, 'extends'));
      for (const i of n.interfaces) edges.push(this.edge(n.name, i, 'implements'));
    }
    return edges;
  }

  /** Classes that extend nothing. */
  get roots(): ClassModel[] {
    return this.nodes.filter((n) => n.superclass === '');
  }

  toSource(): string {
    return M2PlantUmlClass.create().graphSource(this.name, this.classes, this.edges);
  }

  /** Writes `<root>/puml/<name>.puml` and, when a PlantUML server is reachable, `<root>/svg/<name>.svg`; returns the paths. */
  async generate(root = 'gen'): Promise<string[]> {
    mkdirSync(`${root}/puml`, { recursive: true });
    const puml = `${root}/puml/${this.name}.puml`;
    writeFileSync(puml, this.toSource());
    const server = new PlantUmlServer().init();
    if (!(await server.isReachable())) {
      console.log(`M1Graph: no PlantUML server at ${server.url} — ${this.name}.svg SKIPPED (visible skip)`);
      return [puml];
    }
    mkdirSync(`${root}/svg`, { recursive: true });
    const svg = `${root}/svg/${this.name}.svg`;
    writeFileSync(svg, await server.svg(this.toSource()));
    return [puml, svg];
  }

  /** Constructor-of-the-process: `npm run generate:graph` → the model's graph into gen/. No-op on import. */
  static start(argv: readonly string[] = globalThis.process?.argv ?? [], entry: string = import.meta.url): boolean {
    const main = argv[1];
    if (main === undefined || new URL(main, 'file:///').href !== entry) return false;
    void new M1Graph()
      .init()
      .fromModel()
      .generate()
      .then((paths) => paths.forEach((p) => console.log(p)));
    return true;
  }

  protected override defaultModel(): Model {
    const c = new ClassModel();
    c.name = 'Web4MDA';
    return c;
  }

  private edge(source: string, target: string, kind: 'extends' | 'implements'): RelationshipModel {
    const r = new RelationshipModel();
    r.name = `${source} ${kind} ${target}`;
    r.source = source;
    r.target = target;
    r.kind = kind;
    r.multiplicity = '1';
    return r;
  }
}

M1Graph.start();
