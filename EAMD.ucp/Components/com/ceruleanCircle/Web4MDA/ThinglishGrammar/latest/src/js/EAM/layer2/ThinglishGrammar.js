import { Namespace } from '../../../../../../Namespace/latest/src/js/EAM/layer2/Namespace.js';
import { M3Attribute } from '../../../../../../MOF/M3/M3Attribute/latest/src/js/EAM/layer2/M3Attribute.js';
import { M3Class } from '../../../../../../MOF/M3/M3Class/latest/src/js/EAM/layer2/M3Class.js';
import { M3Method } from '../../../../../../MOF/M3/M3Method/latest/src/js/EAM/layer2/M3Method.js';
import { M3Relationship } from '../../../../../../MOF/M3/M3Relationship/latest/src/js/EAM/layer2/M3Relationship.js';
import { Version } from '../../../../../../Version/latest/src/js/EAM/layer2/Version.js';
import { ThinglishGrammarModel } from '../layer3/ThinglishGrammarModel.js';
import { UcpComponent } from '../../../../../../latest/src/js/EAM/layer2/UcpComponent.js';

export class ThinglishGrammar extends UcpComponent {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.ThinglishGrammar';
  }

  static get typeArguments() {
    return { UcpComponent: [ThinglishGrammarModel] };
  }

  get ebnf() {
    return this.model.ebnf ?? '';
  }

  get keywords() {
    const values = [...this.versionValues, ...this.valueLiterals];
    return [...new Set([...this.ebnf.matchAll(/"([A-Za-z]+)"/g)].map((t) => t[1] ?? ''))].filter((k) => !values.includes(k));
  }

  get versionValues() {
    const production = /^version\s*=([^;]*);/m.exec(this.ebnf)?.[1] ?? '';
    return [...production.matchAll(/"([A-Za-z]+)"/g)].map((t) => t[1] ?? '');
  }

  get valueLiterals() {
    return [...this.ebnf.matchAll(/"\|"\s*,\s*"([A-Za-z]+)"/g)].map((t) => t[1] ?? '');
  }

  get elements() {
    return this.model.elements ?? {};
  }

  get held() {
    return this.model.held ?? {};
  }

  elementOf(keyword) {
    const m3 = { M3Attribute, M3Class, M3Method, M3Relationship };
    return Reflect.get(m3, this.elements[keyword] ?? '');
  }

  versionOf(value) {
    return Version.named(value, this);
  }

  get instances() {
    return this.model.instances ?? {};
  }

  get modifiers() {
    // SC8 (Step A, G1/G4): a modifier or relationship-kind keyword maps to ATTRIBUTES of M3 elements — never an element itself
    return this.model.modifiers ?? {};
  }

  namespaceOf(value) {
    return Namespace.declare(value, this);
  }
}

ThinglishGrammar.start();
