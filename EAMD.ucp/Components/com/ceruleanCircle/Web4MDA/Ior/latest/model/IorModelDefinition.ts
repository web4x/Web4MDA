import { AttributeModel } from '../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `IorModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5). Spec 13 S3.
 */
export class IorModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'db4478f4-4dcd-41f2-8ac7-a0bb29656e47',
      name: 'IorModel',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: 'ea4c9a20-7335-4ccc-af7e-ec9918ab50b3',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: 'e347b519-5821-4e82-b17d-feff43e2cfe0',
          name: 'scheme',
          type: "",
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '58ee3eae-66ee-492f-9cbe-9020321d15d0',
          name: 'host',
          type: "",
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: 'e71317fa-3d3e-4b9d-bde0-3d4b07964ee0',
          name: 'port',
          type: "",
          visibility: 'public',
          initializer: "0",
        }),
        new AttributeModel().init({
          uuid: '684ed5cb-dd5a-4138-9c45-16e0680dd39b',
          name: 'namespace',
          type: "",
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: 'f0bd5e08-5f6f-43f1-a06e-f001317a00fd',
          name: 'version',
          type: "",
          visibility: 'public',
          initializer: "''",
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '824b9c5a-bccf-4992-af86-df71057ecc61',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
}
