import { ItemModel } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/ItemModel.class.js';

export class RadicalOopGateModel extends ItemModel {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.RadicalOopGate';
  }
}
