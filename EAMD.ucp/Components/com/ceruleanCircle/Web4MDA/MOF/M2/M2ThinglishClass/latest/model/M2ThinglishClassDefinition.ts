import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M2ThinglishClass` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M2ThinglishClassDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '8202e598-b04e-432a-bf3d-3da7a7f56ccb',
      name: 'M2ThinglishClass',
      level: 'M2',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M2',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: '3ec11b72-d0fc-48ca-94e1-5e9f34f018ba',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: 'dcd22705-069e-42b9-b089-44f8b4ea43a9',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '787d9d38-68a1-4611-a33b-ac429a5d6a31',
          name: 'ImportModel',
          declaredBy: 'ImportModel',
        }),
        new ImportModel().init({
          uuid: 'c8ce834f-b3ff-42a2-8594-e93b134d9722',
          name: 'MethodModel',
          declaredBy: 'MethodModel',
        }),
        new ImportModel().init({
          uuid: '29fdd9d3-f5c7-4f9b-b659-1f4f3a2f422a',
          name: 'M2AbstractRelationship',
          declaredBy: 'M2AbstractRelationship',
        }),
        new ImportModel().init({
          uuid: 'a8953419-ac1d-48ba-97e6-3fcc9797b70b',
          name: 'M2ES2020Class',
          declaredBy: 'M2ES2020Class',
        }),
        new ImportModel().init({
          uuid: '855e04c4-aab1-4256-8d87-3efbe5ba9238',
          name: 'M3Class',
          declaredBy: 'M3Class',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '50ea3e58-94f5-4083-92a9-23119b06f880',
          name: 'directory',
          returnType: 'string',
          body: [
            "return 'thinglish.js';",
          ],
          visibility: 'public',
          isOverride: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '69362ccf-024c-4404-be14-b1d509f532fb',
          name: 'extensionOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'ffe50598-0d35-4fb4-97d2-173b319f5823',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return c.isInterface ? 'interface.js' : 'class.js';",
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '03cf8ea7-483f-4bc9-9cf7-6645d1966220',
          name: 'importFileOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'cdc78cc6-2bf9-43d4-82c0-efe8d8a3900a',
              name: 'i',
              type: 'ImportModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return `${i.declaredBy}.${i.isInterface ? 'interface' : 'class'}.js`;",
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'df25c184-d0c3-4058-9259-673f746da409',
          name: 'renders',
          parameters: [
            new ParameterModel().init({
              uuid: 'e39a6119-f7f6-45e5-bc6f-a2511db72e60',
              name: '_m',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            'return true;',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '6571beae-a234-44dc-bbf5-912c293a8ee7',
          name: 'relationshipMemberLines',
          parameters: [
            new ParameterModel().init({
              uuid: '98a656c8-9b5b-42d9-964c-11cc9cf25dd4',
              name: 'end',
              type: 'M2AbstractRelationship',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '777e17c1-d816-40e8-8475-1be51bf810a0',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "return ['', `  get ${end.name}() {`, `    throw new Error('${c.name}.${end.name}: interface member');`, '  }'];",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'cb5aa0d4-1c5a-4224-acb6-0fcacccb1f1f',
          name: 'methodLines',
          parameters: [
            new ParameterModel().init({
              uuid: '99598704-a59c-4124-a741-0c4cdffcf917',
              name: 'm',
              type: 'MethodModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '8fa628c0-c876-4df2-be94-41fa80d60946',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'if (!m.isAbstract) return super.methodLines(m, c);',
            "return [`  ${this.signature(m)} {`, `    throw new Error('${c.name}.${m.name}: interface member');`, '  }'];",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '98810f1c-a047-4930-9fad-bba8e8a9e175',
          name: 'defaults',
          returnType: 'Init<ClassModel>',
          body: [
            'return {',
            '  ...super.defaults(),',
            "  name: 'M2ThinglishClass',",
            "  language: 'Thinglish',",
            "  namespace: '',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '81e477c8-1443-4b1b-9de2-08d0e138d59b',
          name: 'extends M2ES2020Class',
          kind: 'generalization',
          source: '',
          target: 'M2ES2020Class',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '0709795f-827d-44d0-b1be-6eca160b8285',
          name: 'instanceOf M3Class',
          description: 'instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2ThinglishClass called new M3Class()) — spec/mof-self.md rule 2',
          kind: 'instanceOf',
          source: '',
          target: 'M3Class',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'a0b57b79-75f5-4932-be59-66c2a3fcd5de',
          name: 'uses ClassModel',
          kind: 'dependency',
          source: '',
          target: 'ClassModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'e149bc7d-296b-4372-88b2-58e7a294bb71',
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
          uuid: '01e59abf-0668-4e93-8652-2c6020ecf0ca',
          name: 'uses ImportModel',
          kind: 'dependency',
          source: '',
          target: 'ImportModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'cd8d9c83-8af5-405f-aa3a-461e666d6a44',
          name: 'uses MethodModel',
          kind: 'dependency',
          source: '',
          target: 'MethodModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'df9ae7f5-0b96-47b2-8e88-bb95f8fa1739',
          name: 'uses M2AbstractRelationship',
          kind: 'dependency',
          source: '',
          target: 'M2AbstractRelationship',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '10a58104-eb28-43af-a8a5-bb7c0670da34',
          name: 'uses M2ES2020Class',
          kind: 'dependency',
          source: '',
          target: 'M2ES2020Class',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '72540bea-af73-410c-a648-2ebddcf51356',
          name: 'uses M3Class',
          kind: 'dependency',
          source: '',
          target: 'M3Class',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
