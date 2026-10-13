import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M3Relationship` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M3RelationshipDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '890d337b-2bcd-4d4f-a1de-7c096250818d',
      name: 'M3Relationship',
      level: 'M3',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M3',
      isEntry: true,
      typeArguments: { M3Element: ['RelationshipModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'fd9305dd-7a6c-444d-a594-7525d55a1c2b',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
        }),
        new ImportModel().init({
          uuid: '27c0268f-96e3-435c-bcea-a972c90e8a7f',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '4825c7ab-0d58-4971-bd2e-0310601aaa46',
          name: 'M3Element',
          declaredBy: 'M3Element',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '2d7f9de4-8d13-48e3-aa91-b3d5fe81dc8c',
          name: 'kind',
          returnType: "RelationshipModel['kind']",
          body: [
            "return this.model.kind ?? '';",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '7a8a0490-4333-4ec9-8f8e-5b6954452117',
          name: 'source',
          returnType: 'string',
          body: [
            "return this.model.source ?? '';",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'ebcb7a6e-59fb-4a6d-82d0-ba777ff99af9',
          name: 'target',
          returnType: 'string',
          body: [
            "return this.model.target ?? '';",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '7cbf32e2-5b4d-40c6-8bad-b41881bfccf8',
          name: 'opposite',
          parameters: [
            new ParameterModel().init({
              uuid: '8aedd110-86c9-47f3-a96b-ae4473041cde',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'RelationshipModel',
          body: [
            'return new RelationshipModel().init({',
            '  name: name,',
            '  kind: this.kind,',
            '  source: this.target,',
            '  target: this.source,',
            "  multiplicity: '0..n',",
            "  redefines: '',",
            "  initializer: '',",
            '});',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'e8794e0b-7919-4bbb-b749-308dcb7efd70',
          name: 'defaults',
          returnType: 'Init<RelationshipModel>',
          body: [
            'return {',
            "  name: 'M3Relationship',",
            "  kind: '',",
            "  source: '',",
            "  target: '',",
            "  multiplicity: '',",
            "  redefines: '',",
            "  initializer: '',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '9fea2386-c146-4b91-9c31-d7fcddc7b327',
          name: 'extends M3Element',
          kind: 'generalization',
          source: '',
          target: 'M3Element',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '3a4cc248-a7ac-4fa0-bb78-ede62cea58de',
          name: 'uses RelationshipModel',
          kind: 'dependency',
          source: '',
          target: 'RelationshipModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '5c657826-68de-497c-9035-763f98eaafbf',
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
          uuid: 'e1d3c521-20e2-4bbc-bb1f-4561dc8a9ae7',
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
