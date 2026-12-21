import { ItemModel } from '../../../../../../latest/src/thinglish.js/EAM/layer3/ItemModel.class.js';

export class PlantUmlServerModel extends ItemModel {
  url = globalThis.process?.env['PLANTUML_SERVER'] ?? 'http://localhost:8089';
  container = 'plantuml-server';
  image = 'plantuml/plantuml-server:jetty';
  jar = 'https://github.com/plantuml/plantuml/releases/download/v1.2024.8/plantuml-1.2024.8.jar';
  cache = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/gen/plantuml';
  wait = 60;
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
