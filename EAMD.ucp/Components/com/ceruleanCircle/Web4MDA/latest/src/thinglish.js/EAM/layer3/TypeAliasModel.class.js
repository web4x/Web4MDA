import { ItemModel } from './ItemModel.class.js';

export class TypeAliasModel extends ItemModel {
  typeParameters = [];
  definition = '';
  constructor() {
    super();
  }

  static get namespace() {
    return 'Web4MDA';
  }
}
