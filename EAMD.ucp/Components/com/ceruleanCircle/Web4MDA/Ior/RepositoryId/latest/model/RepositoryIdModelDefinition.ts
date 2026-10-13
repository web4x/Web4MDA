import { ClassModel } from '../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `RepositoryIdModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class RepositoryIdModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'f5269286-0935-406f-bafc-4b5445e6a8e7',
      name: 'RepositoryIdModel',
      description: 'CORBA type_id: an instance of the existing `Namespace`, the name, an instance of the existing `Version`. Spec 14 I1.',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.Ior',
      imports: [
        new ImportModel().init({
          uuid: 'bf4d1463-346c-492c-b95e-3945f7b71bc5',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
        new ImportModel().init({
          uuid: 'bd51b08e-6ab0-48ad-a00d-b9ecb6ca1754',
          name: 'Namespace',
          declaredBy: 'Namespace',
        }),
        new ImportModel().init({
          uuid: '5cc1a7f4-ebb0-430a-9d1e-80c5ae5bfd0a',
          name: 'Version',
          declaredBy: 'Version',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '9fa726c5-bbce-4e86-981f-2f8a6fbb97c9',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '6f04a452-1d3a-4917-ab39-cebc21da4a6b',
          name: 'namespace',
          kind: 'contains',
          source: 'RepositoryIdModel',
          target: 'Namespace',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '91a2fb11-ef6f-478d-8892-24ba514fedb3',
          name: 'version',
          kind: 'contains',
          source: 'RepositoryIdModel',
          target: 'Version',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '03b0924e-1338-42b0-b641-514c86f8d5b5',
          name: 'uses ItemModel',
          kind: 'dependency',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'dfe2cee8-95df-49a0-a271-56f38b8c4681',
          name: 'uses Namespace',
          kind: 'dependency',
          source: '',
          target: 'Namespace',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '3e3b38ae-d1ec-4154-82e4-45c0c2ac058a',
          name: 'uses Version',
          kind: 'dependency',
          source: '',
          target: 'Version',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
