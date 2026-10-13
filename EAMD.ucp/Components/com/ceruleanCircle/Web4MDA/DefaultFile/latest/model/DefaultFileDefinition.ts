import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `DefaultFile` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class DefaultFileDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '6b83f4f7-cfa2-44ec-b40b-2640e9ac16a2',
      name: 'DefaultFile',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isEntry: true,
      typeArguments: { UcpComponent: ['FileModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'c70620b9-16cc-4020-a680-ba4d762c2502',
          name: 'File',
          declaredBy: 'File',
          isInterface: true,
        }),
        new ImportModel().init({
          uuid: '2f05aa45-dd66-4006-84c4-0e22c9a4ec3a',
          name: 'FileModel',
          declaredBy: 'FileModel',
        }),
        new ImportModel().init({
          uuid: '3eb36dc8-e8ec-4bc2-9650-9459cf92d374',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
        new ImportModel().init({
          uuid: 'f7932d85-a217-4cc4-8619-cf90ea56a0c3',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'b603d15d-9216-4df4-b80b-29b07bbbe2e6',
          name: 'read',
          returnType: 'Promise<string>',
          body: [
            "return this.refuse('read');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'b79e02e5-107e-469e-a288-e683d0b8d76f',
          name: 'write',
          parameters: [
            new ParameterModel().init({
              uuid: '9d2a7cca-1d03-449f-b0bb-0161e36e6e5e',
              name: '_text',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            "return this.refuse('write');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '5a09b116-d7c6-435e-9db2-553324f22a56',
          name: 'exists',
          returnType: 'Promise<boolean>',
          body: [
            "return this.refuse('exists');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'c9d07819-82ed-4515-8e4f-39867e9ee64e',
          name: 'remove',
          returnType: 'Promise<this>',
          body: [
            "return this.refuse('remove');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '4cb80ae1-c2af-4e63-9618-7286c7baf25e',
          name: 'link',
          parameters: [
            new ParameterModel().init({
              uuid: '1241b694-1c1d-45f4-88e7-bc65530b6d6c',
              name: '_target',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            "return this.refuse('link');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '188e5113-c972-43f1-a868-4be452b8a3e5',
          name: 'copyTo',
          parameters: [
            new ParameterModel().init({
              uuid: '60c25d0d-e83e-4e6d-85f7-f6bfa57d4af4',
              name: '_target',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            "return this.refuse('copyTo');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '8adaf1e1-7c2c-4d26-96cb-afb817583eae',
          name: 'refuse',
          parameters: [
            new ParameterModel().init({
              uuid: 'a438d4f3-5d83-4fc7-8942-6c77bf9e28d2',
              name: 'operation',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'never',
          body: [
            "throw new Error(`${this.constructor.name}.${operation}(): the file-unit contract has no I/O here — use NodeJSFile (Node) or BrowserFile (browser) for '${this.path}'`);",
          ],
          visibility: 'protected',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '7e28cd4c-dc4e-4d80-9012-2ecb388edb37',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'b46607c9-226a-4793-b4f1-77c8c943e2e4',
          name: 'implements File',
          kind: 'realization',
          source: '',
          target: 'File',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '91e831d4-2267-43ed-99f5-ff9ea2018b7a',
          name: 'uses File',
          kind: 'dependency',
          source: '',
          target: 'File',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '71c6c6e7-a423-4cf3-acc3-2b7329d81823',
          name: 'uses FileModel',
          kind: 'dependency',
          source: '',
          target: 'FileModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '6f3d3878-53ca-4af6-8b24-de345bca8ad0',
          name: 'uses Interface',
          kind: 'dependency',
          source: '',
          target: 'Interface',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '8fdbda1a-9cc0-4b4b-95aa-e70909fbed23',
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
