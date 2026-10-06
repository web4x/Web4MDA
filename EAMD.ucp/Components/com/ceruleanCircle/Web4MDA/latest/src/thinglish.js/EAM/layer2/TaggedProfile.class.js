import { TaggedComponent } from './TaggedComponent.class.js';
import { TaggedProfileModel } from '../layer3/TaggedProfileModel.class.js';
import { UcpComponent } from './UcpComponent.class.js';

export class TaggedProfile extends UcpComponent {
  constructor() {
    super();
  }

  static get typeParameters() {
    return ['M'];
  }

  get tag() {
    return this.model.tag ?? 0;
  }

  get components() {
    return this.model.components ?? [];
  }
}
