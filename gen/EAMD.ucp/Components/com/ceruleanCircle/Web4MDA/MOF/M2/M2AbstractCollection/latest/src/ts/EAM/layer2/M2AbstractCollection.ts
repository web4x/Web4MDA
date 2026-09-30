import { Model } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import type { Init } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { RelationshipModel } from '../../../../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';
import { M2AbstractRelationship } from '../../../../../../M2AbstractRelationship/latest/src/ts/EAM/layer2/M2AbstractRelationship.js';
import { M3Relationship } from '../../../../../../../M3/M3Relationship/latest/src/ts/EAM/layer2/M3Relationship.js';

export class M2AbstractCollection extends M2AbstractRelationship {
  constructor() {
    super();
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
