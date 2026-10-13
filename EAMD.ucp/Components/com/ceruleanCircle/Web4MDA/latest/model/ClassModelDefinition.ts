import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `ClassModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class ClassModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '8aff3a77-8fb6-4be4-a1e4-d7bc25e3017d',
      name: 'ClassModel',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      imports: [
        new ImportModel().init({
          uuid: '84445119-8257-45a3-bfe7-eb9eba307a24',
          name: 'Defaults',
          declaredBy: 'Defaults',
        }),
        new ImportModel().init({
          uuid: 'cb1e5a72-f96c-4ece-ad54-86966be186d9',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
        new ImportModel().init({
          uuid: '323aee12-c7a9-43a5-bc41-31063e2c6606',
          name: 'AttributeModel',
          declaredBy: 'AttributeModel',
        }),
        new ImportModel().init({
          uuid: '80d85f94-476d-44a1-a744-4f8ca6365c5c',
          name: 'ImportModel',
          declaredBy: 'ImportModel',
        }),
        new ImportModel().init({
          uuid: '3bc61778-baac-4016-9a4d-3ebc1c031620',
          name: 'MethodModel',
          declaredBy: 'MethodModel',
        }),
        new ImportModel().init({
          uuid: '0f2e15ad-da42-4e4a-b34c-2a7389901e26',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
        }),
        new ImportModel().init({
          uuid: '5fd0c63f-9876-4e65-8dc8-ae5c36f10425',
          name: 'TypeAliasModel',
          declaredBy: 'TypeAliasModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: 'dddcbf6d-b87e-4189-9119-61e5c3604a96',
          name: 'level',
          type: "'M1' | 'M2' | 'M3' | ''",
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '93c82e04-22f8-4e65-84b1-aa6d2034b15b',
          name: 'language',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: 'dd22c2fa-c304-45e5-bbc9-4dfde6ae96ce',
          name: 'namespace',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '9eb66782-07db-4c1a-838a-91e79a16503d',
          name: 'version',
          type: '',
          visibility: 'public',
          initializer: 'Defaults.version',
        }),
        new AttributeModel().init({
          uuid: 'dcfec166-af27-4bd4-a878-20084d069e26',
          name: 'isAbstract',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: '9263499b-93f9-4ded-9744-835979c6ecfc',
          name: 'isInterface',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: '3950a6ec-a840-4aac-9983-d3a80c7f4716',
          name: 'isEntry',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: '13609271-279e-496c-95b8-672178202031',
          name: 'typeParameters',
          type: 'string[]',
          visibility: 'public',
          initializer: '[]',
        }),
        new AttributeModel().init({
          uuid: '78325541-b17e-4ac9-a4cc-eea0824fdace',
          name: 'typeArguments',
          type: 'Record<string, string[]>',
          visibility: 'public',
          initializer: '{}',
        }),
        new AttributeModel().init({
          uuid: 'd4cb69ba-a870-4ee5-a4cc-2aa8aec12cfe',
          name: 'imports',
          type: 'ImportModel[]',
          visibility: 'public',
          initializer: '[]',
        }),
        new AttributeModel().init({
          uuid: 'ce8b71b8-353a-4e86-bc03-31446b102e14',
          name: 'attributes',
          type: 'AttributeModel[]',
          visibility: 'public',
          initializer: '[]',
        }),
        new AttributeModel().init({
          uuid: '190703f2-f746-456e-9d1f-7667870d0138',
          name: 'methods',
          type: 'MethodModel[]',
          visibility: 'public',
          initializer: '[]',
        }),
        new AttributeModel().init({
          uuid: 'f04bbe8a-d99d-4a38-9f52-13fa49ca6cc1',
          name: 'relationships',
          type: 'RelationshipModel[]',
          visibility: 'public',
          initializer: '[]',
        }),
        new AttributeModel().init({
          uuid: 'd684e965-640b-4060-8f05-54130080737c',
          name: 'typeAliases',
          type: 'TypeAliasModel[]',
          visibility: 'public',
          initializer: '[]',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '9b53927c-1bc8-4553-8bbc-36ea657c3535',
          name: 'superclass',
          returnType: 'string',
          body: [
            "const g = this.relationships.find((r) => r.kind === 'generalization');",
            "if (g === undefined) return '';",
            'return this.bound(g.target);',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '192f3c48-c1c2-4ec8-9160-01aa25a33f78',
          name: 'interfaces',
          returnType: 'string[]',
          body: [
            "return this.relationships.filter((r) => r.kind === 'realization').map((r) => this.bound(r.target));",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '4205ac70-8389-41ce-abab-c6bcb19837c5',
          name: 'sourceUnit',
          parameters: [
            new ParameterModel().init({
              uuid: '15495fd1-bb90-4739-883f-4f9efe4a50d5',
              name: 'packageQualifiedName',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "const root = packageQualifiedName.split('.'); // the package QUALIFIED name (M1Catalog.packageQualifiedName) — ALL its segments are dropped, never one by assumption (P2a)",
            "const segments = this.namespace.split('.');",
            "if (`${this.namespace}.${this.name}` === packageQualifiedName) return this.name; // the PACKAGE sits AT the root it defines (rule 7a: its namespace is one level above its qualified name) — its unit is the root's own",
            "if (segments.slice(0, root.length).join('.') !== packageQualifiedName) throw new Error(`ClassModel.sourceUnit: ${this.name}'s namespace '${this.namespace}' is not rooted at the package '${packageQualifiedName}'`);",
            "return [...segments.slice(root.length), this.name].join('/');",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '126f9e78-1cc5-49ec-8fba-8e6204d7e80e',
          name: 'bound',
          parameters: [
            new ParameterModel().init({
              uuid: '6cf184da-9116-49c4-ad72-edad75659287',
              name: 'target',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const args = this.typeArguments[target];',
            'if (args === undefined) return target;',
            "return `${target}<${args.join(', ')}>`;",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '0f7c9ad2-4893-4247-a3c5-28ec30f60795',
          name: 'instanceIor',
          parameters: [
            new ParameterModel().init({
              uuid: 'd7d349bd-0ce7-4891-bbb6-bb69bc21cf08',
              name: 'address',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '8912deab-7f36-49e7-859a-ecede87dc350',
              name: 'uuid',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "const type = this.namespace === '' ? this.name : `${this.namespace}.${this.name}`;",
            'return `ior:instance://${address}/${type}.${this.version}/${uuid}`;',
          ],
          visibility: 'public',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '21965708-2afe-4df6-9c16-84cb4907abde',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '54ceacda-a7f9-4bf1-9621-0fdc8c283031',
          name: 'uses Defaults',
          kind: 'dependency',
          source: '',
          target: 'Defaults',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'fb3abe1e-ff71-4156-a23d-47388a389e63',
          name: 'uses ItemModel',
          kind: 'dependency',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '8c21f05e-d84e-4c04-ad7d-c9a00a8f0d89',
          name: 'uses AttributeModel',
          kind: 'dependency',
          source: '',
          target: 'AttributeModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '7b611f9d-d36b-4adf-b772-24a9062eb6ab',
          name: 'uses ImportModel',
          kind: 'dependency',
          source: '',
          target: 'ImportModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '3914a161-c7c2-43cb-8ef3-fa5d3d3483a0',
          name: 'uses MethodModel',
          kind: 'dependency',
          source: '',
          target: 'MethodModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '1223f7c8-491c-4daa-acf3-53ed0aa4c313',
          name: 'uses RelationshipModel',
          kind: 'dependency',
          source: '',
          target: 'RelationshipModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '66ac110b-256b-4695-a434-fdab01bd9e19',
          name: 'uses TypeAliasModel',
          kind: 'dependency',
          source: '',
          target: 'TypeAliasModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
