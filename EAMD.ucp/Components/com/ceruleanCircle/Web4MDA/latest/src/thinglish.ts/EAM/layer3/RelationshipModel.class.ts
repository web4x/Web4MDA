import { ItemModel } from './ItemModel.class.js';

export class RelationshipModel extends ItemModel {
  kind: 'contains' | 'containedBy' | 'references' | 'generalization' | 'realization' | 'instanceOf' | 'dependency' | '' = '';
  source = '';
  target = '';
  multiplicity: '0..1' | '0..n' | '1' | '1..n' | '' = '';
  redefines = '';
  initializer = '';
  isTypeOnly = false;
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }
}
