import { Model } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import type { Init } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { RelationshipModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/RelationshipModel.class.js';
import { UcpComponent } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';
import { M3Relationship } from '../../../../../../../M3/M3Relationship/latest/src/thinglish.ts/EAM/layer2/M3Relationship.class.js';

export class M2AbstractRelationship extends UcpComponent<RelationshipModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractRelationship';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [RelationshipModel] };
  }

  get relationship(): RelationshipModel {
    return this.model instanceof RelationshipModel ? this.model : new RelationshipModel();
  }

  get kind(): RelationshipModel['kind'] {
    return this.relationship.kind;
  }

  get source(): string {
    return this.relationship.source;
  }

  get target(): string {
    return this.relationship.target;
  }

  get redefines(): string {
    return this.relationship.redefines;
  }

  get initializer(): string {
    return this.relationship.initializer;
  }

  get declaredType(): string {
    return this.relationship.type;
  }

  get visibility(): RelationshipModel['visibility'] {
    return this.relationship.visibility;
  }

  get multiplicity(): RelationshipModel['multiplicity'] {
    return this.relationship.multiplicity === '' ? '0..1' : this.relationship.multiplicity;
  }

  get isMany(): boolean {
    return this.multiplicity.endsWith('n');
  }

  get isOptional(): boolean {
    return this.multiplicity.startsWith('0');
  }

  toSource(): string {
    return `${this.name}: ${this.target} ${this.multiplicity}`;
  }

  protected override defaults(): Init<RelationshipModel> {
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

  static get incorporates(): typeof RelationshipModel {
    return RelationshipModel; // the ONE authored mark (plan 2026-10-11 ruling 4): a stored RelationshipModel unit is typed by THIS component; M2AbstractCollection/Dependency inherit it, own none
  }
}

M2AbstractRelationship.start();
