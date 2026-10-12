import { ItemModel } from '../../../../../../latest/src/js/EAM/layer3/ItemModel.js';
import { RepositoryId } from '../../../../../RepositoryId/latest/src/js/EAM/layer2/RepositoryId.js';
import { TaggedProfile } from '../layer2/TaggedProfile.js';
import { InternetProfile } from '../../../../../InternetProfile/latest/src/js/EAM/layer2/InternetProfile.js';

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
