import { ItemModel } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/ItemModel.class.js';

export class NpmPackageModel extends ItemModel {
  version: string = '';
  isPrivate: boolean = true;
  license: string = '';
  moduleType: string = 'module';
  main: string = '';
  types: string = '';
  engineNode: string = '';
  startCommand: string = '';
  testCommand: string = '';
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
