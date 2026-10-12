import { ItemModel } from './ItemModel.class.js';

export class ParameterModel extends ItemModel {
  type = '';
  defaultValue = '';
  isOptional = false;
  isRest = false;
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }
}
