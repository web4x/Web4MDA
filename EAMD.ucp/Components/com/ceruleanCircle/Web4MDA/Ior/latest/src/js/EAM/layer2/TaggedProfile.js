import { TaggedComponent } from './TaggedComponent.js';
import { TaggedProfileModel } from '../../../../../../latest/src/js/EAM/layer3/TaggedProfileModel.js';
import { UcpComponent } from '../../../../../../latest/src/js/EAM/layer2/UcpComponent.js';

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
