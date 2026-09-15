import { ItemModel } from './ItemModel.js';

/** The model of a PlantUML server: where it is. */
export class PlantUmlServerModel extends ItemModel {
  url = globalThis.process?.env['PLANTUML_SERVER'] ?? 'http://localhost:8089';

  constructor() {
    super();
  }
}
