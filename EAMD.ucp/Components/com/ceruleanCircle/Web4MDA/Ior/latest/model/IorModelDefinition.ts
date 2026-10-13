import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `IorModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class IorModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'db4478f4-4dcd-41f2-8ac7-a0bb29656e47',
      name: 'IorModel',
      description: 'CORBA IOR = type_id (0..1 in I1–I2) + sequence<TaggedProfile> (1..n) — relationship ends, never flat strings. Spec 14 I1.',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      imports: [
        new ImportModel().init({
          uuid: 'ea4c9a20-7335-4ccc-af7e-ec9918ab50b3',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
        new ImportModel().init({
          uuid: '4d4c26d8-f9ac-4ee5-a3b0-20aed438e6b3',
          name: 'RepositoryId',
          declaredBy: 'RepositoryId',
        }),
        new ImportModel().init({
          uuid: 'b61b4d4d-3ce8-413c-91a7-91de44a56b47',
          name: 'TaggedProfile',
          declaredBy: 'TaggedProfile',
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
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '23a66446-d794-4997-8740-b1a3e09c78d1',
          name: 'typeId',
          kind: 'contains',
          source: 'IorModel',
          target: 'RepositoryId',
          multiplicity: '0..1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '0fd14c27-a55f-4ed0-9c3c-9055ba90ad75',
          name: 'profiles',
          kind: 'contains',
          source: 'IorModel',
          target: 'TaggedProfile',
          multiplicity: '1..n',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '3dc6bca7-5740-41d7-8fb7-da8329dab870',
          name: 'uses ItemModel',
          kind: 'dependency',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '5821272b-c530-4909-8f93-39c33b08ea56',
          name: 'uses RepositoryId',
          kind: 'dependency',
          source: '',
          target: 'RepositoryId',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '30f46c5e-33db-4d6d-9380-a7a3baccc655',
          name: 'uses TaggedProfile',
          kind: 'dependency',
          source: '',
          target: 'TaggedProfile',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
