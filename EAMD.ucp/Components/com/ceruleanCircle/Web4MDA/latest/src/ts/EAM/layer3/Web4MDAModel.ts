import { ItemModel } from './ItemModel.js';

/** The model (scenario-unit data) of a Web4MDA object. */
export class Web4MDAModel extends ItemModel {
  override displayName: string = 'Web4 MDA';
  override icon: string = 'symbol-structure';
  override badge: string = 'M1';
  override description: string = 'Web4 Model-Driven Architecture';
  version: string = '0.1.0';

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
