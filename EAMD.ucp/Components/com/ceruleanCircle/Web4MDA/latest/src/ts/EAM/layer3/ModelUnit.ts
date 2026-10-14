import { Model } from './Model.js';
import type { RelationshipModel } from './RelationshipModel.js';

/**
 * ModelUnit — the typed abstract model (Tron, D1): every attribute a class's model always has
 * (`uuid`, `name`) lives HERE, not on `Model`, so the empty JSON `{}` stays a legal `Model`
 * before `init()`. Every concrete `XModel` extends ModelUnit; every model is identified at birth.
 */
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

  /** S2 (spec/model-json.md storage rule C): this model's PART members → part class name, generated from M1Catalog.partEnds. */
  static get partEnds(): Record<string, string> {
    return { references: 'RelationshipModel' };
  }
}
