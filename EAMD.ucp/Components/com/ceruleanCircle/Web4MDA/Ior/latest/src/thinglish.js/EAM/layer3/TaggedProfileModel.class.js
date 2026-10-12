import { ItemModel } from '../../../../../../latest/src/thinglish.js/EAM/layer3/ItemModel.class.js';
import { TaggedComponent } from '../layer2/TaggedComponent.class.js';

export class TaggedProfileModel extends ItemModel {
  tag = 0;
  components = [];
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static get referenceEnds() {
    return { components: TaggedComponent };
  }
}
