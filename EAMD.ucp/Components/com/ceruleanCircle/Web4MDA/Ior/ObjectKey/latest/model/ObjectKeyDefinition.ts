import { ClassModel } from '../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `ObjectKey` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class ObjectKeyDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '9b34991c-be9a-48db-8f52-cdb208104efb',
      name: 'ObjectKey',
      description: 'CORBA object_key: component vs instance is WHAT IT KEYS (rule 2). Spec 14 I1.',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.Ior',
      isEntry: true,
      typeArguments: { UcpComponent: ['ObjectKeyModel'] },
      imports: [
        new ImportModel().init({
          uuid: '3f0108b5-0146-4e10-abf8-d3358e35bea3',
          name: 'ObjectKeyModel',
          declaredBy: 'ObjectKeyModel',
        }),
        new ImportModel().init({
          uuid: 'f63c8a29-0c15-4449-a862-736ebfc94e29',
          name: 'RepositoryId',
          declaredBy: 'RepositoryId',
        }),
        new ImportModel().init({
          uuid: 'c9163872-adb9-4359-8873-936ad22d6ef9',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'feb368b8-1342-4310-9a1a-a21b30a933d7',
          name: 'repositoryId',
          returnType: 'RepositoryId | undefined',
          body: [
            'return this.model.repositoryId;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'be0bd5c7-53b6-4c68-98a5-6dace2545028',
          name: 'isInstance',
          returnType: 'boolean',
          body: [
            "return (this.model.instanceUuid ?? '') !== '';",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '6b480ea5-ce78-48fd-a8e1-5325feb69eb9',
          name: 'toString',
          returnType: 'string',
          body: [
            "return this.isInstance ? (this.model.instanceUuid ?? '') : (this.model.repositoryId?.toString() ?? '');",
          ],
          visibility: 'public',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'f0f05505-ae06-4993-ab4c-1948f7a47c3e',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'b87928ff-c218-4739-88de-6b73030c6358',
          name: 'uses ObjectKeyModel',
          kind: 'dependency',
          source: '',
          target: 'ObjectKeyModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '52e8fb5e-9884-434b-9a76-569deae99bdc',
          name: 'uses RepositoryId',
          kind: 'dependency',
          source: '',
          target: 'RepositoryId',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '0ab6b93a-9d85-4308-999f-e936d53454cb',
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
