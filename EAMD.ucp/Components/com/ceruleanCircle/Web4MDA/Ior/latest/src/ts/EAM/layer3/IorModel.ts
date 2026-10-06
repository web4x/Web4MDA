import { ItemModel } from '../../../../../../latest/src/ts/EAM/layer3/ItemModel.js';
import { RepositoryId } from '../../../../../../RepositoryId/latest/src/ts/EAM/layer2/RepositoryId.js';
import { TaggedProfile } from '../../../../../../latest/src/ts/EAM/layer2/TaggedProfile.js';

export class IorModel extends ItemModel {
  typeId: RepositoryId | undefined = undefined;
  profiles: TaggedProfile[] = [];
  constructor() {
    super();
  }
}
