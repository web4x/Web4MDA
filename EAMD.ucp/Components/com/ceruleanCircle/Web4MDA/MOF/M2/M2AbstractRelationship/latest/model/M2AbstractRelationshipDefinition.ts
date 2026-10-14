import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M2AbstractRelationship` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M2AbstractRelationshipDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'b6ffc2b0-44d5-426e-af90-95f1f8d28465',
      name: 'M2AbstractRelationship',
      level: 'M2',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M2',
      isEntry: true,
      typeArguments: { UcpComponent: ['RelationshipModel'] },
      methods: [
        new MethodModel().init({
          uuid: 'b20e5ce6-a52c-4dbc-ba5c-8d93b73d2580',
          name: 'relationship',
          returnType: 'RelationshipModel',
          body: [
            'return this.model instanceof RelationshipModel ? this.model : new RelationshipModel();',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '341f6903-dfcc-4a5c-9669-c5991f30420a',
          name: 'kind',
          returnType: "RelationshipModel['kind']",
          body: [
            'return this.relationship.kind;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '8be3cc10-a92e-47d9-bae0-a4f49357ff5a',
          name: 'source',
          returnType: 'string',
          body: [
            'return this.relationship.source;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '9df8eacb-cd1a-4090-9ae4-974f3d43c492',
          name: 'target',
          returnType: 'string',
          body: [
            'return this.relationship.target;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '0ab59cc4-3666-4143-8adf-9c28a773f82b',
          name: 'redefines',
          returnType: 'string',
          body: [
            'return this.relationship.redefines;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '2fdb8d03-f390-46aa-87b3-885fa44d8e4a',
          name: 'initializer',
          returnType: 'string',
          body: [
            'return this.relationship.initializer;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '67bcac45-9c92-4b10-aefe-f741741a4077',
          name: 'declaredType',
          returnType: 'string',
          body: [
            'return this.relationship.type;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '250a02e9-ca97-485e-b840-e429caf67c1b',
          name: 'visibility',
          returnType: "RelationshipModel['visibility']",
          body: [
            'return this.relationship.visibility;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '8488a731-9eea-452e-978c-1b9a9fb3bcd2',
          name: 'multiplicity',
          returnType: "RelationshipModel['multiplicity']",
          body: [
            "return this.relationship.multiplicity === '' ? '0..1' : this.relationship.multiplicity;",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '92bedd2b-1fe6-4605-b19a-230b4ee1a55b',
          name: 'isMany',
          returnType: 'boolean',
          body: [
            "return this.multiplicity.endsWith('n');",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'b493e8b4-04ec-4960-98ad-e85c477929b7',
          name: 'isOptional',
          returnType: 'boolean',
          body: [
            "return this.multiplicity.startsWith('0');",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '8a12ed31-7a4d-4367-8869-1e2482cb6984',
          name: 'toSource',
          returnType: 'string',
          body: [
            'return `${this.name}: ${this.target} ${this.multiplicity}`;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'df17d1fa-dfab-44ec-8452-cfcd5018ce68',
          name: 'defaults',
          returnType: 'Init<RelationshipModel>',
          body: [
            'return {',
            "  name: '',",
            "  kind: '',",
            "  source: '',",
            "  target: '',",
            "  multiplicity: '0..1',",
            "  redefines: '',",
            "  type: '',",
            "  visibility: 'public',",
            "  initializer: '',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '7c23de27-ff83-4122-a5c1-0b1bd0e6c905',
          name: 'incorporates',
          returnType: 'typeof RelationshipModel',
          body: [
            'return RelationshipModel; // the ONE authored mark (plan 2026-10-11 ruling 4): a stored RelationshipModel unit is typed by THIS component; M2AbstractCollection/Dependency inherit it, own none',
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '2d829725-7e56-453f-a5f2-f13f915241bf',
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
          uuid: 'c5b66915-d25b-4487-a93d-cb4729d32278',
          name: 'instanceOf M3Relationship',
          description: 'instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2AbstractRelationship called new M3Relationship()) — spec/mof-self.md rule 2',
          kind: 'instanceOf',
          source: '',
          target: 'M3Relationship',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '51a7fe33-75ad-46a9-890d-70702f1877eb',
          name: 'uses Model',
          kind: 'dependency',
          source: '',
          target: 'Model',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '1cea6be8-e056-4424-8382-9e649bdcbaff',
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
          uuid: '2b2f541e-07c4-4138-8fdc-82c1fe49d147',
          name: 'uses RelationshipModel',
          kind: 'dependency',
          source: '',
          target: 'RelationshipModel',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'd74b0ffb-0f17-4d44-add6-634547159c50',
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
          uuid: 'a511e9e5-6366-400f-8471-4c67e3f7202c',
          name: 'uses M3Relationship',
          kind: 'dependency',
          source: '',
          target: 'M3Relationship',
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
