import { SpecIterationModel } from '../layer3/SpecIterationModel.js';
import { UcpUnit } from './UcpUnit.js';

/**
 * SpecIteration — the ONE named stub error of spec 13 (S2, S3): every member whose body is "implemented in the following
 * spec iteration" fails through `fail('X.y')`. A Package class over UcpUnit (not a component), so UcpComponent and the
 * file units can use it without an import cycle (S3).
 */
export class SpecIteration extends UcpUnit<SpecIterationModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpUnit: [SpecIterationModel] };
  }

  protected defaultModel(): SpecIterationModel {
    return new SpecIterationModel();
  }

  fail(member: string): never {
    const error = new Error(`${member}: implemented in the following spec iteration (spec/scenario.md)`);
    error.name = 'SpecIteration';
    throw error;
  }
}

SpecIteration.start();
