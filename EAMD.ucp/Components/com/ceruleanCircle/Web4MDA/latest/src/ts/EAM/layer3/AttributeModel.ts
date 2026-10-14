import { FieldModel } from './FieldModel.js';

/** The model of one attribute of an M1 class: unit data. A SIBLING of `StateModel` under `FieldModel` (oopPO STATE ruling 2). */
export class AttributeModel extends FieldModel {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  get isState(): false {
    return false;
  }
}
