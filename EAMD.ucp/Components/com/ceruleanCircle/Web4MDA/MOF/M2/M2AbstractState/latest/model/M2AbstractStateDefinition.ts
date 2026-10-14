import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M2AbstractState` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M2AbstractStateDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'e86a01ec-1f16-4cf7-88db-364372a2c0c6',
      name: 'M2AbstractState',
      level: 'M2',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M2',
      isEntry: true,
      typeArguments: { UcpComponent: ['StateModel'] },
      methods: [
        new MethodModel().init({
          uuid: 'f6db342c-ab7e-4865-a171-836b7a61269e',
          name: 'state',
          returnType: 'StateModel',
          body: [
            'return this.model instanceof StateModel ? this.model : new StateModel();',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '2aba85da-1745-4710-8b13-9e86645a6cde',
          name: 'position',
          returnType: 'number',
          body: [
            'return this.state.position;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'a190ef2e-ae10-43ef-8f07-420794e84fa3',
          name: 'incorporates',
          returnType: 'typeof StateModel',
          body: [
            'return StateModel; // the ONE authored mark (plan 2026-10-11 ruling 4): a stored StateModel unit is typed by THIS component',
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '7c870a28-111e-4d63-b190-e728ade7c8fa',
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
          uuid: 'c2e09d17-c8b1-41df-908b-e4ccd8b9603b',
          name: 'uses StateModel',
          kind: 'dependency',
          source: '',
          target: 'StateModel',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'ce2579a8-7fc6-4f5f-a8b8-81f338c802ce',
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
      ],
    });
  }
}
