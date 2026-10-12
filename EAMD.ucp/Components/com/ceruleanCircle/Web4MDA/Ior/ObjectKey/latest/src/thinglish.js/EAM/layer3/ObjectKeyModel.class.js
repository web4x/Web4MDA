import { ItemModel } from '../../../../../../../latest/src/thinglish.js/EAM/layer3/ItemModel.class.js';
import { RepositoryId } from '../../../../../../RepositoryId/latest/src/thinglish.js/EAM/layer2/RepositoryId.class.js';

export class ObjectKeyModel extends ItemModel {
  instanceUuid = '';
  repositoryId = undefined;
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.Ior.ObjectKey';
  }

  static get referenceEnds() {
    return { repositoryId: RepositoryId };
  }
}
