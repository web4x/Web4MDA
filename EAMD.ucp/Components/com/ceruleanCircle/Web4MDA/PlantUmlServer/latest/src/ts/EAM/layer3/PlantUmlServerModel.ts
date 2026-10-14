import { ItemModel } from '../../../../../../latest/src/ts/EAM/layer3/ItemModel.js';

/** The model of a PlantUML server: where it is. */
export class PlantUmlServerModel extends ItemModel {
  url: string = globalThis.process?.env['PLANTUML_SERVER'] ?? 'http://localhost:8089';

  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.PlantUmlServer';
  }
}
