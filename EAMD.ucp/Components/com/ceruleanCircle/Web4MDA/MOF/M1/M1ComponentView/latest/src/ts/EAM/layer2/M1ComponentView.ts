import { ClassModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import type { Init } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { M1Catalog } from '../../../../../../M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Layout } from '../../../../../../M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';
import { M2AbstractDependency } from '../../../../../../../M2/M2AbstractDependency/latest/src/ts/EAM/layer2/M2AbstractDependency.js';
import { M2PlantUmlClass } from '../../../../../../../M2/M2PlantUmlClass/latest/src/ts/EAM/layer2/M2PlantUmlClass.js';
import { NodeJSFolder } from '../../../../../../../../DefaultFolder/latest/src/ts/EAM/layer2/NodeJSFolder.js';
import { PlantUmlServer } from '../../../../../../../../PlantUmlServer/latest/src/ts/EAM/layer2/PlantUmlServer.js';
import { UcpComponent } from '../../../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

/**
 * M1ComponentView — the component view of ONE UcpComponent (plan 2026-10-13 rulings 4-5): its units by layer in the centre,
 * the full inheritance tree above, the components it depends on left, the components depending on it right, its direct
 * subclasses below. Computed FROM THE MODEL (catalog + layout + stored dependencies), never parsed from source; the boxes
 * come from `M2PlantUmlClass.componentSource`. The class→component lift is ONE method (`lift`), used for both sides.
 */
export class M1ComponentView extends UcpComponent<ClassModel> {
  private centreModel: ClassModel | undefined = undefined;
  private layered: Record<string, ClassModel[]> = {};
  private aboveNodes: ClassModel[] = [];
  private leftNodes: ClassModel[] = [];
  private rightNodes: ClassModel[] = [];
  private belowNodes: ClassModel[] = [];
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M1';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M1.M1ComponentView';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [ClassModel] };
  }

  fromModel(catalog: M1Catalog, layout: M1Layout, classes: ClassModel[] = [...catalog.classes(), catalog.placedModel()], dependency: M2AbstractDependency = new M2AbstractDependency().init().over(catalog), owners: Map<string, string> = new Map(classes.map((c) => [c.name, layout.ownerOf(c)])), users: Map<string, string[]> = dependency.dependantsOfAll()): this {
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

  isComponent(c: ClassModel, layout: M1Layout): boolean {
    return layout.ownerOf(c) === c.name; // a component is a class that OWNS ITSELF — every UcpComponent and the Package (Tron: packages are components composed of components)
  }

  private lift(names: string[], named: Map<string, ClassModel>, layout: M1Layout): ClassModel[] {
    const owners = new Set(names.map((name) => named.get(name)).filter((c) => c !== undefined).map((c) => layout.ownerOf(c))); // the class→component LIFT (plan ruling 5): ONE method for both sides — a class is replaced by the COMPONENT that owns it
    owners.delete(this.name);
    return [...owners].map((o) => named.get(o)).filter((c) => c !== undefined);
  }

  private ancestors(centre: ClassModel, named: Map<string, ClassModel>): ClassModel[] {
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

  private bare(type: string): string {
    return type.replace(/<.*>$/, '');
  }

  get units(): string[] {
    return Object.values(this.layered).flat().map((c) => c.name);
  }

  get above(): string[] {
    return this.aboveNodes.map((c) => c.name);
  }

  get left(): string[] {
    return this.leftNodes.map((c) => c.name);
  }

  get right(): string[] {
    return this.rightNodes.map((c) => c.name);
  }

  get below(): string[] {
    return this.belowNodes.map((c) => c.name);
  }

  toSource(): string {
    if (this.centreModel === undefined) throw new Error(`M1ComponentView: '${this.name}' has no model yet — call fromModel(catalog, layout) first`);
    return new M2PlantUmlClass().init().componentSource(this.centreModel, this.layered, this.aboveNodes, this.leftNodes, this.rightNodes, this.belowNodes);
  }

  async generate(layout: M1Layout, reachable: boolean | undefined = undefined): Promise<string[]> {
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

  static async generateAll(): Promise<string[]> {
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

  static override start(argv: readonly string[] = globalThis.process?.argv ?? [], entry: string = import.meta.url): boolean {
    if (!super.start(argv, entry)) return false;
    void M1Catalog.load()
      .then(() => M1ComponentView.generateAll())
      .then((paths) => paths.forEach((p) => console.log(p)));
    return true;
  }

  protected override defaults(): Init<ClassModel> {
    return {
      name: '',
      level: '',
      language: '',
      namespace: '',
    };
  }
}

M1ComponentView.start();
