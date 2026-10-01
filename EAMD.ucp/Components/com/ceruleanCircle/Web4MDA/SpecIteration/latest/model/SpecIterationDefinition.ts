import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `SpecIteration` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5). Spec 13 S2.
 */
export class SpecIterationDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'ae6fb14e-7a39-46d3-b3dd-0a8c2995b619',
      name: 'SpecIteration',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { UcpComponent: ['SpecIterationModel'] },
      imports: [
        new ImportModel().init({
          uuid: '2679cd95-9736-4151-8efd-781ab81f9884',
          name: 'SpecIterationModel',
          declaredBy: 'SpecIterationModel',
        }),
        new ImportModel().init({
          uuid: '0fa1c57d-2f8d-47a1-b902-bf4ce1fdad32',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '4cc24ccc-4238-44e3-8f49-1389218b3484',
          name: 'fail',
          parameters: [
            new ParameterModel().init({
              uuid: '13a71445-a427-47c4-87c0-6c533fae5f6a',
              name: 'member',
              type: "string",
              defaultValue: '',
            }),
          ],
          returnType: "never",
          body: [
            "const error = new Error(`${member}: implemented in the following spec iteration (spec/scenario.md)`);",
            "error.name = 'SpecIteration';",
            "throw error;",
          ],
          visibility: 'public',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '52f742bb-df2f-4afd-a4d2-8190f6f2054f',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
}
