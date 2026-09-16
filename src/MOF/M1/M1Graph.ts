import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ClassModel } from '../../ClassModel.js';
import { Model } from '../../Model.js';
import { PlantUmlServer } from '../../PlantUmlServer.js';
import { RelationshipModel } from '../../RelationshipModel.js';
import { UcpComponent } from '../../UcpComponent.js';
import { M1Catalog } from './M1Catalog.js';
import { M2PlantUmlClass } from '../M2/M2PlantUmlClass.js';
import { M2TypescriptClass } from '../M2/M2TypescriptClass.js';

/**
 * M1Graph — the class graph of this repository: EVERY class declared under `src/` (the catalogued M1 classes AND
 * the MOF machinery) as nodes, every `extends` and `implements` as edges. Scanned from the source by the
 * TypeScript language (`M2TypescriptClass.parseDeclaration`), rendered by the PlantUML language
 * (`M2PlantUmlClass.graphSource`) to `gen/puml/Web4MDA.puml` + `gen/svg/Web4MDA.svg` — generated, never hand-drawn,
 * so it can only ever match `src/`. Scope: generalization + realization; containment is not drawn here.
 */
export class M1Graph extends UcpComponent {
  private nodes: ClassModel[] = [];

  constructor() {
    super();
  }

  /**
   * Scans every `.ts` under `root` (recursively) for its class declaration. Which nodes are Thinglish INTERFACES is
   * the catalog's knowledge (`interfaceClasses()`, gated) — not a structural guess: `Model extends Unit` implements
   * an interface by extension and is NOT one.
   */
  scan(root = 'src'): this {
    const ts = M2TypescriptClass.create();
    const interfaces = new M1Catalog().init().interfaceClasses().map((c) => c.name);
    this.nodes = [];
    for (const file of this.files(root)) {
      const c = ts.parseDeclaration(readFileSync(file, 'utf8'));
      if (c.name !== '') this.nodes.push(c);
    }
    this.nodes.sort((a, b) => a.name.localeCompare(b.name));
    for (const n of this.nodes) n.isInterface = interfaces.includes(n.name);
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

  /** Constructor-of-the-process: `npm run generate:graph` → scans src/, writes gen/. No-op on import. */
  static start(argv: readonly string[] = globalThis.process?.argv ?? [], entry: string = import.meta.url): boolean {
    const main = argv[1];
    if (main === undefined || new URL(main, 'file:///').href !== entry) return false;
    void new M1Graph()
      .init()
      .scan()
      .generate()
      .then((paths) => paths.forEach((p) => console.log(p)));
    return true;
  }

  protected override defaultModel(): Model {
    const c = new ClassModel();
    c.name = 'Web4MDA';
    return c;
  }

  private files(dir: string): string[] {
    const out: string[] = [];
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = `${dir}/${entry.name}`;
      if (entry.isDirectory()) out.push(...this.files(path));
      else if (entry.name.endsWith('.ts')) out.push(path);
    }
    return out;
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
