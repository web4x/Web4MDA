import { Link } from '../../../../../../Link/latest/src/thinglish.ts/EAM/layer2/Link.class.js';
import { Ior } from '../../../../../../Ior/latest/src/thinglish.ts/EAM/layer2/Ior.class.js';
import { ItemModel } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/ItemModel.class.js';
import type { JsonValue } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';

export class ScenarioUnitModel extends ItemModel {
  model: Record<string, JsonValue> = {};
  ior: Ior | null = null;
  ownerIor: Ior | null = null;
  links: Link[] = [];
  copies: Ior[] = [];
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.ScenarioUnit';
  }

  static get referenceEnds(): Record<string, (abstract new () => { init(json?: unknown): unknown }) | string> {
    return { ior: Ior, ownerIor: Ior, links: Link, copies: Ior };
  }
}
