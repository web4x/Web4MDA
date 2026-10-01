import { ScenarioUnitModel } from '../layer3/ScenarioUnitModel.js';
import { ScenarioIndex } from '../../../../../../ScenarioIndex/latest/src/ts/EAM/layer2/ScenarioIndex.js';
import { SpecIteration } from '../../../../../../latest/src/ts/EAM/layer2/SpecIteration.js';
import { UcpComponent } from '../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

/**
 * ScenarioUnit — one `scenario.json` (spec/scenario.md §2): exactly `ior`, `model`, `ownerIor`; identity = `model.uuid`.
 * Implemented: the getters and the derived `indexPath` / `typePath` / `toJSON()`; storage and linking are stubs (S3).
 */
export class ScenarioUnit extends UcpComponent<ScenarioUnitModel> {
  constructor() {
    super();
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [ScenarioUnitModel] };
  }

  get ior(): string {
    return this.model.ior ?? '';
  }

  get ownerIor(): string {
    return this.model.ownerIor ?? '';
  }

  override get uuid(): string {
    return this.model.model?.uuid ?? '';
  }

  get links(): string[] {
    return this.model.model?.links ?? [];
  }

  get copies(): string[] {
    return this.model.model?.copies ?? [];
  }

  get indexPath(): string {
    return `EAMD.ucp/Scenario/Index/${new ScenarioIndex().init().pathOf(this.uuid)}`;
  }

  get typePath(): string {
    const speakable = this.model.model?.name || this.uuid;
    return `EAMD.ucp/Scenario/type/${this.ior.split('/').slice(3).join('/')}/${speakable}.scenario.json`;
  }

  toJSON(): { ior: string; model: object; ownerIor: string } {
    return { ior: this.ior, model: this.model.model ?? { links: [], copies: [] }, ownerIor: this.ownerIor };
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

  async resolve(ior: string): Promise<ScenarioUnit> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioUnit.resolve');
  }
}

ScenarioUnit.start();
