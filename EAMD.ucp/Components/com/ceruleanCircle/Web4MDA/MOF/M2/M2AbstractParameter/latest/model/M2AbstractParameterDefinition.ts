import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M2AbstractParameter` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M2AbstractParameterDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'c950f1b9-3fde-482b-8311-5fbc7e8ccb31',
      name: 'M2AbstractParameter',
      level: 'M2',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M2',
      isEntry: true,
      typeArguments: { UcpComponent: ['ParameterModel'] },
      methods: [
        new MethodModel().init({
          uuid: 'fc84582d-d511-4560-a361-4bf6831ae33e',
          name: 'incorporates',
          returnType: 'typeof ParameterModel',
          body: [
            'return ParameterModel; // the ONE authored mark (plan 2026-10-11 ruling 4, Q1 A): a stored ParameterModel unit is typed by THIS component',
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'e642bc5d-5e81-4054-95e0-848744554d27',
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
          uuid: 'd5510c0b-f6e3-4ecc-8013-29a9773fbb29',
          name: 'instanceOf M3Parameter',
          description: 'instanceOf: M3Parameter is the M3 class binding ParameterModel (M3Element<ParameterModel>) — rule 2 holds by construction (spec/mof-self.md rule 2; plan 2026-10-11 FORK 1 (a), oopPO)',
          kind: 'instanceOf',
          source: '',
          target: 'M3Parameter',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '4e4b10e5-175b-45dd-b4d1-ffa7bf308d04',
          name: 'uses ParameterModel',
          kind: 'dependency',
          source: '',
          target: 'ParameterModel',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '91d9df66-5465-4c76-a9a5-9f712764e95f',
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
          uuid: 'adc12508-cd38-47ea-8ae4-4a9a4f426153',
          name: 'uses M3Parameter',
          kind: 'dependency',
          source: '',
          target: 'M3Parameter',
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
