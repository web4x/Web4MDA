import { ItemModel } from './ItemModel.class.js';

export class ImportModel extends ItemModel {
  declaredBy = '';
  isInterface = false;
  isTypeOnly = false;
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
