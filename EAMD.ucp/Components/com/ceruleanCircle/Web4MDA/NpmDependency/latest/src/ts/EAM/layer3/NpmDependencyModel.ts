import { ItemModel } from '../../../../../../latest/src/ts/EAM/layer3/ItemModel.js';

/** The model of ONE npm dependency of a package: its registry `name`, its semver `range`, and whether it is a dev unit. */
export class NpmDependencyModel extends ItemModel {
  range: string = '';
  isDev: boolean = false;

  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.NpmDependency';
  }
}
