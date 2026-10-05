import { TaggedComponent } from './TaggedComponent.js';
import { TaggedProfileModel } from '../../../../../../latest/src/ts/EAM/layer3/TaggedProfileModel.js';
import { UcpComponent } from '../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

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
