import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `PlantUmlServerModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class PlantUmlServerModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'd6712228-0e19-43df-b868-88b08594ced2',
      name: 'PlantUmlServerModel',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      attributes: [
        new AttributeModel().init({
          uuid: '330377f2-75a7-4153-939f-22a41845a3f1',
          name: 'url',
          type: '',
          visibility: 'public',
          initializer: "globalThis.process?.env['PLANTUML_SERVER'] ?? 'http://localhost:8089'",
        }),
        new AttributeModel().init({
          uuid: 'eac23a10-93c0-4cb4-a77b-4b4e7fcb72c1',
          name: 'container',
          type: '',
          visibility: 'public',
          initializer: "'plantuml-server'",
        }),
        new AttributeModel().init({
          uuid: '357733fe-6a52-458e-8178-c7445af49a7a',
          name: 'image',
          type: '',
          visibility: 'public',
          initializer: "'plantuml/plantuml-server:jetty'",
        }),
        new AttributeModel().init({
          uuid: '3241bd47-a96c-4142-a2de-76375f938fb0',
          name: 'jar',
          type: '',
          visibility: 'public',
          initializer: "'https://github.com/plantuml/plantuml/releases/download/v1.2024.8/plantuml-1.2024.8.jar'",
        }),
        new AttributeModel().init({
          uuid: '65afcb4a-4d3a-42e1-a9a3-3dfc78bd7076',
          name: 'cache',
          type: '',
          visibility: 'public',
          initializer: "'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/gen/plantuml'",
        }),
        new AttributeModel().init({
          uuid: '1bf4954f-9d67-4aa7-a568-40963d0f6b22',
          name: 'wait',
          type: '',
          visibility: 'public',
          initializer: '60',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '6dca16a5-fbc6-4eda-816b-4be3073ae97a',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'fd739392-eca9-4835-baa6-b21e21cdd785',
          name: 'uses ItemModel',
          kind: 'dependency',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
