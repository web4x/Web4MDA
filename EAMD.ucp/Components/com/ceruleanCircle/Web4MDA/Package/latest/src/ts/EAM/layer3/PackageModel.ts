import { ItemModel } from '../../../../../../latest/src/ts/EAM/layer3/ItemModel.js';

/** The model of a Package: its identity and how it is shown; the package path (`com.google.EAM.layer2`) is its name. */
export class PackageModel extends ItemModel {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.Package';
  }
}
