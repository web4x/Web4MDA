import { ItemModel } from '../../../../../../../latest/src/js/EAM/layer3/ItemModel.js';
import { Namespace } from '../../../../../../../Namespace/latest/src/js/EAM/layer2/Namespace.js';
import { Version } from '../../../../../../../Version/latest/src/js/EAM/layer2/Version.js';

export class RepositoryIdModel extends ItemModel {
  namespace = undefined;
  version = undefined;
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.Ior.RepositoryId';
  }

  static get referenceEnds() {
    return { namespace: Namespace, version: Version };
  }
}
