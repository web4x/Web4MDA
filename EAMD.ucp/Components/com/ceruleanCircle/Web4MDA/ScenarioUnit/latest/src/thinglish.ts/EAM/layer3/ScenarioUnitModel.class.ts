import { ItemModel } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/ItemModel.class.js';

export class ScenarioUnitModel extends ItemModel {
  ior = '';
  ownerIor = '';
  model: { uuid?: string; name?: string; links: string[]; copies: string[]; [key: string]: unknown } = { links: [], copies: [] };
  constructor() {
    super();
  }
}
