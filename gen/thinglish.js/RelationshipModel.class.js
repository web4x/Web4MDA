import { ItemModel } from './ItemModel.class.js';

export class RelationshipModel extends ItemModel {
  kind = '';
  source = '';
  target = '';
  multiplicity = '';
  constructor() {
    super();
  }
}
