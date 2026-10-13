import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `AttributeModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class AttributeModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'b122b02a-d7f9-4797-87b2-1e451da882a2',
      name: 'AttributeModel',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      imports: [
        new ImportModel().init({
          uuid: '41c46056-c410-4d90-ab1c-2c1be6a0167f',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '84711099-7497-4c0e-9634-f670c3e76b57',
          name: 'type',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '1eee0f6a-be5c-4972-9351-35afc87f6659',
          name: 'visibility',
          type: "'public' | 'protected' | 'private'",
          visibility: 'public',
          initializer: "'public'",
        }),
        new AttributeModel().init({
          uuid: '94d47934-4d49-4a69-ae00-d83a2450fbc5',
          name: 'initializer',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '39d0aed9-a542-42ab-a0d3-392ecc41ebe5',
          name: 'fallbacks',
          type: 'string[]',
          visibility: 'public',
          initializer: '[]',
        }),
        new AttributeModel().init({
          uuid: 'd1081027-3976-40a2-a8b7-c480a2a28636',
          name: 'isOverride',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: 'f697ac49-0e68-47d4-bff7-e57a2dd9ae62',
          name: 'isStatic',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: '4175546d-4a80-46e0-b4ea-543d1eaa6394',
          name: 'isReadonly',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '3c8662f7-8ffa-4c98-b2b1-5d352632f9b7',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '775925fd-9d00-44aa-99c7-479cd1389241',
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
