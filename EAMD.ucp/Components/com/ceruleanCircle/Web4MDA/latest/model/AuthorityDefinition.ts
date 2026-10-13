import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `Authority` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class AuthorityDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'cd1641c9-5093-4f2c-ae03-b7e5e7615c48',
      name: 'Authority',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isAbstract: true,
      isInterface: true,
      imports: [
        new ImportModel().init({
          uuid: 'ced1fe88-d936-4130-8110-f7c070224d9c',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
        new ImportModel().init({
          uuid: '1fc908c9-0995-400a-b04e-53d63f41dfaa',
          name: 'InternetProfile',
          declaredBy: 'InternetProfile',
          isTypeOnly: true,
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '355434f8-8818-438a-a0d2-7842e44a19de',
          name: 'profile',
          returnType: 'InternetProfile | undefined',
          visibility: 'public',
          isAbstract: true,
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '10da1f84-bee3-45aa-a61a-ec6fed6ce3d2',
          name: 'extends Interface',
          kind: 'generalization',
          source: '',
          target: 'Interface',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'd47bf794-2cad-49ee-8894-5d9f085dc496',
          name: 'uses Interface',
          kind: 'dependency',
          source: '',
          target: 'Interface',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '649a64d4-96ea-47ed-93b7-eb9d1a418aa3',
          name: 'uses InternetProfile',
          kind: 'dependency',
          source: '',
          target: 'InternetProfile',
          multiplicity: '1',
          redefines: '',
          initializer: '',
          isTypeOnly: true,
        }),
      ],
    });
  }
}
