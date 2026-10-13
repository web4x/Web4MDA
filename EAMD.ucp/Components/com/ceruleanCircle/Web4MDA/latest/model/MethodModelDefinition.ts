import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `MethodModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class MethodModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '4d04bfd3-eeb8-4390-bd2b-06ecad155ecb',
      name: 'MethodModel',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      imports: [
        new ImportModel().init({
          uuid: '96963db2-3d84-44c0-96eb-1e9e530f385c',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
        new ImportModel().init({
          uuid: 'd53c18df-340c-4f37-a13b-9a2e94ba798f',
          name: 'ParameterModel',
          declaredBy: 'ParameterModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '284b1b95-f5c0-4169-8845-86e075c95cc7',
          name: 'parameters',
          type: 'ParameterModel[]',
          visibility: 'public',
          initializer: '[]',
        }),
        new AttributeModel().init({
          uuid: 'ae95a4b1-8039-4dd4-acad-f5b524ad9223',
          name: 'returnType',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: 'f1581f39-86c2-4b72-9f60-e9ad081baa6a',
          name: 'body',
          type: 'string[]',
          visibility: 'public',
          initializer: '[]',
        }),
        new AttributeModel().init({
          uuid: 'fc831102-d934-4699-8197-03f61e577d3c',
          name: 'visibility',
          type: "'public' | 'protected' | 'private'",
          visibility: 'public',
          initializer: "'public'",
        }),
        new AttributeModel().init({
          uuid: '270daa74-188c-4ad3-97dd-07fe5a045c98',
          name: 'isStatic',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: 'c874ea1d-8d76-4fda-84d2-8059613b13bf',
          name: 'isOverride',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: '6ac48d62-3c29-4473-9624-3923278b200c',
          name: 'isAbstract',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: 'd9fe53b8-af81-4fc1-9ba3-978b7ec90340',
          name: 'isAsync',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: '46f764ee-76e3-4833-80f9-9b9a31e45f57',
          name: 'isGetter',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: '1b513826-df30-41df-a6f0-d41bc3d1c376',
          name: 'typeParameters',
          type: 'string[]',
          visibility: 'public',
          initializer: '[]',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '6287cbae-a91d-4464-9efa-7118cdc68b75',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '1c4930a9-832d-4bde-9d5e-eea86db71bfd',
          name: 'uses ItemModel',
          kind: 'dependency',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '1c585864-b6f2-4a0e-83b5-911fc9d9f5a2',
          name: 'uses ParameterModel',
          kind: 'dependency',
          source: '',
          target: 'ParameterModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
