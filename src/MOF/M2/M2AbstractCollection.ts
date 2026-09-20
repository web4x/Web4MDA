import { Model } from '../../Model.js';
import { RelationshipModel } from '../../RelationshipModel.js';
import { M2AbstractRelationship } from './M2AbstractRelationship.js';
import { M3Relationship } from '../M3/M3Relationship.js';

/**
 * M2 — a collection: a relationship end to MANY things (Tron: "a children collection which is a relationship
 * with multiplicity 0..n — so collection extends relationship"). Multiplicity `0..n` by default.
 * An instance of M3Relationship.
 */
export class M2AbstractCollection extends M2AbstractRelationship {
  constructor() {
    super();
  }

  /** An instance of this M2 collection, created by M3Relationship (M2 uses M3 to instantiate itself). */
  static override create(model?: Model): M2AbstractCollection {
    return new M3Relationship().init().instantiate(M2AbstractCollection, model);
  }

  override get multiplicity(): RelationshipModel['multiplicity'] {
    return this.relationship.multiplicity === '' ? '0..n' : this.relationship.multiplicity;
  }

  protected override defaultModel(): Model {
    return new RelationshipModel().init({
      name: '',
      kind: '',
      source: '',
      target: '',
      multiplicity: '0..n',
      redefines: '',
    });
  }
}
