import { Model } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import type { Init } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { RelationshipModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/RelationshipModel.class.js';
import { M2AbstractRelationship } from '../../../../../../M2AbstractRelationship/latest/src/thinglish.ts/EAM/layer2/M2AbstractRelationship.class.js';
import { M3Relationship } from '../../../../../../../M3/M3Relationship/latest/src/thinglish.ts/EAM/layer2/M3Relationship.class.js';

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
