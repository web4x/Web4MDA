import { SpecIterationModel } from '../layer3/SpecIterationModel.js';
import { UcpComponent } from '../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

/**
 * SpecIteration — the ONE named stub error of spec 13 (S2, S3): every member whose body is "implemented in the following
 * spec iteration" fails through `fail('X.y')`, so the message, the error name and the spec pointer have ONE owner.
 */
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
