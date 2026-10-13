import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `RadicalOopGate` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class RadicalOopGateDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '8c23ef7a-99c9-486f-9464-a5a44070abd0',
      name: 'RadicalOopGate',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isEntry: true,
      typeArguments: { UcpComponent: ['RadicalOopGateModel'] },
      imports: [
        new ImportModel().init({
          uuid: '1bd455ab-80bc-41d8-a1ff-01b3ec9df35b',
          name: 'RadicalOopGateModel',
          declaredBy: 'RadicalOopGateModel',
        }),
        new ImportModel().init({
          uuid: 'e01eec03-c86c-45c7-be92-89f2004366af',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'ebb13879-afe3-4ad1-bd6c-48d8da1548b3',
          name: 'check',
          parameters: [
            new ParameterModel().init({
              uuid: '87144af8-be1c-4d33-a774-bdedb0e39319',
              name: 'ctor',
              type: 'new () => { init(): unknown; isInitialized: boolean }',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'const violations = [];',
            'if (ctor.length !== 0) violations.push(`${ctor.name}: constructor takes ${ctor.length} parameter(s), must take 0`);',
            'const instance = new ctor();',
            "const model = Reflect.get(instance, 'model');",
            "if (JSON.stringify(model) !== '{}') violations.push(`${ctor.name}: model before init() is ${JSON.stringify(model)}, must be {}`);",
            'if (instance.isInitialized) violations.push(`${ctor.name}: isInitialized is true before init()`);',
            'if (instance.init() !== instance) violations.push(`${ctor.name}: init() does not return this`);',
            'if (!instance.isInitialized) violations.push(`${ctor.name}: isInitialized is false after init()`);',
            'return violations;',
          ],
          visibility: 'public',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '491ed6df-704c-4309-9a80-719fd27d76e8',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '831a0224-c1a0-4122-af6a-ca4bccc5b84e',
          name: 'uses RadicalOopGateModel',
          kind: 'dependency',
          source: '',
          target: 'RadicalOopGateModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '569e9666-bc22-4b98-9873-5f01aac1ae2f',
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
