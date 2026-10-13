import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `FileServerModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class FileServerModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '349f4190-7d3b-48ff-b3ab-989bb484d600',
      name: 'FileServerModel',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      imports: [
        new ImportModel().init({
          uuid: 'a1026cfc-4c24-4d06-ac32-64e61f0ecb62',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '1b5322c5-894a-4140-911a-9b97207ace4c',
          name: 'port',
          type: '',
          visibility: 'public',
          initializer: '0',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '00c7f1da-e797-4410-8206-cd6965f602b9',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '14ca2c32-29ec-4dcc-82e5-4905ee324036',
          name: '',
          kind: 'containedBy',
          source: 'FileServerModel',
          target: 'DefaultFolder',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'fce6b2dd-a5e8-4673-ad87-3c91f18cbb91',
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
