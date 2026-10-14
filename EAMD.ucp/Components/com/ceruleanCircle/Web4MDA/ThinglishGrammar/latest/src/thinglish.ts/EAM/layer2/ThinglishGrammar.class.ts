import { Namespace } from '../../../../../../Namespace/latest/src/thinglish.ts/EAM/layer2/Namespace.class.js';
import { M3Attribute } from '../../../../../../MOF/M3/M3Attribute/latest/src/thinglish.ts/EAM/layer2/M3Attribute.class.js';
import { M3Class } from '../../../../../../MOF/M3/M3Class/latest/src/thinglish.ts/EAM/layer2/M3Class.class.js';
import { M3Method } from '../../../../../../MOF/M3/M3Method/latest/src/thinglish.ts/EAM/layer2/M3Method.class.js';
import { M3Relationship } from '../../../../../../MOF/M3/M3Relationship/latest/src/thinglish.ts/EAM/layer2/M3Relationship.class.js';
import { Version } from '../../../../../../Version/latest/src/thinglish.ts/EAM/layer2/Version.class.js';
import { ThinglishGrammarModel } from '../layer3/ThinglishGrammarModel.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';

export class ThinglishGrammar extends UcpComponent<ThinglishGrammarModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.ThinglishGrammar';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [ThinglishGrammarModel] };
  }

  get ebnf(): string {
    return this.model.ebnf ?? '';
  }

  get keywords(): string[] {
    const values = [...this.versionValues, ...this.valueLiterals];
    return [...new Set([...this.ebnf.matchAll(/"([A-Za-z]+)"/g)].map((t) => t[1] ?? ''))].filter((k) => !values.includes(k));
  }

  get versionValues(): string[] {
    const production = /^version\s*=([^;]*);/m.exec(this.ebnf)?.[1] ?? '';
    return [...production.matchAll(/"([A-Za-z]+)"/g)].map((t) => t[1] ?? '');
  }

  get valueLiterals(): string[] {
    return [...this.ebnf.matchAll(/"\|"\s*,\s*"([A-Za-z]+)"/g)].map((t) => t[1] ?? '');
  }

  get elements(): Record<string, string> {
    return this.model.elements ?? {};
  }

  get held(): Record<string, string> {
    return this.model.held ?? {};
  }

  elementOf(keyword: string): object | undefined {
    const m3 = { M3Attribute, M3Class, M3Method, M3Relationship };
    return Reflect.get(m3, this.elements[keyword] ?? '');
  }

  versionOf(value: string): Version {
    return Version.named(value, this);
  }

  get instances(): Record<string, string> {
    return this.model.instances ?? {};
  }

  get modifiers(): Record<string, string[]> {
    // SC8 (Step A, G1/G4): a modifier or relationship-kind keyword maps to ATTRIBUTES of M3 elements — never an element itself
    return this.model.modifiers ?? {};
  }

  namespaceOf(value: string): Namespace {
    return Namespace.declare(value, this);
  }
}

ThinglishGrammar.start();
