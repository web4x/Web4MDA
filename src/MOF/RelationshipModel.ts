import { TypedModel } from '../TypedModel.js';

/**
 * The model of one relationship between two elements at any MOF level.
 * M3: `M3Class contains M3Attribute`, `M3Class contains M3Method`. `source`/`target` name the elements.
 */
export class RelationshipModel extends TypedModel {
  kind: 'contains' | '' = '';
  source = '';
  target = '';

  constructor() {
    super();
  }
}
