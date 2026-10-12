import { ItemModel } from './ItemModel.class.js';

export class Web4MDAModel extends ItemModel {
  displayName = 'Web4 MDA';
  icon = 'symbol-structure';
  badge = 'M1';
  description = 'Web4 Model-Driven Architecture';
  version = '0.1.0';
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
