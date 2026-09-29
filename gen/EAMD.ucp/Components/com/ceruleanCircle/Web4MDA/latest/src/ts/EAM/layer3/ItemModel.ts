import { Defaults } from '../layer2/Defaults.js';
import type { Init } from './Model.js';
import { TypedModel } from './TypedModel.js';

export abstract class ItemModel extends TypedModel {
  displayName = Defaults.displayNameOf(this.name);
  icon = Defaults.icon;
  badge = Defaults.badge;
  description = Defaults.description;
  constructor() {
    super();
  }

  override init(json: Init<this>): this {
    super.init(json);
    if (!('displayName' in json) && this.displayName === '') this.displayName = Defaults.displayNameOf(this.name); // the class's own value stays
    return this;
  }
}
