import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `ScenarioUnitModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class ScenarioUnitModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '7606ea0a-5c78-4845-9429-de73e531cd1c',
      name: 'ScenarioUnitModel',
      description: 'The model generates the `ScenarioUnitModel` class; `M1Catalog.load()` collects it (rule 5). Spec 13 S3.',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      attributes: [
        new AttributeModel().init({
          uuid: '708ccfa8-369f-47fa-8544-839f04415a4d',
          name: 'model',
          type: 'Record<string, JsonValue>',
          visibility: 'public',
          initializer: '{}',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '050154cb-4968-48d0-b9e8-fc6019d2df2c',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'a5ed9f26-df79-4e09-b6ea-d455e34350a1',
          name: 'ior',
          kind: 'contains',
          source: 'ScenarioUnitModel',
          target: 'Ior',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'b0256afb-68e3-419d-b75f-e16c1c39c1b1',
          name: 'ownerIor',
          kind: 'contains',
          source: 'ScenarioUnitModel',
          target: 'Ior',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'b76eb851-0c0e-4444-a37f-862e97f1bf61',
          name: 'links',
          kind: 'contains',
          source: 'ScenarioUnitModel',
          target: 'Link',
          multiplicity: '0..n',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '5dae7044-ffc6-4110-9642-1746b8928422',
          name: 'copies',
          kind: 'contains',
          source: 'ScenarioUnitModel',
          target: 'Ior',
          multiplicity: '0..n',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '2f5aa716-8be5-4295-b123-832a9d652c1c',
          name: 'uses Link',
          kind: 'dependency',
          source: '',
          target: 'Link',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '0d0c3f70-6e68-431d-9a7f-789d22ba59a9',
          name: 'uses Ior',
          kind: 'dependency',
          source: '',
          target: 'Ior',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '1478d33e-34c7-461b-8d54-1b430c04582c',
          name: 'uses ItemModel',
          kind: 'dependency',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '7648c4a7-d940-4047-b828-96e39c33e572',
          name: 'uses JsonValue',
          kind: 'dependency',
          source: '',
          target: 'JsonValue',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
          isTypeOnly: true,
        }),
      ],
    });
  }
}
