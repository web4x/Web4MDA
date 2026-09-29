import { Defaults } from '../layer2/Defaults.class.js';
import { TypedModel } from './TypedModel.class.js';

export class ItemModel extends TypedModel {
  displayName = Defaults.displayNameOf(this.name);
  icon = Defaults.icon;
  badge = Defaults.badge;
  description = Defaults.description;
  constructor() {
    super();
  }

  init(json) {
    super.init(json);
    if (!('displayName' in json) && this.displayName === '') this.displayName = Defaults.displayNameOf(this.name); // the class's own value stays
    return this;
  }
}
