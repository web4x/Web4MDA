import { RelationshipModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/RelationshipModel.class.js';
import { M3Element } from '../../../../../../latest/src/thinglish.js/EAM/layer2/M3Element.class.js';

export class M3Relationship extends M3Element {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3.M3Relationship';
  }

  static get typeArguments() {
    return { M3Element: [RelationshipModel] };
  }

  get kind() {
    return this.model.kind ?? '';
  }

  get source() {
    return this.model.source ?? '';
  }

  get target() {
    return this.model.target ?? '';
  }

  opposite(name) {
    return new RelationshipModel().init({
      name: name,
      kind: this.kind,
      source: this.target,
      target: this.source,
      multiplicity: '0..n',
      redefines: '',
      type: '',
      visibility: 'public',
      initializer: '',
    });
  }

  defaults() {
    return {
      name: 'M3Relationship',
      kind: '',
      source: '',
      target: '',
      multiplicity: '',
      redefines: '',
      type: '',
      visibility: 'public',
      initializer: '',
    };
  }
}

M3Relationship.start();
