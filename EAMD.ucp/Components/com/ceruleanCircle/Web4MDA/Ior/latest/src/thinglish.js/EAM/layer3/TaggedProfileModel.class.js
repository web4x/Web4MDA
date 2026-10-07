import { ItemModel } from '../../../../../../latest/src/thinglish.js/EAM/layer3/ItemModel.class.js';
import { TaggedComponent } from '../layer2/TaggedComponent.class.js';

export class TaggedProfileModel extends ItemModel {
  tag = 0;
  components = [];
  constructor() {
    super();
  }

  static get namespace() {
    return 'Web4MDA.Ior';
  }

  static get referenceEnds() {
    return { components: 'TaggedProfileModel.components: TaggedComponent is abstract with several concrete subclasses (SecureTransport, UnknownTaggedComponent) - the by-value JSON carries no type discriminator, so init refuses rather than guess (spec/model-json.md AC12)' };
  }
}
