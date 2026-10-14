import { FieldModel } from './FieldModel.class.js';

export class AttributeModel extends FieldModel {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  get isState() {
    return false;
  }
}
