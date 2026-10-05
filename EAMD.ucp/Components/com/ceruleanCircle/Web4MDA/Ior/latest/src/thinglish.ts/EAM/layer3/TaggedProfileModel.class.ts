import { ItemModel } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/ItemModel.class.js';
import { TaggedComponent } from '../layer2/TaggedComponent.class.js';

export class TaggedProfileModel extends ItemModel {
  tag = 0;
  components: TaggedComponent[] = [];
  constructor() {
    super();
  }
}
