import { TaggedComponentModel } from '../layer3/TaggedComponentModel.js';
import { UcpComponent } from './UcpComponent.js';

export abstract class TaggedComponent<M extends TaggedComponentModel = TaggedComponentModel> extends UcpComponent<M> {
  constructor() {
    super();
  }

  static override get typeParameters(): string[] {
    return ['M'];
  }

  get tag(): number {
    return this.model.tag ?? 0;
  }
}
