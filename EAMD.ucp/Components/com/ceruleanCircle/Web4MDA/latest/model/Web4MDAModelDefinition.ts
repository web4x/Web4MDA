import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `Web4MDAModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class Web4MDAModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'dd2fc912-075e-4ef3-8d58-823c3e3379ef',
      name: 'Web4MDAModel',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      imports: [
        new ImportModel().init({
          uuid: 'ace8fd52-06ac-436d-80ec-6e783507c649',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '783b488f-3b52-4067-948f-ca12b7691066',
          name: 'displayName',
          type: '',
          visibility: 'public',
          initializer: "'Web4 MDA'",
          isOverride: true,
        }),
        new AttributeModel().init({
          uuid: '9d4cba7b-7034-40d7-b54c-88062488905a',
          name: 'icon',
          type: '',
          visibility: 'public',
          initializer: "'symbol-structure'",
          isOverride: true,
        }),
        new AttributeModel().init({
          uuid: 'ddd9f4c8-2058-46ec-9898-3106dd0d17a2',
          name: 'badge',
          type: '',
          visibility: 'public',
          initializer: "'M1'",
          isOverride: true,
        }),
        new AttributeModel().init({
          uuid: '75a1a4ff-b153-47f5-be6b-091f77925968',
          name: 'description',
          type: '',
          visibility: 'public',
          initializer: "'Web4 Model-Driven Architecture'",
          isOverride: true,
        }),
        new AttributeModel().init({
          uuid: '07a52e15-7d13-408e-92a7-1e9d9ab51204',
          name: 'version',
          type: '',
          visibility: 'public',
          initializer: "'0.1.0'",
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '9673693d-abec-4b19-b5aa-cf7d9c8eb942',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '18fa1307-42d7-474d-8cac-11bce4b92578',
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
