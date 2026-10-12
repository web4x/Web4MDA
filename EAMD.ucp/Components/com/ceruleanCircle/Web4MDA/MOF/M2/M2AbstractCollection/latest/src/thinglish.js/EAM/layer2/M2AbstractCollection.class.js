import { Model } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/Model.class.js';
import { RelationshipModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/RelationshipModel.class.js';
import { M2AbstractRelationship } from '../../../../../../M2AbstractRelationship/latest/src/thinglish.js/EAM/layer2/M2AbstractRelationship.class.js';
import { M3Relationship } from '../../../../../../../M3/M3Relationship/latest/src/thinglish.js/EAM/layer2/M3Relationship.class.js';

export class M2AbstractCollection extends M2AbstractRelationship {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractCollection';
  }

  get multiplicity() {
    return this.relationship.multiplicity === '' ? '0..n' : this.relationship.multiplicity;
  }

  defaults() {
    return {
      ...super.defaults(),
      multiplicity: '0..n',
    };
  }
}

M2AbstractCollection.start();
