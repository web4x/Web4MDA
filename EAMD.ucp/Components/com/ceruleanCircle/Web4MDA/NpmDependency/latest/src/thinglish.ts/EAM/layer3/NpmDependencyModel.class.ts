import { ItemModel } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/ItemModel.class.js';

export class NpmDependencyModel extends ItemModel {
  range = '';
  isDev = false;
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'Web4MDA';
  }

  static override get component(): string {
    return 'Web4MDA.NpmDependency';
  }
}
