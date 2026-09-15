import { ItemModel } from './ItemModel.class.js';

export class RelationshipModel extends ItemModel {
  kind: 'contains' | '' = '';
  source = '';
  target = '';
  constructor() {
    super();
  }
}
