import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../src/ts/EAM/layer3/AttributeModel.js';
import { MethodModel } from '../src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `FieldModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class FieldModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'd6ebe9c9-f7a2-4b60-945b-878ff15f7336',
      name: 'FieldModel',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isAbstract: true,
      attributes: [
        new AttributeModel().init({
          uuid: '84711099-7497-4c0e-9634-f670c3e76b57',
          name: 'type',
          type: 'string',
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
          type: 'string',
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
          type: 'boolean',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: 'f697ac49-0e68-47d4-bff7-e57a2dd9ae62',
          name: 'isStatic',
          type: 'boolean',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: '4175546d-4a80-46e0-b4ea-543d1eaa6394',
          name: 'isReadonly',
          type: 'boolean',
          visibility: 'public',
          initializer: 'false',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '28e6791e-fa9a-4e0b-be87-f4125cd42d73',
          name: 'isState',
          returnType: 'boolean',
          visibility: 'public',
          isAbstract: true,
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '73f39862-4efc-4d11-94f1-c7503a3e83e3',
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
          uuid: '0eb388e9-ace1-4c04-b983-c0792b9715e6',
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
