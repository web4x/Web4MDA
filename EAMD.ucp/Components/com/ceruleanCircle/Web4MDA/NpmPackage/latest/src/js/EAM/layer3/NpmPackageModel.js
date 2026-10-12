import { ItemModel } from '../../../../../../latest/src/js/EAM/layer3/ItemModel.js';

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
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.NpmPackage';
  }
}
