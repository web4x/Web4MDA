import { ItemModel } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/ItemModel.class.js';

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

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.NpmPackage';
  }
}
