import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M3Method` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M3MethodDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'a327baa8-578b-4277-aa7b-8f4af74f0acb',
      name: 'M3Method',
      level: 'M3',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M3',
      component: 'com.ceruleanCircle.Web4MDA.MOF.M3.M3Method',
      isEntry: true,
      typeArguments: { M3Element: ['MethodModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'ab86ad2e-1650-48aa-a2ec-8c7ab72e3f5a',
          name: 'MethodModel',
          declaredBy: 'MethodModel',
        }),
        new ImportModel().init({
          uuid: 'd951238c-eab2-4275-a55a-aba64f47677c',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '8dca6bd4-0a51-4a1a-b2f3-928e241f87ca',
          name: 'M3Element',
          declaredBy: 'M3Element',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '08d8ef74-c1ae-48fd-8fc9-e7865792b353',
          name: 'defaults',
          returnType: 'Init<MethodModel>',
          body: [
            'return {',
            "  name: 'M3Method',",
            "  returnType: '',",
            "  visibility: 'public',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'b375a569-989d-45a1-beef-8968b12a5c9b',
          name: 'extends M3Element',
          kind: 'generalization',
          source: '',
          target: 'M3Element',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
