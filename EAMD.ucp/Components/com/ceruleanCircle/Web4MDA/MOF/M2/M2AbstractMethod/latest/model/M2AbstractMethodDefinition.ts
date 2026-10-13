import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M2AbstractMethod` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M2AbstractMethodDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '73d591af-3caa-4f20-afab-c1b14d5e8922',
      name: 'M2AbstractMethod',
      level: 'M2',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M2',
      isEntry: true,
      typeArguments: { UcpComponent: ['MethodModel'] },
      imports: [
        new ImportModel().init({
          uuid: '61020127-ae8b-4f8e-9f90-8a8add912322',
          name: 'MethodModel',
          declaredBy: 'MethodModel',
        }),
        new ImportModel().init({
          uuid: '30218961-78ea-4342-9d58-8761d1329af0',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
        new ImportModel().init({
          uuid: '29528eef-c085-4877-a252-96368c7cf1a7',
          name: 'M3Method',
          declaredBy: 'M3Method',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '514030cc-bf82-40bd-b899-38f74c3c347d',
          name: 'incorporates',
          returnType: 'typeof MethodModel',
          body: [
            'return MethodModel; // the ONE authored mark (plan 2026-10-11 ruling 4, Q1 A): a stored MethodModel unit is typed by THIS component',
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '095307b1-1b77-47d7-9f4c-13506022f6be',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'c973786f-7db5-4d08-afe5-84fa1e47191b',
          name: 'instanceOf M3Method',
          description: "instanceOf: M3Method is the M3 class of methods (M3Method extends M3Element<MethodModel>) — the M2 method concept is its instance, as M2AbstractAttribute is M3Attribute's (spec/mof-self.md rule 2; plan 2026-10-11 Q1 A)",
          kind: 'instanceOf',
          source: '',
          target: 'M3Method',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'bdeccfb9-a497-42a1-82ee-235784b37f76',
          name: 'uses MethodModel',
          kind: 'dependency',
          source: '',
          target: 'MethodModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '412d5d03-ea4a-45ab-a60c-5b1fe9b53e84',
          name: 'uses UcpComponent',
          kind: 'dependency',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '98bff1c8-96f5-43b4-a7f6-87f878d3fdb8',
          name: 'uses M3Method',
          kind: 'dependency',
          source: '',
          target: 'M3Method',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
