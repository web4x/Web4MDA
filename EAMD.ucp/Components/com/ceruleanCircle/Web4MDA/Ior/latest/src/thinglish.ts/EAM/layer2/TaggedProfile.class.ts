import { TaggedComponent } from './TaggedComponent.class.js';
import { TaggedProfileModel } from '../layer3/TaggedProfileModel.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';

export abstract class TaggedProfile<M extends TaggedProfileModel = TaggedProfileModel> extends UcpComponent<M> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior';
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
