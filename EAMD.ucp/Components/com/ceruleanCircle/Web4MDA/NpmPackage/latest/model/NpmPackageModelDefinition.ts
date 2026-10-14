import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `NpmPackageModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class NpmPackageModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'de31b584-1cd0-47d8-906a-2087f6956c08',
      name: 'NpmPackageModel',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      attributes: [
        new AttributeModel().init({
          uuid: 'e09bfd0e-8ab7-4bb8-b4d9-1651090c4f18',
          name: 'version',
          type: 'string',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: 'a0f9141b-c372-4a60-ae50-863878315e8e',
          name: 'isPrivate',
          type: 'boolean',
          visibility: 'public',
          initializer: 'true',
        }),
        new AttributeModel().init({
          uuid: 'e5084a34-44e3-468b-aef3-0df6053775d4',
          name: 'license',
          type: 'string',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '3cab621a-6de3-43d0-a889-673a3b1c1e3c',
          name: 'moduleType',
          type: 'string',
          visibility: 'public',
          initializer: "'module'",
        }),
        new AttributeModel().init({
          uuid: 'bdef01ad-c998-463b-ab48-6965c72f9d2a',
          name: 'main',
          type: 'string',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '49d9e2ba-61a6-4a32-b824-4bbcee301d34',
          name: 'types',
          type: 'string',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: 'ed636935-5883-4bd9-947d-ad5df905cc02',
          name: 'engineNode',
          type: 'string',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: 'f0c76774-e01d-40dd-9f2c-d48f1559eb0b',
          name: 'startCommand',
          type: 'string',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '526f66ec-3950-42d7-8647-c03dd8f1e607',
          name: 'testCommand',
          type: 'string',
          visibility: 'public',
          initializer: "''",
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '96fdd22e-f6b4-408e-834f-dc2388606ca1',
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
          uuid: 'ec3d8aef-f3f9-44aa-aca2-5709c2e3b5af',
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
      ],
    });
  }
}
