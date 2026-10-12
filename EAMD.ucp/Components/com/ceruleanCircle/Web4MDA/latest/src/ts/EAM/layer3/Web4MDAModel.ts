import { ItemModel } from './ItemModel.js';

/** The model (scenario-unit data) of a Web4MDA object. */
export class Web4MDAModel extends ItemModel {
  override displayName = 'Web4 MDA';
  override icon = 'symbol-structure';
  override badge = 'M1';
  override description = 'Web4 Model-Driven Architecture';
  version = '0.1.0';

  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }
}
