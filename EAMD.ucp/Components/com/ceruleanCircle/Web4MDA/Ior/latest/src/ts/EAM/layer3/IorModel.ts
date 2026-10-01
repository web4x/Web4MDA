import { ItemModel } from '../../../../../../latest/src/ts/EAM/layer3/ItemModel.js';

/** The model of an Ior: scheme (component | instance), host, port, namespace, version (+ name, uuid from ItemModel). */
export class IorModel extends ItemModel {
  scheme = '';
  host = '';
  port = 0;
  namespace = '';
  version = '';
  constructor() {
    super();
  }
}
