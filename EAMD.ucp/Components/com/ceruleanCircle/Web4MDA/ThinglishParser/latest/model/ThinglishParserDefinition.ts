import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `ThinglishParser` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class ThinglishParserDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '98ab9e46-e359-4cdf-b60d-3b21ad5fac10',
      name: 'ThinglishParser',
      description: 'The model generates the `ThinglishParser` class; `M1Catalog.load()` collects it (rule 5). Spec 13 S2.',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isEntry: true,
      typeArguments: { UcpComponent: ['ThinglishParserModel'] },
      imports: [
        new ImportModel().init({
          uuid: '71224f39-68c8-4d60-9803-347579994264',
          name: 'ThinglishParserModel',
          declaredBy: 'ThinglishParserModel',
        }),
        new ImportModel().init({
          uuid: '4bf3cafe-6248-4759-80a6-fbea86c26b86',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: 'a61d18e2-7812-4d2d-9337-cd5c7c9ece7e',
          name: 'M2ES2020Class',
          declaredBy: 'M2ES2020Class',
        }),
        new ImportModel().init({
          uuid: '64112b45-f2f5-4219-8012-f1f0ee3b64f3',
          name: 'SpecIteration',
          declaredBy: 'SpecIteration',
        }),
        new ImportModel().init({
          uuid: 'a8603b17-bff4-4f9c-a30c-1d889d7f701b',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '7012aa23-2973-4b28-8b50-019cd03c61a7',
          name: 'parse',
          parameters: [
            new ParameterModel().init({
              uuid: '9ffd4e4c-d1c3-4fdd-b6e8-d7ca19242597',
              name: 'text',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'ClassModel',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ThinglishParser.parse');",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '18986d7d-9cf4-4c54-a397-c480748509ca',
          name: 'toPIM',
          parameters: [
            new ParameterModel().init({
              uuid: '79d1c3b2-7961-4ffb-8df3-6fe7039b6902',
              name: 'unit',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'ClassModel',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ThinglishParser.toPIM');",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '87db39b2-959b-433f-8def-ac02b9b62e74',
          name: 'compile',
          parameters: [
            new ParameterModel().init({
              uuid: '85ac2cb9-505d-49f0-a16b-0e6e0130f5a3',
              name: 'language',
              type: 'M2ES2020Class',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ThinglishParser.compile');",
          ],
          visibility: 'public',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '07d06f4c-167f-4e6f-b7a8-1098faac89f9',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '31d76dbc-cc9f-4ec1-8068-bc7366d289fb',
          name: 'uses ThinglishParserModel',
          kind: 'dependency',
          source: '',
          target: 'ThinglishParserModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'bd0d60e0-09a7-4313-b00c-0e3ab9c8f9e4',
          name: 'uses ClassModel',
          kind: 'dependency',
          source: '',
          target: 'ClassModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'de429fd1-2d81-4e55-8de4-dbdd4aabb19b',
          name: 'uses M2ES2020Class',
          kind: 'dependency',
          source: '',
          target: 'M2ES2020Class',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'efebfd0a-3a09-4301-aa89-4c0ef4d8e3a4',
          name: 'uses SpecIteration',
          kind: 'dependency',
          source: '',
          target: 'SpecIteration',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '8afec906-1a46-4d58-84cf-4463ebc83b43',
          name: 'uses UcpComponent',
          kind: 'dependency',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
