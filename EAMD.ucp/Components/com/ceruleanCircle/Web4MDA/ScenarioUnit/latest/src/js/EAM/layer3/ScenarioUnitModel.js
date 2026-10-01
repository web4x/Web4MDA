import { ItemModel } from '../../../../../../latest/src/js/EAM/layer3/ItemModel.js';

export class ScenarioUnitModel extends ItemModel {
  ior = '';
  ownerIor = '';
  model = { links: [], copies: [] };
  constructor() {
    super();
  }
}
