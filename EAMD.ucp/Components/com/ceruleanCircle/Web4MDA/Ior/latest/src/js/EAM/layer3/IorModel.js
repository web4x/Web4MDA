import { ItemModel } from '../../../../../../latest/src/js/EAM/layer3/ItemModel.js';
import { RepositoryId } from '../../../../../../RepositoryId/latest/src/js/EAM/layer2/RepositoryId.js';
import { TaggedProfile } from '../../../../../../latest/src/js/EAM/layer2/TaggedProfile.js';

export class IorModel extends ItemModel {
  typeId = undefined;
  profiles = [];
  constructor() {
    super();
  }
}
