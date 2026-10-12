import { ClassModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/ClassModel.class.js';
import { NodeJSFolder } from '../../../../../../../../DefaultFolder/latest/src/thinglish.js/EAM/layer2/NodeJSFolder.class.js';
import { PlantUmlServer } from '../../../../../../../../PlantUmlServer/latest/src/thinglish.js/EAM/layer2/PlantUmlServer.class.js';
import { RelationshipModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/RelationshipModel.class.js';
import { UcpComponent } from '../../../../../../../../latest/src/thinglish.js/EAM/layer2/UcpComponent.class.js';
import { M1Catalog } from '../../../../../../M1Catalog/latest/src/thinglish.js/EAM/layer2/M1Catalog.class.js';
import { M2PlantUmlClass } from '../../../../../../../M2/M2PlantUmlClass/latest/src/thinglish.js/EAM/layer2/M2PlantUmlClass.class.js';
import { M1Layout } from '../../../../../../M1Layout/latest/src/thinglish.js/EAM/layer2/M1Layout.class.js';

export class M1Graph extends UcpComponent {
  nodes = [];
  placed = [];
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M1';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M1.M1Graph';
  }

  static get typeArguments() {
    return { UcpComponent: [ClassModel] };
  }

  fromModel(catalog = new M1Catalog().init()) {
    this.nodes = [...catalog.classes()].sort((a, b) => a.name.localeCompare(b.name));
    return this;
  }

  focus(centre) {
    const keep = new Set(this.nodes.filter((n) => n.isInterface || n.name === 'Interface').map((n) => n.name));
    this.visit(centre, keep);
    this.nodes = this.nodes.filter((n) => keep.has(n.name));
    return this;
  }

  visit(name, keep) {
    const n = this.nodes.find((x) => x.name === name);
    if (n === undefined || keep.has(n.name)) return;
    keep.add(n.name);
    if (n.superclass !== '') this.visit(this.bare(n.superclass), keep);
    for (const i of n.interfaces) this.visit(this.bare(i), keep);
  }

  mof(catalog = new M1Catalog().init()) {
    const placed = catalog.placedModel();
    const mof = placed.namespace.split('.').slice(0, -1).join('.'); // the MOF namespace DERIVED: the placed MOF unit's level namespace minus its level (P2a, no literal)
    this.nodes = [...this.nodes.filter((n) => n.namespace === mof || n.namespace.startsWith(`${mof}.`)), placed].sort((a, b) => a.name.localeCompare(b.name));
    this.placed = [placed.name];
    return this;
  }

  chain(centre, top) {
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

  get classes() {
    return this.nodes;
  }

  get edges() {
    const edges = [];
    for (const n of this.nodes) {
      for (const r of n.relationships) {
        if (r.kind !== 'generalization' && r.kind !== 'realization' && r.kind !== 'instanceOf') continue;
        if (this.isPresent(r.target)) edges.push(this.edge(n.name, r.target, r.kind));
      }
    }
    return edges;
  }

  isPresent(name) {
    return this.nodes.some((n) => n.name === this.bare(name));
  }

  get roots() {
    return this.nodes.filter((n) => n.superclass === '');
  }

  toSource() {
    return new M2PlantUmlClass().init().graphSource(this.name, this.classes, this.edges, this.placed);
  }

  async generate(home = '') {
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

  static mofOfWeb4MDA() {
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

  static m2AbstractClassChain() {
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

  static interfacesOfWeb4MDA() {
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

  static start(argv = globalThis.process?.argv ?? [], entry = import.meta.url) {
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

  defaults() {
    return {
      name: 'Web4MDA-graph',
      level: '',
      language: '',
      namespace: '',
      component: '',
    };
  }

  bare(type) {
    return type.replace(/<.*>$/, '');
  }

  edge(source, target, kind) {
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
