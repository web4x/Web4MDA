import { ClassModel } from '../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { MethodModel } from '../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `RepositoryId` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class RepositoryIdDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '97e9d116-89b1-48de-a5ac-d4a5c4796747',
      name: 'RepositoryId',
      description: 'CORBA type_id: renders `<ns>.<Name>.<version>` from its Namespace and Version INSTANCES. Spec 14 I1.',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.Ior',
      isEntry: true,
      typeArguments: { UcpComponent: ['RepositoryIdModel'] },
      methods: [
        new MethodModel().init({
          uuid: 'd9139902-4f90-4ae7-9db6-7f35c6da80e2',
          name: 'namespace',
          returnType: 'Namespace | null',
          body: [
            'return this.model.namespace ?? null;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '4ddec641-7bbc-4cd9-be89-2827c4e6972c',
          name: 'version',
          returnType: 'Version | null',
          body: [
            'return this.model.version ?? null;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '4f366fc5-5a19-4b91-a71a-c0243989ae9d',
          name: 'toString',
          returnType: 'string',
          body: [
            'const m = this.model;',
            "return [m.namespace?.namespace ?? '', m.name ?? '', m.version?.name ?? ''].filter((part) => part !== '').join('.');",
          ],
          visibility: 'public',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '8dc253ef-362e-4ab8-99a0-6d22d7bc8044',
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
          uuid: '708b971b-fdc7-4bd7-b0a6-6e0302e62854',
          name: 'uses Namespace',
          kind: 'dependency',
          source: '',
          target: 'Namespace',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '52c4083d-f829-48c6-8b5a-180c3dbd98cb',
          name: 'uses RepositoryIdModel',
          kind: 'dependency',
          source: '',
          target: 'RepositoryIdModel',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '436766b5-d651-4a90-877d-3f038003746c',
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
          uuid: '19e7e70f-d093-4a60-982b-02a1d512e6d7',
          name: 'uses Version',
          kind: 'dependency',
          source: '',
          target: 'Version',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
      ],
    });
  }
}
