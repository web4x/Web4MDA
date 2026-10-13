import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `RelationshipModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class RelationshipModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '2e178ab2-9874-4947-8497-9143fbda4f23',
      name: 'RelationshipModel',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      imports: [
        new ImportModel().init({
          uuid: '26745538-9fb4-4948-be2c-2a055cf4b296',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: 'd0057cb5-2263-4007-a147-3c3bd48fbf01',
          name: 'kind',
          type: "'contains' | 'containedBy' | 'references' | 'generalization' | 'realization' | 'instanceOf' | 'dependency' | ''",
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: 'e54f3cf5-99eb-4719-9f97-7f1d3868eea1',
          name: 'source',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '8a70dde5-abfc-4e1c-919c-dda171dc94af',
          name: 'target',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '6bd48088-e66b-47d0-ad96-273d40ba0c3a',
          name: 'multiplicity',
          type: "'0..1' | '0..n' | '1' | '1..n' | ''",
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: 'f5dda10c-d9ff-46ba-8d6b-2be1759143d4',
          name: 'redefines',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '4959d5b9-e260-4c76-896a-1e08d9886464',
          name: 'initializer',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '6f42b6a9-0775-40b4-b974-fba7016fc5ef',
          name: 'isTypeOnly',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'a725846f-c5b2-4368-a63f-765b3e737a1d',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'cd0a24de-d6e3-4500-981b-e569300a6c21',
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
