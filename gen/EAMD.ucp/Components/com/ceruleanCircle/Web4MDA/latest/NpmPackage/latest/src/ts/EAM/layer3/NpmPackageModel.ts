import { ItemModel } from '../../../../../../src/ts/EAM/layer3/ItemModel.js';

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
}
