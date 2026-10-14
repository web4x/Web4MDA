import { Model } from './Model.class.js';
import type { RelationshipModel } from './RelationshipModel.class.js';

export abstract class ModelUnit extends Model {
  uuid: string = crypto.randomUUID();
  references: RelationshipModel[] = [];
  name: string = '';
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get partEnds(): Record<string, string> {
    return { references: 'RelationshipModel' };
  }
}
