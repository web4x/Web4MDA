import { ItemModel } from './ItemModel.js';

export class RelationshipModel extends ItemModel {
  kind = '';
  source = '';
  target = '';
  constructor() {
    super();
  }
}
