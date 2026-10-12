import { SpecIterationModel } from '../layer3/SpecIterationModel.class.js';
import { UcpUnit } from './UcpUnit.class.js';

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
