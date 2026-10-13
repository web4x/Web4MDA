import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `SpecIteration` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class SpecIterationDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '20ce8fa0-69e4-4239-8e50-4a0ecb09ebca',
      name: 'SpecIteration',
      description: 'The model generates the `SpecIteration` class; `M1Catalog.load()` collects it (rule 5). Spec 13 S3.',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isEntry: true,
      typeArguments: { UcpUnit: ['SpecIterationModel'] },
      imports: [
        new ImportModel().init({
          uuid: '37520411-ea24-4f14-91de-408ad6bb72c9',
          name: 'SpecIterationModel',
          declaredBy: 'SpecIterationModel',
        }),
        new ImportModel().init({
          uuid: '3b61e5a7-1fbd-4b38-a474-2bb4dae616a2',
          name: 'UcpUnit',
          declaredBy: 'UcpUnit',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'ac8679b0-57bc-4703-a055-dbc6a7fd49db',
          name: 'defaultModel',
          returnType: 'SpecIterationModel',
          body: [
            'return new SpecIterationModel();',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '380faede-214e-4831-aac3-29d39b893e53',
          name: 'fail',
          parameters: [
            new ParameterModel().init({
              uuid: '312e5ff3-cd05-46f6-8bc1-ee979e0d2021',
              name: 'member',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'never',
          body: [
            'const error = new Error(`${member}: implemented in the following spec iteration (spec/scenario.md)`);',
            "error.name = 'SpecIteration';",
            'throw error;',
          ],
          visibility: 'public',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'f4787df1-849b-4158-a59c-3f873d0985b0',
          name: 'extends UcpUnit',
          kind: 'generalization',
          source: '',
          target: 'UcpUnit',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'a47b1b44-3bb1-4603-9258-c6b9b93967c6',
          name: 'uses SpecIterationModel',
          kind: 'dependency',
          source: '',
          target: 'SpecIterationModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '5712e860-b8d4-4f9c-a455-b3f58a81d3bb',
          name: 'uses UcpUnit',
          kind: 'dependency',
          source: '',
          target: 'UcpUnit',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
