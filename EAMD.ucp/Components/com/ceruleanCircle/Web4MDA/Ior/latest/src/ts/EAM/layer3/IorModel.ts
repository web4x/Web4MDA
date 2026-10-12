import { ItemModel } from '../../../../../../latest/src/ts/EAM/layer3/ItemModel.js';
import { RepositoryId } from '../../../../../RepositoryId/latest/src/ts/EAM/layer2/RepositoryId.js';
import { TaggedProfile } from '../layer2/TaggedProfile.js';
import { InternetProfile } from '../../../../../InternetProfile/latest/src/ts/EAM/layer2/InternetProfile.js';

export class IorModel extends ItemModel {
  typeId: RepositoryId | undefined = undefined;
  profiles: TaggedProfile[] = [];
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static get referenceEnds(): Record<string, (abstract new () => { init(json?: unknown): unknown }) | string> {
    return { typeId: RepositoryId, profiles: InternetProfile };
  }
}
