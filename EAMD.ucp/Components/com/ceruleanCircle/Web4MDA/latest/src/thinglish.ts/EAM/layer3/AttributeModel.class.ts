import { FieldModel } from './FieldModel.class.js';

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
