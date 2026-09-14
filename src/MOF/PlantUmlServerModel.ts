import { TypedModel } from '../TypedModel.js';

/** The model of a PlantUML server: where it is. */
export class PlantUmlServerModel extends TypedModel {
  override name = 'PlantUmlServer';
  url = globalThis.process?.env['PLANTUML_SERVER'] ?? 'http://localhost:8089';

  constructor() {
    super();
  }
}
