import { ScenarioIndexModel } from '../layer3/ScenarioIndexModel.js';
import type { DefaultFile } from '../../../../../../DefaultFile/latest/src/ts/EAM/layer2/DefaultFile.js';
import { DefaultFolder } from '../../../../../../DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.js';
import type { ScenarioUnit } from '../../../../../../ScenarioUnit/latest/src/ts/EAM/layer2/ScenarioUnit.js';
import { SpecIteration } from '../../../../../../latest/src/ts/EAM/layer2/SpecIteration.js';

/**
 * ScenarioIndex — the folder `EAMD.ucp/Scenario/Index` (spec/scenario.md §4): `pathOf(uuid)` = five single-hex-char
 * directories + `<uuid>.scenario.json` (SC2). Storage, retrieval, linking and copying are stubs (S3).
 */
export class ScenarioIndex extends DefaultFolder {
  constructor() {
    super();
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [ScenarioIndexModel] };
  }

  pathOf(uuid: string): string {
    return `${[...uuid.slice(0, 5)].join('/')}/${uuid}.scenario.json`;
  }

  async put(unit: ScenarioUnit): Promise<this> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.put');
  }

  async get(uuid: string): Promise<ScenarioUnit> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.get');
  }

  async has(uuid: string): Promise<boolean> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.has');
  }

  override async remove(uuid: string = ''): Promise<this> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.remove');
  }

  override async list(): Promise<Array<DefaultFile | DefaultFolder>> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.list');
  }

  async link(unit: ScenarioUnit, path: string): Promise<this> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.link');
  }

  async unlink(path: string): Promise<this> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.unlink');
  }

  async copy(unit: ScenarioUnit, target: string): Promise<this> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.copy');
  }

  async sync(unit: ScenarioUnit): Promise<this> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.sync');
  }

  async unitFor(file: DefaultFile): Promise<ScenarioUnit> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.unitFor');
  }
}

ScenarioIndex.start();
