import { ItemModel } from '../../../../../../latest/src/ts/EAM/layer3/ItemModel.js';

/** The model of a ScenarioUnit: `ior`, `ownerIor`, and the component's `model` with first-class `links` and `copies`. */
export class ScenarioUnitModel extends ItemModel {
  ior = '';
  ownerIor = '';
  model: { uuid?: string; name?: string; links: string[]; copies: string[]; [key: string]: unknown } = { links: [], copies: [] };
  constructor() {
    super();
  }
}
