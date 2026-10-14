import { Link } from '../../../../../../Link/latest/src/thinglish.ts/EAM/layer2/Link.class.js';
import { Ior } from '../../../../../../Ior/latest/src/thinglish.ts/EAM/layer2/Ior.class.js';
import { ScenarioUnitModel } from '../layer3/ScenarioUnitModel.class.js';
import { ScenarioIndex } from '../../../../../../ScenarioIndex/latest/src/thinglish.ts/EAM/layer2/ScenarioIndex.class.js';
import { SpecIteration } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/SpecIteration.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';

export class ScenarioUnit extends UcpComponent<ScenarioUnitModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.ScenarioUnit';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [ScenarioUnitModel] };
  }

  get ior(): Ior | null {
    return this.model.ior ?? null;
  }

  get ownerIor(): Ior | null {
    return this.model.ownerIor ?? null;
  }

  override get uuid(): string {
    const uuid = this.model.model?.uuid; // the payload is a JSON value (ruling 1): ask it, never trust a key's type
    return typeof uuid === 'string' ? uuid : '';
  }

  get links(): Link[] {
    return this.model.links ?? [];
  }

  get copies(): Ior[] {
    return this.model.copies ?? [];
  }

  get indexPath(): string {
    return `EAMD.ucp/Scenario/Index/${new ScenarioIndex().init().pathOf(this.uuid)}`;
  }

  get typePath(): string {
    const raw = this.model.model?.name;
    const name = (typeof raw === 'string' ? raw : '').split('/').join('_').split(' ').join('_'); // scenario.md link names: '/' and space -> '_'
    const id = this.ior?.typeId ?? null;
    if (id === null) throw new Error(`ScenarioUnit.typePath: unit ${this.uuid} has no TYPED ior — its type/ folders cannot be derived`);
    const folders = [...(id.namespace?.namespace ?? '').split('.'), id.name ?? '', id.version?.name ?? ''].filter((f) => f !== ''); // the type IOR's parts: dotted namespace -> nested folders (scenario.md §1, 2026-10-08)
    return `EAMD.ucp/Scenario/type/${folders.join('/')}/${name === '' ? '' : `${name}.`}${this.uuid}.scenario.json`; // <name>.<uuid>: unique BY CONSTRUCTION (S4); an empty name -> the uuid alone
  }

  toJSON(): { ior: string; iorComponents?: Array<Record<string, unknown>>; model: object; ownerIor: string } {
    // never-drop (spec 14 rule 6): the JSON carries tagged components ONLY for the unit's own ior — on any OTHER Ior they are
    // unrepresentable, so the unit REFUSES rather than silently dropping them (oopPO ruling; a JSON shape for them is Tron's call)
    const foreign = [this.ownerIor, ...this.copies, ...this.links.map((l) => l.ior)].filter((i) => i !== null && i.componentsJSON.length > 0);
    if (foreign.length > 0) {
      const error = new Error(`ScenarioUnit.toJSON: tagged components on an IOR other than the unit's own are unrepresentable in the unit JSON — ${foreign.map((i) => i?.toString()).join(', ')}`);
      error.name = 'UnrepresentableIorError';
      throw error;
    }
    const stored = this.model.toJSON?.() ?? {}; // the ONE generic by-reference form (spec/model-json.md Storage form): an Ior is its IOR string, a Link its canonical string (A3), tagged components NEXT TO the ior
    const components = Reflect.get(stored, 'iorComponents');
    return { ior: String(Reflect.get(stored, 'ior') ?? ''), ...(components === undefined || components === null ? {} : { iorComponents: components }), model: { ...Reflect.get(stored, 'model'), links: Reflect.get(stored, 'links'), copies: Reflect.get(stored, 'copies') }, ownerIor: String(Reflect.get(stored, 'ownerIor') ?? '') };
  }

  async save(): Promise<this> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioUnit.save');
  }

  async load(): Promise<this> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioUnit.load');
  }

  async link(path: string): Promise<this> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioUnit.link');
  }

  async unlink(path: string): Promise<this> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioUnit.unlink');
  }

  async copyTo(target: string): Promise<this> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioUnit.copyTo');
  }

  async sync(): Promise<this> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioUnit.sync');
  }

  async resolve(ior: Ior): Promise<ScenarioUnit> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioUnit.resolve');
  }

  static from(json: { ior: string; iorComponents?: Array<Record<string, unknown>>; model: { links?: string[]; copies?: string[]; [key: string]: unknown }; ownerIor: string }): ScenarioUnit {
    // reading back through the ONE generic reader (Model.init asks each end's class: Ior.fromReference, Link.fromReference - A3); the unit JSON
    // IS the stored form, handed over exactly as a disk read gives it (JSON text), never a second reader
    const { links = [], copies = [], ...rest } = json.model;
    const stored = { name: '', ior: json.ior === '' ? undefined : json.ior, iorComponents: json.iorComponents, ownerIor: json.ownerIor === '' ? undefined : json.ownerIor, links: links, copies: copies, model: rest };
    return new ScenarioUnit().init(JSON.parse(JSON.stringify(stored)));
  }
}

ScenarioUnit.start();
