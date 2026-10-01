import { ItemModel } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/ItemModel.class.js';
import { RepositoryId } from '../../../../../../RepositoryId/latest/src/thinglish.ts/EAM/layer2/RepositoryId.class.js';
import { TaggedProfile } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/TaggedProfile.class.js';

export class IorModel extends ItemModel {
  typeId: RepositoryId | undefined = undefined;
  profiles: TaggedProfile[] = [];
  constructor() {
    super();
  }
}
