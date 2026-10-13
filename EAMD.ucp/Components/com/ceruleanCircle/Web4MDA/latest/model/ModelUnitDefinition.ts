import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `ModelUnit` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class ModelUnitDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'ece4cf5e-9f2d-4585-a861-79703f71161b',
      name: 'ModelUnit',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isAbstract: true,
      imports: [
        new ImportModel().init({
          uuid: 'f4bf6f73-b9b5-42ef-a3ad-efcef4bc5e7b',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: '82604fd6-fe21-44ab-88f7-76b0dd5d5a49',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
          isTypeOnly: true,
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: 'd4348761-47e2-411c-adc0-4c5ef044804e',
          name: 'uuid',
          type: 'string',
          visibility: 'public',
          initializer: 'crypto.randomUUID()',
        }),
        new AttributeModel().init({
          uuid: 'bf740fce-6994-431d-b7eb-5d58fa02211e',
          name: 'references',
          type: 'RelationshipModel[]',
          visibility: 'public',
          initializer: '[]',
        }),
        new AttributeModel().init({
          uuid: 'e383d6d6-d807-4d7e-9a40-82799ea380d9',
          name: 'name',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '9c859194-451f-4f9a-ad37-e383cc68633b',
          name: 'extends Model',
          kind: 'generalization',
          source: '',
          target: 'Model',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'd5341970-dd84-4bc8-a83b-cef23af45183',
          name: 'uses Model',
          kind: 'dependency',
          source: '',
          target: 'Model',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'ad2734e6-96f6-40a3-a063-9bb218359ecd',
          name: 'uses RelationshipModel',
          kind: 'dependency',
          source: '',
          target: 'RelationshipModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
          isTypeOnly: true,
        }),
      ],
    });
  }
}
