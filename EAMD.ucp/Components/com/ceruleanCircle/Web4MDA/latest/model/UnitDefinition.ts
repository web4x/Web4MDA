import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `Unit` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class UnitDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'ba6a5ee2-f99c-4079-a41c-d32b13b0577b',
      name: 'Unit',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isAbstract: true,
      isInterface: true,
      imports: [
        new ImportModel().init({
          uuid: '441a4943-964c-43d7-8ace-d710b051a5c6',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
        new ImportModel().init({
          uuid: '72b725ba-6db9-4b5d-861f-3a50de72fcd4',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
          isTypeOnly: true,
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '2243342b-29f8-495f-a550-627c0d1941a9',
          name: 'uuid',
          returnType: 'string',
          visibility: 'public',
          isAbstract: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '765575ee-c2a5-4cba-ad34-f1fb7b669ae9',
          name: 'references',
          returnType: 'readonly Readonly<RelationshipModel>[]',
          visibility: 'public',
          isAbstract: true,
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '5a9c6382-5019-42ce-9d6c-2cbd82fa213e',
          name: 'extends Interface',
          kind: 'generalization',
          source: '',
          target: 'Interface',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '3ffdef05-ee44-401c-96fe-f229ed291914',
          name: 'uses Interface',
          kind: 'dependency',
          source: '',
          target: 'Interface',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '043c6c1e-e0c9-4eeb-b42f-198bb5afd31c',
          name: 'uses RelationshipModel',
          kind: 'dependency',
          source: '',
          target: 'RelationshipModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
          isTypeOnly: true,
        }),
      ],
    });
  }
}
