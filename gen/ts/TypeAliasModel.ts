import { ItemModel } from './ItemModel.js';

export class TypeAliasModel extends ItemModel {
  typeParameters: string[] = [];
  definition = '';
  constructor() {
    super();
  }
}
