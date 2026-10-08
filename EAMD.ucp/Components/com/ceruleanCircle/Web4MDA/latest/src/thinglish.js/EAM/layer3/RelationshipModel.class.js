import { ItemModel } from './ItemModel.class.js';

export class RelationshipModel extends ItemModel {
  kind = '';
  source = '';
  target = '';
  multiplicity = '';
  redefines = '';
  initializer = '';
  constructor() {
    super();
  }

  static get namespace() {
    return 'Web4MDA';
  }
}
