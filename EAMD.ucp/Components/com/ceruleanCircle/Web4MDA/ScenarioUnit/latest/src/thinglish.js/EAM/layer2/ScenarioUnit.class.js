import { Link } from '../../../../../../Link/latest/src/thinglish.js/EAM/layer2/Link.class.js';
import { Ior } from '../../../../../../Ior/latest/src/thinglish.js/EAM/layer2/Ior.class.js';
import { ScenarioUnitModel } from '../layer3/ScenarioUnitModel.class.js';
import { ScenarioIndex } from '../../../../../../ScenarioIndex/latest/src/thinglish.js/EAM/layer2/ScenarioIndex.class.js';
import { SpecIteration } from '../../../../../../latest/src/thinglish.js/EAM/layer2/SpecIteration.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.js/EAM/layer2/UcpComponent.class.js';

export class ScenarioUnit extends UcpComponent {
  constructor() {
    super();
  }

  static get namespace() {
    return 'Web4MDA';
  }

  static get typeArguments() {
    return { UcpComponent: [ScenarioUnitModel] };
  }

  get ior() {
    return this.model.ior;
  }

  get ownerIor() {
    return this.model.ownerIor;
  }

  get uuid() {
    return this.model.model?.uuid ?? '';
  }

  get links() {
    return this.model.links ?? [];
  }

  get copies() {
    return this.model.copies ?? [];
  }

  get indexPath() {
    return `EAMD.ucp/Scenario/Index/${new ScenarioIndex().init().pathOf(this.uuid)}`;
  }

  get typePath() {
    const speakable = this.model.model?.name || this.uuid;
    const key = this.ior?.typeId?.toString() ?? this.ior?.objectKey?.toString() ?? ''; // from the TYPED parts, never a split of the string
    return `EAMD.ucp/Scenario/type/${key}/${speakable}.scenario.json`;
  }

  toJSON() {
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

  async save() {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioUnit.save');
  }

  async load() {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioUnit.load');
  }

  async link(path) {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioUnit.link');
  }

  async unlink(path) {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioUnit.unlink');
  }

  async copyTo(target) {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioUnit.copyTo');
  }

  async sync() {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioUnit.sync');
  }

  async resolve(ior) {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioUnit.resolve');
  }

  static from(json) {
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
