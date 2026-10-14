import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { StateModel } from '../../../../../latest/src/ts/EAM/layer3/StateModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M1Class` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M1ClassDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'd3370471-e449-4d82-bf9e-31178028987a',
      name: 'M1Class',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M1',
      isEntry: true,
      typeArguments: { UcpComponent: ['ClassModel'] },
      methods: [
        new MethodModel().init({
          uuid: '61dc745a-6c4b-410a-b3bc-0a51fda2444b',
          name: 'init',
          parameters: [
            new ParameterModel().init({
              uuid: '6462641d-64d9-45ea-b558-d0a87327252e',
              name: 'model',
              type: 'Init<ClassModel> | ClassModel',
              defaultValue: '',
              isOptional: true,
            }),
            new ParameterModel().init({
              uuid: '9447b22b-caf3-4943-b5f6-870575aed18f',
              name: 'metaclass',
              type: 'M2ES2020Class',
              defaultValue: '',
              isOptional: true,
            }),
          ],
          returnType: 'this',
          body: [
            'super.init(model);',
            'this.metaclass = metaclass;',
            'return this;',
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '0ebb511f-93a8-4f8d-a863-36f9925b16d6',
          name: 'classModel',
          returnType: 'ClassModel',
          body: [
            'return this.model instanceof ClassModel ? this.model : new ClassModel();',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '70aa62a1-f275-4b1a-b6ad-34118ba70234',
          name: 'extension',
          returnType: 'string',
          body: [
            "return this.metaclass === undefined ? '' : this.metaclass.extensionOf(this.classModel);",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '6ab007e8-2988-4c54-9ac6-a4750d30d304',
          name: 'toSource',
          returnType: 'string',
          body: [
            "return this.metaclass === undefined ? '' : this.metaclass.sourceOf(this.classModel);",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '8eae1e08-2276-4761-abba-9d40b85724f4',
          name: 'save',
          parameters: [
            new ParameterModel().init({
              uuid: '2253a9c3-a383-4539-8dd7-2e48c710cc35',
              name: 'dir',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<string>',
          body: [
            'const source = this.toSource();',
            "if (source === '') return '';",
            'const file = new NodeJSFolder().init({',
            '  name: dir,',
            "}).file(this.extension === '' ? this.name : `${this.name}.${this.extension}`);",
            'await file.writeAtomic(source);',
            'return file.path;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'f1f7b32c-8a6a-439d-badf-d8df9aa22b5c',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '4766c4c4-21ed-4b44-b52d-56418e80e230',
          name: 'uses Init',
          kind: 'dependency',
          source: '',
          target: 'Init',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
          isTypeOnly: true,
        }),
        new RelationshipModel().init({
          uuid: 'a71c0487-7201-4d44-bef5-8ba4c18fb5ff',
          name: 'uses ClassModel',
          kind: 'dependency',
          source: '',
          target: 'ClassModel',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '365bec90-9a06-4622-9a64-82af953305ef',
          name: 'uses NodeJSFolder',
          kind: 'dependency',
          source: '',
          target: 'NodeJSFolder',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '2d1d9f39-e39c-49f7-8a94-68c17aeb4e33',
          name: 'uses UcpComponent',
          kind: 'dependency',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '89a74854-e023-4a97-b548-3bfafca0084c',
          name: 'uses M2ES2020Class',
          kind: 'dependency',
          source: '',
          target: 'M2ES2020Class',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
          isTypeOnly: true,
        }),
      ],
      states: [
        new StateModel().init({
          uuid: '2898a63c-86e0-4660-b156-1de8bac85afc',
          name: 'metaclass',
          type: 'M2ES2020Class | undefined',
          visibility: 'private',
          initializer: 'undefined',
          position: 0,
        }),
      ],
    });
  }
}
