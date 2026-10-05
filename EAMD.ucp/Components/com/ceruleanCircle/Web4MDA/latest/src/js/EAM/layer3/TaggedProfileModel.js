import { ItemModel } from './ItemModel.js';
import { TaggedComponent } from '../../../../../Ior/latest/src/js/EAM/layer2/TaggedComponent.js';

export class TaggedProfileModel extends ItemModel {
  tag = 0;
  components = [];
  constructor() {
    super();
  }
}
