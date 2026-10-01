import { TaggedProfileModel } from '../layer3/TaggedProfileModel.js';
import { UcpComponent } from './UcpComponent.js';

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
}
