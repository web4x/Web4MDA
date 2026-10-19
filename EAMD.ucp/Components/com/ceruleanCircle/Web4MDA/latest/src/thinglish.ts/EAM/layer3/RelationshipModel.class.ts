import { Defaults } from '../layer2/Defaults.class.js';
import { ItemModel } from './ItemModel.class.js';

export class RelationshipModel extends ItemModel {
  kind: 'contains' | 'containedBy' | 'part' | 'references' | 'generalization' | 'realization' | 'instanceOf' | 'dependency' | 'derived' | 'nesting' | '' = '';
  source: string = '';
  target: string = '';
  multiplicity: '0..1' | '0..n' | '1' | '1..n' | '' = '';
  redefines: string = '';
  type: string = '';
  visibility: 'public' | 'protected' | 'private' = 'public';
  initializer: string = '';
  isTypeOnly: boolean = false;
  position: number = Defaults.position;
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
