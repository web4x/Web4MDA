import { ItemModel } from '../../../../../../../latest/src/js/EAM/layer3/ItemModel.js';
import { RepositoryId } from '../../../../../../RepositoryId/latest/src/js/EAM/layer2/RepositoryId.js';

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
