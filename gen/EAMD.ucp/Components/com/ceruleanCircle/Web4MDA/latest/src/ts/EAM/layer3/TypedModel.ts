import { Model } from './Model.js';
import type { RelationshipModel } from './RelationshipModel.js';

export abstract class TypedModel extends Model {
  uuid: string = crypto.randomUUID();
  references: RelationshipModel[] = [];
  name = '';
  constructor() {
    super();
  }
}
