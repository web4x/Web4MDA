import { ItemModel } from '../../../../../../latest/src/thinglish.js/EAM/layer3/ItemModel.class.js';

export class ScenarioUnitModel extends ItemModel {
  ior = '';
  ownerIor = '';
  model = { links: [], copies: [] };
  constructor() {
    super();
  }
}
