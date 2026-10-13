import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `ImportModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class ImportModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'f3653f34-2e41-4c3b-8ada-afafc75d4d36',
      name: 'ImportModel',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      imports: [
        new ImportModel().init({
          uuid: 'f27b41cb-ee73-48a0-a2f3-c81824a0e87a',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '47ef7598-6716-4556-8244-ed4420d1356e',
          name: 'declaredBy',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '8bbf4376-9536-4344-8898-7761ff0b2187',
          name: 'isInterface',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: 'ee282130-8a22-4a38-ad85-554dbfadbacc',
          name: 'isTypeOnly',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '7bd10bce-81f7-4c0c-a47f-131f9e92f28f',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '19c27edc-6bc9-4cda-923c-5fa61e02a452',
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
