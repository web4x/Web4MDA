import { ItemModel } from '../../../../../../latest/src/ts/EAM/layer3/ItemModel.js';

export class PlantUmlServerModel extends ItemModel {
  url = globalThis.process?.env['PLANTUML_SERVER'] ?? 'http://localhost:8089';
  constructor() {
    super();
  }
}
