import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `PlantUmlServerError` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class PlantUmlServerErrorDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '95185e9b-ddb4-4099-9519-3c002feba312',
      name: 'PlantUmlServerError',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      attributes: [
        new AttributeModel().init({
          uuid: 'b9efcc3b-f90e-44b0-b18a-867c0ceb3dc6',
          name: 'model',
          type: '',
          visibility: 'private',
          initializer: '{}',
        }),
        new AttributeModel().init({
          uuid: '5cf4f0ca-de1b-4d36-9ba1-c3fe1087ab09',
          name: 'initialized',
          type: '',
          visibility: 'private',
          initializer: 'false',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '8f1fe66e-a492-4b29-95a7-020997cec813',
          name: 'init',
          parameters: [
            new ParameterModel().init({
              uuid: 'f7fe6715-4d68-44c4-b37a-15a1f0e93151',
              name: 'message',
              type: 'string',
              defaultValue: "''",
            }),
          ],
          returnType: 'this',
          body: [
            "this.name = 'PlantUmlServerError';",
            'this.message = message;',
            'this.initialized = true;',
            'return this;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '0ab738a7-0e3d-45fc-9f89-9f965e265575',
          name: 'isInitialized',
          returnType: 'boolean',
          body: [
            'return this.initialized;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '7b88f4f4-35f4-4e69-b057-e472939bb05a',
          name: '',
          kind: 'containedBy',
          source: 'PlantUmlServerError',
          target: 'PlantUmlServer',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'd50c021e-af64-44b1-a587-c5a007aa1d42',
          name: 'extends Error',
          kind: 'generalization',
          source: '',
          target: 'Error',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
