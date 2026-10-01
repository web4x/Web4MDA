import { TaggedComponentModel } from '../layer3/TaggedComponentModel.js';
import { UcpComponent } from './UcpComponent.js';

export class TaggedComponent extends UcpComponent {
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
