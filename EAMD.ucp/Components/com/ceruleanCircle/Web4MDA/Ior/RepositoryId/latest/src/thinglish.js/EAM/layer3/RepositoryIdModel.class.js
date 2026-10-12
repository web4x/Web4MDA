import { ItemModel } from '../../../../../../../latest/src/thinglish.js/EAM/layer3/ItemModel.class.js';
import { Namespace } from '../../../../../../../Namespace/latest/src/thinglish.js/EAM/layer2/Namespace.class.js';
import { Version } from '../../../../../../../Version/latest/src/thinglish.js/EAM/layer2/Version.class.js';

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
