import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `Ior` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5). Spec 13 S3.
 */
export class IorDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'e16c2ca7-5be0-48f3-b72c-a9b2d5507db6',
      name: 'Ior',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { UcpComponent: ['IorModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'e2f3efed-0825-4933-8ad4-e30c0f09935b',
          name: 'IorModel',
          declaredBy: 'IorModel',
        }),
        new ImportModel().init({
          uuid: '8ee751fe-a95b-49de-b24b-031ef103b17c',
          name: 'SpecIteration',
          declaredBy: 'SpecIteration',
        }),
        new ImportModel().init({
          uuid: 'dc247e29-9237-4e3a-968d-77eb6b6d0325',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '8d03a841-dd6c-486d-9e0f-1d378f7d9e52',
          name: 'toString',
          parameters: [
          ],
          returnType: "string",
          body: [
            "const m = this.model;",
            "if (m.scheme === 'instance') return `ior:instance://${m.host ?? ''}:${m.port ?? 0}/${m.uuid ?? ''}`;",
            "return `ior:component://${m.host ?? ''}:${m.port ?? 0}/${[m.namespace ?? '', m.name ?? '', m.version ?? ''].filter((part) => part !== '').join('.')}`;",
          ],
          isOverride: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '0c3bf17e-73c7-4956-8b91-e971e15797f0',
          name: 'parse',
          parameters: [
            new ParameterModel().init({
              uuid: '31e7a8b8-4249-4997-afc6-f31b5090a6e9',
              name: 'text',
              type: "string",
              defaultValue: "",
            }),
          ],
          returnType: "Ior",
          body: [
            "// implemented in the following spec iteration (spec/scenario.md)",
            "return new SpecIteration().init().fail('Ior.parse');",
          ],
          isStatic: true,
          visibility: 'public',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '943ddb35-ad28-4b6d-9fe4-eb29902195bc',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
}
