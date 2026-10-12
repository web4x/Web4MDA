import { Defaults } from '../layer2/Defaults.class.js';
import type { Init } from './Model.class.js';
import { ModelUnit } from './ModelUnit.class.js';

export abstract class ItemModel extends ModelUnit {
  displayName = Defaults.displayNameOf(this.name);
  icon = Defaults.icon;
  badge = Defaults.badge;
  description = Defaults.description;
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
