import { SpecIterationModel } from '../layer3/SpecIterationModel.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';

export class SpecIteration extends UcpComponent<SpecIterationModel> {
  constructor() {
    super();
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [SpecIterationModel] };
  }

  fail(member: string): never {
    const error = new Error(`${member}: implemented in the following spec iteration (spec/scenario.md)`);
    error.name = 'SpecIteration';
    throw error;
  }
}

SpecIteration.start();
