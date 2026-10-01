import { Namespace } from '../../../../../../Namespace/latest/src/ts/EAM/layer2/Namespace.js';
import { M3Attribute } from '../../../../../../MOF/M3/M3Attribute/latest/src/ts/EAM/layer2/M3Attribute.js';
import { M3Class } from '../../../../../../MOF/M3/M3Class/latest/src/ts/EAM/layer2/M3Class.js';
import { M3Method } from '../../../../../../MOF/M3/M3Method/latest/src/ts/EAM/layer2/M3Method.js';
import { M3Relationship } from '../../../../../../MOF/M3/M3Relationship/latest/src/ts/EAM/layer2/M3Relationship.js';
import { Version } from '../../../../../../Version/latest/src/ts/EAM/layer2/Version.js';
import { ThinglishGrammarModel } from '../layer3/ThinglishGrammarModel.js';
import { UcpComponent } from '../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

/**
 * ThinglishGrammar — the grammar of record of Thinglish as the minimal PIM language (spec/thinglish.md, spec 13).
 * The EBNF is a MODEL attribute (SC8 clause 1). Clause 2 (Tron 2026-10-01): the keyword set and the version values are
 * DERIVED from the EBNF; each keyword resolves through the model's `elements` to an existing M3 class, or through
 * `instances` to an existing M1 component whose INSTANCES it names (`namespace` → Namespace); `latest`/`prod` are
 * Version instances. Nothing is held.
 */
export class ThinglishGrammar extends UcpComponent<ThinglishGrammarModel> {
  constructor() {
    super();
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [ThinglishGrammarModel] };
  }

  get ebnf(): string {
    return this.model.ebnf ?? '';
  }

  get keywords(): string[] {
    const values = this.versionValues;
    return [...new Set([...this.ebnf.matchAll(/"([A-Za-z]+)"/g)].map((t) => t[1] ?? ''))].filter((k) => !values.includes(k));
  }

  get versionValues(): string[] {
    const production = /^version\s*=([^;]*);/m.exec(this.ebnf)?.[1] ?? '';
    return [...production.matchAll(/"([A-Za-z]+)"/g)].map((t) => t[1] ?? '');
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

  namespaceOf(value: string): Namespace {
    return Namespace.declare(value, this);
  }
}

ThinglishGrammar.start();
