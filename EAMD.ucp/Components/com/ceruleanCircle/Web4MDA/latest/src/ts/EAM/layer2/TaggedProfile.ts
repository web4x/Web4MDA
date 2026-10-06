import { TaggedComponent } from './TaggedComponent.js';
import { TaggedProfileModel } from '../layer3/TaggedProfileModel.js';
import { UcpComponent } from './UcpComponent.js';

export abstract class TaggedProfile<M extends TaggedProfileModel = TaggedProfileModel> extends UcpComponent<M> {
  constructor() {
    super();
  }

  static override get typeParameters(): string[] {
    return ['M'];
  }

  get tag(): number {
    return this.model.tag ?? 0;
  }

  get components(): TaggedComponent[] {
    return this.model.components ?? [];
  }
}
