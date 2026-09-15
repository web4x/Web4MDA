import { ItemModel } from './ItemModel.js';

export class PlantUmlServerModel extends ItemModel {
  override name = 'PlantUmlServer';
  url = globalThis.process?.env['PLANTUML_SERVER'] ?? 'http://localhost:8089';
  constructor() {
    super();
  }
}
