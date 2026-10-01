import { ItemModel } from '../../../../../../latest/src/js/EAM/layer3/ItemModel.js';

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
