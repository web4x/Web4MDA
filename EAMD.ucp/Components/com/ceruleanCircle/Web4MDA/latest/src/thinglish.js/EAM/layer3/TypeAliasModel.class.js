import { ItemModel } from './ItemModel.class.js';

export class TypeAliasModel extends ItemModel {
  typeParameters = [];
  definition = '';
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
