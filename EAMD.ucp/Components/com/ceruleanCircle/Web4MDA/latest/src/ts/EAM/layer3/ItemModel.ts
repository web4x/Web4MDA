import { Defaults } from '../layer2/Defaults.js';
import type { Init } from './Model.js';
import { ModelUnit } from './ModelUnit.js';

/**
 * ItemModel — the displayable model (Tron): every model that is shown carries displayName, icon, badge, description
 * beside uuid and name. Their defaults are central (`Defaults`, spec/model-json.md AC7): `displayName` derives from
 * `name` — at birth and again in `init()` when the JSON leaves it out — icon, badge and description are the central values.
 */
export abstract class ItemModel extends ModelUnit {
  displayName: string = Defaults.displayNameOf(this.name);
  icon: string = Defaults.icon;
  badge: string = Defaults.badge;
  description: string = Defaults.description;

  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  override init(json: Init<this>): this {
    super.init(json);
    if (!('displayName' in json) && this.displayName === '') this.displayName = Defaults.displayNameOf(this.name); // the class's own value stays
    return this;
  }
}
