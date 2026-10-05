import { ItemModel } from './ItemModel.class.js';
import { TaggedComponent } from '../../../../../Ior/latest/src/thinglish.js/EAM/layer2/TaggedComponent.class.js';

export class TaggedProfileModel extends ItemModel {
  tag = 0;
  components = [];
  constructor() {
    super();
  }
}
