import { ItemModel } from './ItemModel.js';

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
