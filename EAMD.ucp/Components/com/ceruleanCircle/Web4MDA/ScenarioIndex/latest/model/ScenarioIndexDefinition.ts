import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `ScenarioIndex` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class ScenarioIndexDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '55a59e52-a105-444d-b9f9-7e1e9a3ba547',
      name: 'ScenarioIndex',
      description: 'The model generates the `ScenarioIndex` class; `M1Catalog.load()` collects it (rule 5). Spec 13 S3.',
      level: 'M1',
      language: '',
      namespace: 'Web4MDA',
      isEntry: true,
      typeArguments: { UcpComponent: ['ScenarioIndexModel'] },
      imports: [
        new ImportModel().init({
          uuid: '6b4440aa-1221-45a1-93a4-aa2aba60f578',
          name: 'InternetProfile',
          declaredBy: 'InternetProfile',
        }),
        new ImportModel().init({
          uuid: '26284c17-cbcf-4d34-ae98-17a94c873544',
          name: 'ScenarioIndexModel',
          declaredBy: 'ScenarioIndexModel',
        }),
        new ImportModel().init({
          uuid: '7119535e-c7cd-4184-a2b9-214b69a15df7',
          name: 'DefaultFile',
          declaredBy: 'DefaultFile',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: 'ff5f249d-fc92-4304-969d-5a810e35f069',
          name: 'DefaultFolder',
          declaredBy: 'DefaultFolder',
        }),
        new ImportModel().init({
          uuid: '30a8e000-34af-4020-8a8a-835991a1cd15',
          name: 'ScenarioUnit',
          declaredBy: 'ScenarioUnit',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '7b2d79a5-b796-4bb9-ac89-41a7ce50539f',
          name: 'SpecIteration',
          declaredBy: 'SpecIteration',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '01f4f118-58ea-475b-baa7-e55dcc90aaa7',
          name: 'profile',
          returnType: 'InternetProfile | undefined',
          body: [
            'const m = this.model;',
            'return m instanceof ScenarioIndexModel ? m.profile : undefined;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'd463a3de-6ede-4caf-92a7-aa20eddbc2e6',
          name: 'pathOf',
          parameters: [
            new ParameterModel().init({
              uuid: '6cd3702b-65df-44d7-817e-e395c2a9aa4e',
              name: 'uuid',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return `${[...uuid.slice(0, 5)].join('/')}/${uuid}.scenario.json`;",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '5abfc2b0-7c01-495b-8cdc-a21b71e4a381',
          name: 'put',
          parameters: [
            new ParameterModel().init({
              uuid: '71620dcd-6030-4e30-ae68-ee2835901c8e',
              name: 'unit',
              type: 'ScenarioUnit',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ScenarioIndex.put');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '6d5b2ab1-9bac-446d-b80b-e8e5e144c015',
          name: 'get',
          parameters: [
            new ParameterModel().init({
              uuid: 'b0aaa1b0-65e1-49bc-a910-2ce0645a5694',
              name: 'uuid',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<ScenarioUnit>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ScenarioIndex.get');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'a6aa92b1-be3b-4d4d-b16f-7cbe8fac4dd3',
          name: 'has',
          parameters: [
            new ParameterModel().init({
              uuid: 'f30b8408-893d-43da-8c85-10c683a59a03',
              name: 'uuid',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<boolean>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ScenarioIndex.has');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '06566aed-f64f-49a1-ae7c-477196592ed2',
          name: 'remove',
          parameters: [
            new ParameterModel().init({
              uuid: '5ac43e9b-33da-4d0a-ad3a-f76cc7b65b71',
              name: 'uuid',
              type: 'string',
              defaultValue: "''",
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ScenarioIndex.remove');",
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'a2c9da27-7627-498b-98a2-c15ae5da6a76',
          name: 'list',
          returnType: 'Promise<Array<DefaultFile | DefaultFolder>>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ScenarioIndex.list');",
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '37bced70-b79d-47d0-bc95-e0bbdab77e86',
          name: 'link',
          parameters: [
            new ParameterModel().init({
              uuid: '4daa1627-cd80-4978-8446-ad2325b5ed49',
              name: 'unit',
              type: 'ScenarioUnit',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'c6e8d497-e330-49c3-b202-f515a769889d',
              name: 'path',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ScenarioIndex.link');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'e8748e7f-511e-4584-8226-4f23d7c9a9a9',
          name: 'unlink',
          parameters: [
            new ParameterModel().init({
              uuid: '1ca84e21-2327-4e12-862c-2808fbbbd4ff',
              name: 'path',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ScenarioIndex.unlink');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '0ba06ccf-e689-467c-8d00-64f4ba574c8c',
          name: 'copy',
          parameters: [
            new ParameterModel().init({
              uuid: '08a6bcdf-6ad1-4208-a912-a0bc1f863cfc',
              name: 'unit',
              type: 'ScenarioUnit',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '6cfbce62-a487-409a-9d38-9e0ca601ae60',
              name: 'target',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ScenarioIndex.copy');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '65d3acb8-3845-4200-a243-b27c06d24131',
          name: 'sync',
          parameters: [
            new ParameterModel().init({
              uuid: '8f5a75c7-2220-4f10-b5fd-0d92fb029818',
              name: 'unit',
              type: 'ScenarioUnit',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ScenarioIndex.sync');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'ff02d075-0987-42ef-8f2d-34cacc984879',
          name: 'unitFor',
          parameters: [
            new ParameterModel().init({
              uuid: '8de2d2f4-fd84-4309-8c88-1cf155584c3a',
              name: 'file',
              type: 'DefaultFile',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<ScenarioUnit>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ScenarioIndex.unitFor');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '1da6c281-f9c1-43dc-9862-4d405613d1e1',
          name: 'extends DefaultFolder',
          kind: 'generalization',
          source: '',
          target: 'DefaultFolder',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
}
