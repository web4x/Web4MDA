import { ItemModel } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/ItemModel.class.js';
import { TaggedComponent } from '../layer2/TaggedComponent.class.js';

export class TaggedProfileModel extends ItemModel {
  tag = 0;
  components: TaggedComponent[] = [];
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'Web4MDA.Ior';
  }

  static get referenceEnds(): Record<string, (new () => { init(json?: unknown): unknown }) | string> {
    return { components: 'TaggedProfileModel.components: TaggedComponent is abstract with several concrete subclasses (SecureTransport, UnknownTaggedComponent) - the by-value JSON carries no type discriminator, so init refuses rather than guess (spec/model-json.md AC12)' };
  }
}
