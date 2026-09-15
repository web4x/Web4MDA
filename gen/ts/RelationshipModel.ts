import { ItemModel } from './ItemModel.js';

export class RelationshipModel extends ItemModel {
  kind: 'contains' | '' = '';
  source = '';
  target = '';
  constructor() {
    super();
  }
}
