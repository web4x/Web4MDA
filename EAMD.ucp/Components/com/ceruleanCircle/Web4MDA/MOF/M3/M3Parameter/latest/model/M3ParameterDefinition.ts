import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M3Parameter` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M3ParameterDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '57ffa5f1-50c5-4162-9d6f-cc869d01950d',
      name: 'M3Parameter',
      level: 'M3',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M3',
      isEntry: true,
      typeArguments: { M3Element: ['ParameterModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'f3e2f5e9-6733-4480-a992-303357e78d94',
          name: 'ParameterModel',
          declaredBy: 'ParameterModel',
        }),
        new ImportModel().init({
          uuid: 'ea1d16d1-fcd1-4fa2-b1eb-b9b832f2bd16',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: 'a045728a-6106-4d69-80d5-60186a812397',
          name: 'M3Element',
          declaredBy: 'M3Element',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '2de95530-ec9e-4e7c-be73-33d867fa82e3',
          name: 'defaults',
          returnType: 'Init<ParameterModel>',
          body: [
            'return {',
            "  name: 'M3Parameter',",
            "  type: '',",
            "  defaultValue: '',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '77d573f8-4317-48be-b776-3700bcd6ace8',
          name: 'extends M3Element',
          kind: 'generalization',
          source: '',
          target: 'M3Element',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '6e504396-3e36-4062-9fa7-86d5f8bccd2c',
          name: 'uses ParameterModel',
          kind: 'dependency',
          source: '',
          target: 'ParameterModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'b956f091-8d15-44af-82b7-57222eedbd69',
          name: 'uses Init',
          kind: 'dependency',
          source: '',
          target: 'Init',
          multiplicity: '1',
          redefines: '',
          initializer: '',
          isTypeOnly: true,
        }),
        new RelationshipModel().init({
          uuid: 'e21b617c-400a-4540-9242-120291210021',
          name: 'uses M3Element',
          kind: 'dependency',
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
