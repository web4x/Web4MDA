import { ItemModel } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/ItemModel.class.js';

export class FileServerModel extends ItemModel {
  port = 0;
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'Web4MDA';
  }

  static override get component(): string {
    return 'Web4MDA.DefaultFolder';
  }
}
