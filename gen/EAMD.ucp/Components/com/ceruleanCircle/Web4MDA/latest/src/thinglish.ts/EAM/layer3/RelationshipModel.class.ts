import { ItemModel } from './ItemModel.class.js';

export class RelationshipModel extends ItemModel {
  kind: 'contains' | 'containedBy' | 'references' | 'generalization' | 'realization' | 'instanceOf' | '' = '';
  source = '';
  target = '';
  multiplicity: '0..1' | '0..n' | '1' | '1..n' | '' = '';
  redefines = '';
  constructor() {
    super();
  }
}
