import { Model } from './Model.class.js';
import type { RelationshipModel } from './RelationshipModel.class.js';

export abstract class TypedModel extends Model {
  uuid: string = crypto.randomUUID();
  references: RelationshipModel[] = [];
  name = '';
  constructor() {
    super();
  }
}
