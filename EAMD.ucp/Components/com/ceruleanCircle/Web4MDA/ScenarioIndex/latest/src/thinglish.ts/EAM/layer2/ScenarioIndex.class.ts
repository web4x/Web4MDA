import { InternetProfile } from '../../../../../../Ior/InternetProfile/latest/src/thinglish.ts/EAM/layer2/InternetProfile.class.js';
import { ScenarioIndexModel } from '../layer3/ScenarioIndexModel.class.js';
import type { DefaultFile } from '../../../../../../DefaultFile/latest/src/thinglish.ts/EAM/layer2/DefaultFile.class.js';
import { DefaultFolder } from '../../../../../../DefaultFolder/latest/src/thinglish.ts/EAM/layer2/DefaultFolder.class.js';
import type { ScenarioUnit } from '../../../../../../ScenarioUnit/latest/src/thinglish.ts/EAM/layer2/ScenarioUnit.class.js';
import { SpecIteration } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/SpecIteration.class.js';

export class ScenarioIndex extends DefaultFolder {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'Web4MDA';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [ScenarioIndexModel] };
  }

  get profile(): InternetProfile | undefined {
    const m = this.model;
    return m instanceof ScenarioIndexModel ? m.profile : undefined;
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
