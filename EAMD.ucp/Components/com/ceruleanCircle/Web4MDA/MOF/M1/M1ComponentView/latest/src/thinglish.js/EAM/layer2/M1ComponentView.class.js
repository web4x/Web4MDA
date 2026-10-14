import { ClassModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/ClassModel.class.js';
import { M1Catalog } from '../../../../../../M1Catalog/latest/src/thinglish.js/EAM/layer2/M1Catalog.class.js';
import { M1Layout } from '../../../../../../M1Layout/latest/src/thinglish.js/EAM/layer2/M1Layout.class.js';
import { M2AbstractDependency } from '../../../../../../../M2/M2AbstractDependency/latest/src/thinglish.js/EAM/layer2/M2AbstractDependency.class.js';
import { M2PlantUmlClass } from '../../../../../../../M2/M2PlantUmlClass/latest/src/thinglish.js/EAM/layer2/M2PlantUmlClass.class.js';
import { NodeJSFolder } from '../../../../../../../../DefaultFolder/latest/src/thinglish.js/EAM/layer2/NodeJSFolder.class.js';
import { PlantUmlServer } from '../../../../../../../../PlantUmlServer/latest/src/thinglish.js/EAM/layer2/PlantUmlServer.class.js';
import { UcpComponent } from '../../../../../../../../latest/src/thinglish.js/EAM/layer2/UcpComponent.class.js';

export class M1ComponentView extends UcpComponent {
  centreModel = undefined;
  layered = {};
  aboveNodes = [];
  leftNodes = [];
  rightNodes = [];
  belowNodes = [];
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M1';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M1.M1ComponentView';
  }

  static get typeArguments() {
    return { UcpComponent: [ClassModel] };
  }

  fromModel(catalog, layout, classes = [...catalog.classes(), catalog.placedModel()], dependency = new M2AbstractDependency().init().over(catalog), owners = new Map(classes.map((c) => [c.name, layout.ownerOf(c)])), users = dependency.dependantsOfAll()) {
    const named = new Map(classes.map((c) => [c.name, c]));
    const centre = named.get(this.name);
    if (centre === undefined) throw new Error(`M1ComponentView: '${this.name}' is not a catalogued class`);
    if (!this.isComponent(centre, layout)) throw new Error(`M1ComponentView: '${this.name}' is not a component — only a UcpComponent gets a component diagram`);
    const units = classes.filter((c) => owners.get(c.name) === this.name); // each class's owner is computed ONCE (the owners parameter), never per component
    this.layered = {};
    for (const layer of ['layer2', 'layer3', 'layer4', 'layer5']) {
      const members = units.filter((u) => layout.layerOf(u) === layer);
      if (members.length > 0) this.layered[layer] = members;
    }
    this.aboveNodes = this.ancestors(centre, named); // ABOVE: the full inheritance tree, every superclass and realised interface up to the top
    this.leftNodes = this.lift(units.flatMap((u) => dependency.dependencies(u.name)), named, layout); // LEFT: the components our units depend on
    this.rightNodes = this.lift(units.flatMap((u) => users.get(u.name) ?? []), named, layout); // RIGHT: the components whose units depend on ours — the SAME lift
    this.belowNodes = classes.filter((c) => c.relationships.some((r) => r.kind === 'generalization' && this.bare(r.target) === this.name)); // BELOW: exactly ONE level
    this.centreModel = centre;
    return this;
  }

  isComponent(c, layout) {
    return layout.ownerOf(c) === c.name; // a component is a class that OWNS ITSELF — every UcpComponent and the Package (Tron: packages are components composed of components)
  }

  lift(names, named, layout) {
    const owners = new Set(names.map((name) => named.get(name)).filter((c) => c !== undefined).map((c) => layout.ownerOf(c))); // the class→component LIFT (plan ruling 5): ONE method for both sides — a class is replaced by the COMPONENT that owns it
    owners.delete(this.name);
    return [...owners].map((o) => named.get(o)).filter((c) => c !== undefined);
  }

  ancestors(centre, named) {
    const found = new Set([centre]); // BFS visited set, seeded with the centre; insertion order = discovery order
    const queue = [centre];
    for (let n = queue.shift(); n !== undefined; n = queue.shift()) {
      for (const r of n.relationships) {
        if (r.kind !== 'generalization' && r.kind !== 'realization') continue;
        const up = named.get(this.bare(r.target));
        if (up === undefined || found.has(up)) continue;
        found.add(up);
        queue.push(up);
      }
    }
    found.delete(centre);
    return [...found];
  }

  bare(type) {
    return type.replace(/<.*>$/, '');
  }

  get units() {
    return Object.values(this.layered).flat().map((c) => c.name);
  }

  get above() {
    return this.aboveNodes.map((c) => c.name);
  }

  get left() {
    return this.leftNodes.map((c) => c.name);
  }

  get right() {
    return this.rightNodes.map((c) => c.name);
  }

  get below() {
    return this.belowNodes.map((c) => c.name);
  }

  toSource() {
    if (this.centreModel === undefined) throw new Error(`M1ComponentView: '${this.name}' has no model yet — call fromModel(catalog, layout) first`);
    return new M2PlantUmlClass().init().componentSource(this.centreModel, this.layered, this.aboveNodes, this.leftNodes, this.rightNodes, this.belowNodes);
  }

  async generate(layout, reachable = undefined) {
    const pumlDir = new NodeJSFolder().init({
      name: layout.componentFolder(this.name, 'src', 'puml').path,
    });
    await pumlDir.create();
    const puml = pumlDir.file(`${this.name}.component.puml`);
    const source = this.toSource();
    await puml.writeAtomic(source);
    const server = new PlantUmlServer().init();
    if (!(reachable ?? (await server.isReachable()))) {
      console.log(`M1ComponentView: no PlantUML server at ${server.url} — ${this.name}.component.svg SKIPPED (visible skip)`);
      return [puml.path];
    }
    const svgDir = new NodeJSFolder().init({
      name: layout.componentFolder(this.name, 'src', 'svg').path,
    });
    await svgDir.create();
    const svg = svgDir.file(`${this.name}.component.svg`);
    try {
      await svg.writeAtomic(await server.svg(source));
    } catch (e) {
      if (!(e instanceof Error) || !e.message.includes('answered 414')) throw e;
      console.log(`M1ComponentView: ${this.name}.component.svg SKIPPED — HTTP 414 server URL limit (visible named skip, oopPO ruling d)`);
      return [puml.path];
    }
    return [puml.path, svg.path];
  }

  static async generateAll() {
    const catalog = new M1Catalog().init();
    await M1Layout.load(catalog);
    const layout = catalog.homeLayout('');
    const classes = [...catalog.classes(), catalog.placedModel()]; // ONE catalog snapshot for every component (H1: was rebuilt per component)
    const components = classes.filter((c) => new M1ComponentView().isComponent(c, layout)); // derived from isComponent, never a hand list
    const owners = new Map(classes.map((c) => [c.name, layout.ownerOf(c)])); // every class's owner, ONCE
    const dependency = new M2AbstractDependency().init().over(catalog); // the dependency graph, ONCE
    const users = dependency.dependantsOfAll(); // the opposite end for every unit, ONE pass (was one pass per component)
    const reachable = await new PlantUmlServer().init().isReachable(); // ONE server probe, not one per component
    const written = [];
    for (const c of components) {
      const view = new M1ComponentView().init({
        name: c.name,
        level: '',
        language: '',
        namespace: '',
      });
      written.push(...(await view.fromModel(catalog, layout, classes, dependency, owners, users).generate(layout, reachable)));
    }
    return written;
  }

  static start(argv = globalThis.process?.argv ?? [], entry = import.meta.url) {
    if (!super.start(argv, entry)) return false;
    void M1Catalog.load()
      .then(() => M1ComponentView.generateAll())
      .then((paths) => paths.forEach((p) => console.log(p)));
    return true;
  }

  defaults() {
    return {
      name: '',
      level: '',
      language: '',
      namespace: '',
    };
  }
}

M1ComponentView.start();
