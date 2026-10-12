import { ItemModel } from '../../../../../../latest/src/thinglish.js/EAM/layer3/ItemModel.class.js';

export class PlantUmlServerModel extends ItemModel {
  url = globalThis.process?.env['PLANTUML_SERVER'] ?? 'http://localhost:8089';
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.PlantUmlServer';
  }
}
