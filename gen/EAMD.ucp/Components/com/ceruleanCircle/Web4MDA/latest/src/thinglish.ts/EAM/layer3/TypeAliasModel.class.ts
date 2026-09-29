import { ItemModel } from './ItemModel.class.js';

export class TypeAliasModel extends ItemModel {
  typeParameters: string[] = [];
  definition = '';
  constructor() {
    super();
  }
}
