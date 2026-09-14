import { TypedModel } from './TypedModel.js';

export class RelationshipModel extends TypedModel {
  kind: 'contains' | '' = '';
  source = '';
  target = '';
  constructor() {
    super();
  }
}
