import { ItemModel } from '../../../../../../latest/src/thinglish.js/EAM/layer3/ItemModel.class.js';

export class NpmPackageModel extends ItemModel {
  version = '';
  isPrivate = true;
  license = '';
  moduleType = 'module';
  main = '';
  types = '';
  engineNode = '';
  startCommand = '';
  testCommand = '';
  constructor() {
    super();
  }

  static get namespace() {
    return 'Web4MDA';
  }

  static get component() {
    return 'Web4MDA.NpmPackage';
  }
}
