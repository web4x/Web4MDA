import { Model } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import type { Init } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { RelationshipModel } from '../../../../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';
import { M2AbstractRelationship } from '../../../../../../M2AbstractRelationship/latest/src/ts/EAM/layer2/M2AbstractRelationship.js';
import { M3Relationship } from '../../../../../../../M3/M3Relationship/latest/src/ts/EAM/layer2/M3Relationship.js';

/**
 * M2 — a collection: a relationship end to MANY things (Tron: "a children collection which is a relationship
 * with multiplicity 0..n — so collection extends relationship"). Multiplicity `0..n` by default.
 * An instance of M3Relationship.
 */
export class M2AbstractCollection extends M2AbstractRelationship {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractCollection';
  }

  override get multiplicity(): RelationshipModel['multiplicity'] {
    return this.relationship.multiplicity === '' ? '0..n' : this.relationship.multiplicity;
  }

  protected override defaults(): Init<RelationshipModel> {
    return {
      ...super.defaults(),
      multiplicity: '0..n',
    };
  }
}

M2AbstractCollection.start();
