import { ClassModel } from '../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `ObjectKeyModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class ObjectKeyModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '836a89b6-daf8-436b-bd66-ed616f7f06dc',
      name: 'ObjectKeyModel',
      description: 'CORBA object_key: keys the TYPE itself (a RepositoryId) or an instance uuid — never a scheme string. Spec 14 I1.',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.Ior',
      imports: [
        new ImportModel().init({
          uuid: '185376b0-cbb0-4184-9461-dbb72325540a',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
        new ImportModel().init({
          uuid: 'b93eb46b-5a78-455a-a692-fab3c19087f6',
          name: 'RepositoryId',
          declaredBy: 'RepositoryId',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: 'b7e44c6d-30d6-4430-ac80-2a75f6266a44',
          name: 'instanceUuid',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '8befc5de-5192-40ca-8516-b164b3fc6eb9',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'd19b9cea-30e6-40c0-b8d2-b24fb4b95f81',
          name: 'repositoryId',
          kind: 'contains',
          source: 'ObjectKeyModel',
          target: 'RepositoryId',
          multiplicity: '0..1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '30fd4785-3f8d-4db6-9027-049901fde844',
          name: 'uses ItemModel',
          kind: 'dependency',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'ca7001cd-5a8f-4826-8875-f69c12c8a91a',
          name: 'uses RepositoryId',
          kind: 'dependency',
          source: '',
          target: 'RepositoryId',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
