import { ItemModel } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/ItemModel.class.js';

export class ThinglishParserModel extends ItemModel {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'Web4MDA';
  }

  static override get component(): string {
    return 'Web4MDA.ThinglishParser';
  }
}
