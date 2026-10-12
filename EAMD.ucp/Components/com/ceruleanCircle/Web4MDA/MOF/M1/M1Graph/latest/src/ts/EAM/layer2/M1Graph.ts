import { ClassModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { NodeJSFolder } from '../../../../../../../../DefaultFolder/latest/src/ts/EAM/layer2/NodeJSFolder.js';
import type { Init } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { PlantUmlServer } from '../../../../../../../../PlantUmlServer/latest/src/ts/EAM/layer2/PlantUmlServer.js';
import { RelationshipModel } from '../../../../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';
import { UcpComponent } from '../../../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';
import { M1Catalog } from '../../../../../../M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2PlantUmlClass } from '../../../../../../../M2/M2PlantUmlClass/latest/src/ts/EAM/layer2/M2PlantUmlClass.js';
import { M1Layout } from '../../../../../../M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';

/**
 * M1Graph — the class graph of the MODEL: every class the catalog models as a node, every `extends` and
 * `implements` those models declare as an edge. Generated top-down from the model — M3 makes the PlantUML
 * language (`new M2PlantUmlClass().init()`), the language renders the M1 models (`graphSource`) — NEVER from a scan
 * of `src/` (Tron: parsing source to draw the graph inverts MDA; the model is the truth, source is its output).
 * Whatever the model does not describe is not in the graph — that is a measurement of the model's completeness,
 * not a gap to paper over with a parser (spec/mof.md, "B — the self-describing MDA").
 * `Web4MDA-graph.puml` + `Web4MDA-graph.svg` in the Package's `latest/src/puml|svg` — its own name, because `Web4MDA.puml` is the class
 * diagram of the class Web4MDA that the catalog writes. Scope: generalization + realization; containment is not drawn.
 */
export class M1Graph extends UcpComponent<ClassModel> {
  private nodes: ClassModel[] = [];
  private placed: string[] = [];

  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M1';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M1.M1Graph';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [ClassModel] };
  }

  /** Takes the graph from the catalog's models — superclass, interfaces, type parameters, kind are all theirs. */
  fromModel(catalog: M1Catalog = new M1Catalog().init()): this {
    this.nodes = [...catalog.classes()].sort((a, b) => a.name.localeCompare(b.name));
    return this;
  }

  /**
   * A FOCUSED view (Tron: "all interfaces relevant for Web4MDA.class"): keeps the centre's type closure — the
   * centre, its superclass chain, every interface implemented along it and THEIR chains — plus the whole
   * interface family (every Thinglish interface and the `Interface` marker). A filter on the model, nothing added.
   */
  focus(centre: string): this {
    const keep = new Set(this.nodes.filter((n) => n.isInterface || n.name === 'Interface').map((n) => n.name));
    this.visit(centre, keep);
    this.nodes = this.nodes.filter((n) => keep.has(n.name));
    return this;
  }

  /** The type-closure walk of focus(): a node, its superclass chain, every interface along it and THEIR chains. */
  private visit(name: string, keep: Set<string>): void {
    const n = this.nodes.find((x) => x.name === name);
    if (n === undefined || keep.has(n.name)) return;
    keep.add(n.name);
    if (n.superclass !== '') this.visit(this.bare(n.superclass), keep);
    for (const i of n.interfaces) this.visit(this.bare(i), keep);
  }

  /**
   * The MOF view (spec/mof-self.md AC4): the WHOLE MOF machinery — every catalogued MOF class (namespace MOF.*) plus the
   * PLACED unit, drawn from ITS model (catalog.placedModel(), Tron d2cf919) and marked «placed», never from its source.
   */
  mof(catalog: M1Catalog = new M1Catalog().init()): this {
    const placed = catalog.placedModel();
    const mof = placed.namespace.split('.').slice(0, -1).join('.'); // the MOF namespace DERIVED: the placed MOF unit's level namespace minus its level (P2a, no literal)
    this.nodes = [...this.nodes.filter((n) => n.namespace === mof || n.namespace.startsWith(`${mof}.`)), placed].sort((a, b) => a.name.localeCompare(b.name));
    this.placed = [placed.name];
    return this;
  }

  /** A CHAIN view: the centre and its superclass chain up to and including `top` — a filter on the model, nothing added. */
  chain(centre: string, top: string): this {
    const keep = new Set([centre]);
    let current = this.nodes.find((n) => n.name === centre);
    while (current !== undefined && current.name !== top && current.superclass !== '') {
      const parent = this.bare(current.superclass);
      keep.add(parent);
      current = this.nodes.find((n) => n.name === parent);
    }
    this.nodes = this.nodes.filter((n) => keep.has(n.name));
    return this;
  }

  get classes(): ClassModel[] {
    return this.nodes;
  }

  /** The hierarchy edges — the MODELLED generalization / realization / instanceOf relationships of the nodes, between present nodes. */
  get edges(): RelationshipModel[] {
    const edges = [];
    for (const n of this.nodes) {
      for (const r of n.relationships) {
        if (r.kind !== 'generalization' && r.kind !== 'realization' && r.kind !== 'instanceOf') continue;
        if (this.isPresent(r.target)) edges.push(this.edge(n.name, r.target, r.kind));
      }
    }
    return edges;
  }

  /** Whether a (possibly bound) type name is one of the present nodes. */
  private isPresent(name: string): boolean {
    return this.nodes.some((n) => n.name === this.bare(name));
  }

  /** Classes that extend nothing. */
  get roots(): ClassModel[] {
    return this.nodes.filter((n) => n.superclass === '');
  }

  toSource(): string {
    return new M2PlantUmlClass().init().graphSource(this.name, this.classes, this.edges, this.placed);
  }

  /**
   * Writes the package diagram into the Package's own `latest/src/puml` (and, when a PlantUML server is reachable,
   * `latest/src/svg`) of the EAMD.ucp layout — a package-level view, not a class unit, so it has no layer (AC5).
   */
  async generate(home = ''): Promise<string[]> {
    await M1Catalog.load();
    const catalog = new M1Catalog().init();
    await M1Layout.load(catalog);
    const layout = catalog.homeLayout(home);
    const pumlDir = new NodeJSFolder().init({
      name: layout.packageFolder('src', 'puml').path,
    });
    await pumlDir.create();
    const puml = pumlDir.file(`${this.name}.puml`);
    await puml.writeAtomic(this.toSource());
    const server = new PlantUmlServer().init();
    if (!(await server.isReachable())) {
      console.log(`M1Graph: no PlantUML server at ${server.url} — ${this.name}.svg SKIPPED (visible skip)`);
      return [puml.path];
    }
    const svgDir = new NodeJSFolder().init({
      name: layout.packageFolder('src', 'svg').path,
    });
    await svgDir.create();
    const svg = svgDir.file(`${this.name}.svg`);
    await svg.writeAtomic(await server.svg(this.toSource()));
    return [puml.path, svg.path];
  }

  /** The whole-MOF diagram `Web4MDA-MOF` (AC4): the catalogued MOF classes and their modelled relationships. */
  static mofOfWeb4MDA(): M1Graph {
    const catalog = new M1Catalog().init();
    return new M1Graph()
      .init({
        name: 'Web4MDA-MOF',
        level: '',
        language: '',
        namespace: '',
        component: '',
      })
      .fromModel(catalog)
      .mof(catalog);
  }

  /** The focused `M2AbstractClass` diagram (AC4): its superclass chain to `UcpComponent<ClassModel>`. */
  static m2AbstractClassChain(): M1Graph {
    return new M1Graph()
      .init({
        name: 'Web4MDA-M2AbstractClass',
        level: '',
        language: '',
        namespace: '',
        component: '',
      })
      .fromModel()
      .chain('M2AbstractClass', 'UcpComponent');
  }

  /** The focused interface graph around Web4MDA, as its own artifact `Web4MDA-interfaces`. */
  static interfacesOfWeb4MDA(): M1Graph {
    return new M1Graph()
      .init({
        name: 'Web4MDA-interfaces',
        level: '',
        language: '',
        namespace: '',
        component: '',
      })
      .fromModel()
      .focus(new M1Catalog().init().packageModel().name); // the package, by its NAME asked of the catalog (AC9: never typed)
  }

  /** Constructor-of-the-process: `npm run generate:graph` → the model's graph + the focused interface graph into the Package's latest/src/puml|svg. No-op on import. */
  static override start(argv: readonly string[] = globalThis.process?.argv ?? [], entry: string = import.meta.url): boolean {
    if (!super.start(argv, entry)) return false;
    void M1Catalog.load()
      .then(() => new M1Graph().init().fromModel().generate())
      .then((paths) => paths.forEach((p) => console.log(p)))
      .then(() => M1Graph.interfacesOfWeb4MDA().generate())
      .then((paths) => paths.forEach((p) => console.log(p)))
      .then(() => M1Graph.mofOfWeb4MDA().generate())
      .then((paths) => paths.forEach((p) => console.log(p)))
      .then(() => M1Graph.m2AbstractClassChain().generate())
      .then((paths) => paths.forEach((p) => console.log(p)));
    return true;
  }

  protected override defaults(): Init<ClassModel> {
    return {
      name: 'Web4MDA-graph',
      level: '',
      language: '',
      namespace: '',
      component: '',
    };
  }

  private bare(type: string): string {
    return type.replace(/<.*>$/, '');
  }

  private edge(source: string, target: string, kind: 'generalization' | 'realization' | 'instanceOf'): RelationshipModel {
    return new RelationshipModel().init({
      name: `${source} ${kind === 'generalization' ? 'extends' : kind === 'realization' ? 'implements' : 'instanceOf'} ${target}`,
      kind,
      source,
      target,
      multiplicity: '1',
      redefines: '',
      initializer: '',
    });
  }
}

M1Graph.start();
