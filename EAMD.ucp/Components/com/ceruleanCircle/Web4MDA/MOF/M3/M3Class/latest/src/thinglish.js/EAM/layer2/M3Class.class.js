import { ClassModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/ClassModel.class.js';
import { M3Attribute } from '../../../../../../M3Attribute/latest/src/thinglish.js/EAM/layer2/M3Attribute.class.js';
import { M3Element } from '../../../../../../latest/src/thinglish.js/EAM/layer2/M3Element.class.js';
import { M3Method } from '../../../../../../M3Method/latest/src/thinglish.js/EAM/layer2/M3Method.class.js';
import { M3Relationship } from '../../../../../../M3Relationship/latest/src/thinglish.js/EAM/layer2/M3Relationship.class.js';

export class M3Class extends M3Element {
  relationships = [];
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3.M3Class';
  }

  static get typeArguments() {
    return { M3Element: [ClassModel] };
  }

  init(json = this.defaults()) {
    super.init(json);
    this.relationships = [this.contains(new M3Attribute().init()), this.contains(new M3Method().init()), this.contains(new M3Relationship().init())];
    return this;
  }

  get contained() {
    return this.relationships;
  }

  contains(target) {
    return new M3Relationship().init({
      name: `${this.name} contains ${target.name}`,
      kind: 'contains',
      source: this.name,
      target: target.name,
      multiplicity: '0..n',
      redefines: '',
      type: '',
      visibility: 'public',
      initializer: '',
    });
  }

  defaults() {
    return {
      name: 'M3Class',
      level: 'M3',
      language: '',
      namespace: '',
    };
  }
}

M3Class.start();
