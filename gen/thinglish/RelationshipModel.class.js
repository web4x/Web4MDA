import { ItemModel } from './ItemModel.class.js';

export class RelationshipModel extends ItemModel {
  kind = '';
  source = '';
  target = '';
  constructor() {
    super();
  }
}
