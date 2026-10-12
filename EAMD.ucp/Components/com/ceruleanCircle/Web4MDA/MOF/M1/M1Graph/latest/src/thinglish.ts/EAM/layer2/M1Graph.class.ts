import { ClassModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ClassModel.class.js';
import { NodeJSFolder } from '../../../../../../../../DefaultFolder/latest/src/thinglish.ts/EAM/layer2/NodeJSFolder.class.js';
import type { Init } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { PlantUmlServer } from '../../../../../../../../PlantUmlServer/latest/src/thinglish.ts/EAM/layer2/PlantUmlServer.class.js';
import { RelationshipModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/RelationshipModel.class.js';
import { UcpComponent } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';
import { M1Catalog } from '../../../../../../M1Catalog/latest/src/thinglish.ts/EAM/layer2/M1Catalog.class.js';
import { M2PlantUmlClass } from '../../../../../../../M2/M2PlantUmlClass/latest/src/thinglish.ts/EAM/layer2/M2PlantUmlClass.class.js';
import { M1Layout } from '../../../../../../M1Layout/latest/src/thinglish.ts/EAM/layer2/M1Layout.class.js';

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

  fromModel(catalog: M1Catalog = new M1Catalog().init()): this {
    this.nodes = [...catalog.classes()].sort((a, b) => a.name.localeCompare(b.name));
    return this;
  }

  focus(centre: string): this {
    const keep = new Set(this.nodes.filter((n) => n.isInterface || n.name === 'Interface').map((n) => n.name));
    this.visit(centre, keep);
    this.nodes = this.nodes.filter((n) => keep.has(n.name));
    return this;
  }

  private visit(name: string, keep: Set<string>): void {
    const n = this.nodes.find((x) => x.name === name);
    if (n === undefined || keep.has(n.name)) return;
    keep.add(n.name);
    if (n.superclass !== '') this.visit(this.bare(n.superclass), keep);
    for (const i of n.interfaces) this.visit(this.bare(i), keep);
  }

  mof(catalog: M1Catalog = new M1Catalog().init()): this {
    const placed = catalog.placedModel();
    const mof = placed.namespace.split('.').slice(0, -1).join('.'); // the MOF namespace DERIVED: the placed MOF unit's level namespace minus its level (P2a, no literal)
    this.nodes = [...this.nodes.filter((n) => n.namespace === mof || n.namespace.startsWith(`${mof}.`)), placed].sort((a, b) => a.name.localeCompare(b.name));
    this.placed = [placed.name];
    return this;
  }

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

  private isPresent(name: string): boolean {
    return this.nodes.some((n) => n.name === this.bare(name));
  }

  get roots(): ClassModel[] {
    return this.nodes.filter((n) => n.superclass === '');
  }

  toSource(): string {
    return new M2PlantUmlClass().init().graphSource(this.name, this.classes, this.edges, this.placed);
  }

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
