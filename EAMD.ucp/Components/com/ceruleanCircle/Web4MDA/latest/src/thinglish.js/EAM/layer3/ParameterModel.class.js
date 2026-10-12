import { ItemModel } from './ItemModel.class.js';

export class ParameterModel extends ItemModel {
  type = '';
  defaultValue = '';
  isOptional = false;
  isRest = false;
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA';
  }
}
