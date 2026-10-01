import { ItemModel } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/ItemModel.class.js';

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
