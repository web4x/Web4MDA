import { TaggedComponentModel } from '../layer3/TaggedComponentModel.class.js';
import { UcpComponent } from './UcpComponent.class.js';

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

  get json() {
    const data = this.model.data ?? '';
    return data === '' ? { tag: this.tag } : JSON.parse(data);
  }
}
