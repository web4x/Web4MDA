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
    return 'Web4MDA';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [ScenarioUnitModel] };
  }

  get ior(): Ior | undefined {
    return this.model.ior;
  }

  get ownerIor(): Ior | undefined {
    return this.model.ownerIor;
  }

  override get uuid(): string {
    return this.model.model?.uuid ?? '';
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
    const speakable = this.model.model?.name || this.uuid;
    const key = this.ior?.typeId?.toString() ?? this.ior?.objectKey?.toString() ?? ''; // from the TYPED parts, never a split of the string
    return `EAMD.ucp/Scenario/type/${key}/${speakable}.scenario.json`;
  }

  toJSON(): { ior: string; iorComponents?: Array<Record<string, unknown>>; model: object; ownerIor: string } {
    // never-drop (spec 14 rule 6): the JSON carries tagged components ONLY for the unit's own ior — on any OTHER Ior they are
    // unrepresentable, so the unit REFUSES rather than silently dropping them (oopPO ruling; a JSON shape for them is Tron's call)
    const foreign = [this.ownerIor, ...this.copies, ...this.links.map((l) => l.ior)].filter((i) => i !== undefined && i.componentsJSON.length > 0);
    if (foreign.length > 0) {
      const error = new Error(`ScenarioUnit.toJSON: tagged components on an IOR other than the unit's own are unrepresentable in the unit JSON — ${foreign.map((i) => i?.toString()).join(', ')}`);
      error.name = 'UnrepresentableIorError';
      throw error;
    }
    const components = this.ior?.componentsJSON ?? []; // spec 14 rule 6: NEXT TO the IOR string, and only when there are any (byte-identical otherwise)
    return { ior: this.ior?.toString() ?? '', ...(components.length === 0 ? {} : { iorComponents: components }), model: { ...this.model.model, links: this.links.map((l) => l.toString()), copies: this.copies.map((c) => c.toString()) }, ownerIor: this.ownerIor?.toString() ?? '' };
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
    // reading back: every IOR-valued member through Ior.parse / Link.parse — the JSON stays the string form (spec 14 rule 3)
    const { links = [], copies = [], ...rest } = json.model;
    return new ScenarioUnit().init({
      name: '',
      ior: json.ior === '' ? undefined : Ior.parse(json.ior).withComponents(json.iorComponents ?? []),
      ownerIor: json.ownerIor === '' ? undefined : Ior.parse(json.ownerIor),
      links: links.map((l) => Link.parse(l)),
      copies: copies.map((c) => Ior.parse(c)),
      model: rest,
    });
  }
}

ScenarioUnit.start();
