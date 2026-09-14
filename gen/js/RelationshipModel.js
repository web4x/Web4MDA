import { TypedModel } from './TypedModel.js';

export class RelationshipModel extends TypedModel {
  kind = '';
  source = '';
  target = '';
  constructor() {
    super();
  }
}
