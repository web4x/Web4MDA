import { SpecIterationModel } from '../layer3/SpecIterationModel.class.js';
import { UcpUnit } from './UcpUnit.class.js';

export class SpecIteration extends UcpUnit {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get typeArguments() {
    return { UcpUnit: [SpecIterationModel] };
  }

  defaultModel() {
    return new SpecIterationModel();
  }

  fail(member) {
    const error = new Error(`${member}: implemented in the following spec iteration (spec/scenario.md)`);
    error.name = 'SpecIteration';
    throw error;
  }
}

SpecIteration.start();
