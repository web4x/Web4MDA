import { ItemModel } from '../../../../../../latest/src/ts/EAM/layer3/ItemModel.js';
import { TaggedComponent } from '../layer2/TaggedComponent.js';

export class TaggedProfileModel extends ItemModel {
  tag = 0;
  components: TaggedComponent[] = [];
  constructor() {
    super();
  }
}
