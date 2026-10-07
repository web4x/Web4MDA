import { ItemModel } from '../../../../../../latest/src/js/EAM/layer3/ItemModel.js';
import { TaggedComponent } from '../layer2/TaggedComponent.js';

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
