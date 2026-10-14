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

  fromModel(catalog: M1Catalog, layout: M1Layout): this {
    const classes = [...catalog.classes(), catalog.placedModel()];
    const named = new Map(classes.map((c) => [c.name, c]));
    const centre = named.get(this.name);
    if (centre === undefined) throw new Error(`M1ComponentView: '${this.name}' is not a catalogued class`);
    if (!this.isComponent(centre, layout)) throw new Error(`M1ComponentView: '${this.name}' is not a component — only a UcpComponent gets a component diagram`);
    const units = classes.filter((c) => layout.ownerOf(c) === this.name);
    this.layered = {};
    for (const layer of ['layer2', 'layer3', 'layer4', 'layer5']) {
      const members = units.filter((u) => layout.layerOf(u) === layer);
      if (members.length > 0) this.layered[layer] = members;
    }
    const dependency = new M2AbstractDependency().init().over(catalog);
    const users = dependency.dependantsOfAll();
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
    const owners: string[] = []; // the class→component LIFT (plan ruling 5): ONE method for both sides — a class is replaced by the COMPONENT that owns it
    for (const name of names) {
      const c = named.get(name);
      if (c === undefined) continue;
      const owner = layout.ownerOf(c);
      if (owner !== this.name && !owners.includes(owner)) owners.push(owner);
    }
    return owners.map((o) => named.get(o)).filter((c): c is ClassModel => c !== undefined);
  }

  private ancestors(centre: ClassModel, named: Map<string, ClassModel>): ClassModel[] {
    const found: ClassModel[] = [];
    const queue = [centre];
    for (let n = queue.shift(); n !== undefined; n = queue.shift()) {
      for (const r of n.relationships) {
        if (r.kind !== 'generalization' && r.kind !== 'realization') continue;
        const up = named.get(this.bare(r.target));
        if (up === undefined || up === centre || found.includes(up)) continue;
        found.push(up);
        queue.push(up);
      }
    }
    return found;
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

  async generate(layout: M1Layout): Promise<string[]> {
    const pumlDir = new NodeJSFolder().init({ name: layout.componentFolder(this.name, 'src', 'puml').path });
    await pumlDir.create();
    const puml = pumlDir.file(`${this.name}.component.puml`);
    const source = this.toSource();
    await puml.writeAtomic(source);
    const server = new PlantUmlServer().init();
    if (!(await server.isReachable())) {
      console.log(`M1ComponentView: no PlantUML server at ${server.url} — ${this.name}.component.svg SKIPPED (visible skip)`);
      return [puml.path];
    }
    const svgDir = new NodeJSFolder().init({ name: layout.componentFolder(this.name, 'src', 'svg').path });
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
    const components = [...catalog.classes(), catalog.placedModel()].filter((c) => new M1ComponentView().isComponent(c, layout)); // derived from isComponent, never a hand list
    const written: string[] = [];
    for (const c of components) written.push(...(await new M1ComponentView().init({ name: c.name, level: '', language: '', namespace: '' }).fromModel(catalog, layout).generate(layout)));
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
      name: 'Web4MDA',
      level: '',
      language: '',
      namespace: '',
    };
  }
}

M1ComponentView.start();
