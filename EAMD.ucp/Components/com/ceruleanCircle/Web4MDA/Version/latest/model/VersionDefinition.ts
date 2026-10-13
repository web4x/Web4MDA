import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `Version` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class VersionDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '80bf6119-f313-413c-af01-aeab48cb7767',
      name: 'Version',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: '1541c8db-9822-46fd-a0fe-921522fa6287',
          name: 'Namespace',
          declaredBy: 'Namespace',
        }),
        new ImportModel().init({
          uuid: '7d7cb5f5-0f8f-455a-b515-916763ebd334',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '8fa89cde-3cd1-47c8-969d-5332a0a51e79',
          name: 'latest',
          parameters: [
            new ParameterModel().init({
              uuid: '18e1c635-e11e-4792-886d-a514b5bc9abe',
              name: 'component',
              type: 'UcpComponent',
              defaultValue: '',
            }),
          ],
          returnType: 'Version',
          body: [
            "return Version.named('latest', component);",
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '54b2bd8c-a359-41c3-a21d-1af7aded2e34',
          name: 'named',
          parameters: [
            new ParameterModel().init({
              uuid: 'd063bfc6-ac40-4199-812e-832376daa30b',
              name: 'tag',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '2e6e3f5b-a624-4cbb-aab6-5b6543b94923',
              name: 'component',
              type: 'UcpComponent',
              defaultValue: '',
            }),
          ],
          returnType: 'Version',
          body: [
            'return Version.child(component, tag, Version) as Version;',
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '4677ba36-3052-4424-8c4e-0a1dc08a5475',
          name: 'start',
          parameters: [
            new ParameterModel().init({
              uuid: 'f5313deb-f442-47cb-a475-69740bcb71cb',
              name: 'argv',
              type: 'readonly string[]',
              defaultValue: 'globalThis.process?.argv ?? []',
            }),
            new ParameterModel().init({
              uuid: 'c365a04c-bf75-4c15-967a-8548430e7c53',
              name: 'entry',
              type: 'string',
              defaultValue: 'import.meta.url',
            }),
          ],
          returnType: 'boolean',
          body: [
            'return super.start(argv, entry);',
          ],
          visibility: 'public',
          isStatic: true,
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'e12937d5-dfc9-4d44-88d5-fa830fc2e750',
          name: 'extends Namespace',
          kind: 'generalization',
          source: '',
          target: 'Namespace',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '5be6a3ea-8c2c-4cc7-b62d-f6a424855753',
          name: 'uses Namespace',
          kind: 'dependency',
          source: '',
          target: 'Namespace',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '27a60657-2ad9-4c4e-b6d3-1b83b246b9c1',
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
