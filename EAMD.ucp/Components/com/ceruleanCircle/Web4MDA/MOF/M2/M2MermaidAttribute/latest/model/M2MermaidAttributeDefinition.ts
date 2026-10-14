import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M2MermaidAttribute` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M2MermaidAttributeDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '826f7e73-0872-4133-8454-301c9132eb44',
      name: 'M2MermaidAttribute',
      level: 'M2',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M2',
      isEntry: true,
      methods: [
        new MethodModel().init({
          uuid: 'bb2ac046-dd7f-4e22-a207-8f758c96f0f1',
          name: 'toSource',
          returnType: 'string',
          body: [
            'const a = this.attribute;',
            "const type = this.notationType === '' ? '' : `${this.notationType.replace(/[<[\\]]|(?<!=)>/g, '~')} `; // spec/puml.md rule 1 parity: the declared or derived type; a function type's `=>` keeps its `>`",
            "return `${a.visibility === 'private' ? '-' : a.visibility === 'protected' ? '#' : '+'}${type}${a.name}${a.isStatic ? '$' : ''}`;",
          ],
          visibility: 'public',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '743c3ac7-057d-4d36-afdc-5541a9a5f96a',
          name: 'extends M2AbstractAttribute',
          kind: 'generalization',
          source: '',
          target: 'M2AbstractAttribute',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'd45a86cf-a70c-4d7d-aad4-f1310fcba79e',
          name: 'instanceOf M3Attribute',
          description: 'instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2MermaidAttribute called new M3Attribute()) — spec/mof-self.md rule 2',
          kind: 'instanceOf',
          source: '',
          target: 'M3Attribute',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'f1242e96-34a1-4be3-afaa-9327437c9776',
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
          uuid: 'eb07db63-b642-40fe-b0b6-f73bb99dba85',
          name: 'uses M3Attribute',
          kind: 'dependency',
          source: '',
          target: 'M3Attribute',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'a6f10fa6-bb94-4cd3-865d-3ee5621400c0',
          name: 'uses M2AbstractAttribute',
          kind: 'dependency',
          source: '',
          target: 'M2AbstractAttribute',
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
