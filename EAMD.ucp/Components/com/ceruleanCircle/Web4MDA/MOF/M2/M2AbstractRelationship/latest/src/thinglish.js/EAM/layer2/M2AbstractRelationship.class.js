import { Model } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/Model.class.js';
import { RelationshipModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/RelationshipModel.class.js';
import { UcpComponent } from '../../../../../../../../latest/src/thinglish.js/EAM/layer2/UcpComponent.class.js';
import { M3Relationship } from '../../../../../../../M3/M3Relationship/latest/src/thinglish.js/EAM/layer2/M3Relationship.class.js';

export class M2AbstractRelationship extends UcpComponent {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractRelationship';
  }

  static get typeArguments() {
    return { UcpComponent: [RelationshipModel] };
  }

  get relationship() {
    return this.model instanceof RelationshipModel ? this.model : new RelationshipModel();
  }

  get kind() {
    return this.relationship.kind;
  }

  get source() {
    return this.relationship.source;
  }

  get target() {
    return this.relationship.target;
  }

  get redefines() {
    return this.relationship.redefines;
  }

  get initializer() {
    return this.relationship.initializer;
  }

  get declaredType() {
    return this.relationship.type;
  }

  get visibility() {
    return this.relationship.visibility;
  }

  get multiplicity() {
    return this.relationship.multiplicity === '' ? '0..1' : this.relationship.multiplicity;
  }

  get isMany() {
    return this.multiplicity.endsWith('n');
  }

  get isOptional() {
    return this.multiplicity.startsWith('0');
  }

  toSource() {
    return `${this.name}: ${this.target} ${this.multiplicity}`;
  }

  defaults() {
    return {
      name: '',
      kind: '',
      source: '',
      target: '',
      multiplicity: '0..1',
      redefines: '',
      type: '',
      visibility: 'public',
      initializer: '',
    };
  }

  static get incorporates() {
    return RelationshipModel; // the ONE authored mark (plan 2026-10-11 ruling 4): a stored RelationshipModel unit is typed by THIS component; M2AbstractCollection/Dependency inherit it, own none
  }
}

M2AbstractRelationship.start();
