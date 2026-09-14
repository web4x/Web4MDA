import { TypedModel } from './TypedModel.js';

export class PlantUmlServerModel extends TypedModel {
  override name = 'PlantUmlServer';
  url = globalThis.process?.env['PLANTUML_SERVER'] ?? 'http://localhost:8089';
  constructor() {
    super();
  }
}
