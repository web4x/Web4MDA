import { ItemModel } from '../../../../../../latest/src/thinglish.js/EAM/layer3/ItemModel.class.js';
import { RepositoryId } from '../../../../../RepositoryId/latest/src/thinglish.js/EAM/layer2/RepositoryId.class.js';
import { TaggedProfile } from '../layer2/TaggedProfile.class.js';
import { InternetProfile } from '../../../../../InternetProfile/latest/src/thinglish.js/EAM/layer2/InternetProfile.class.js';

export class IorModel extends ItemModel {
  typeId = undefined;
  profiles = [];
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static get referenceEnds() {
    return { typeId: RepositoryId, profiles: InternetProfile };
  }
}
