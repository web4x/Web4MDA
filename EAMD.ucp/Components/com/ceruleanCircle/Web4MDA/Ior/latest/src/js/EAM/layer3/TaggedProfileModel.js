import { ItemModel } from '../../../../../../latest/src/js/EAM/layer3/ItemModel.js';
import { TaggedComponent } from '../layer2/TaggedComponent.js';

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
