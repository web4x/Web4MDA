import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M2AbstractImport` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M2AbstractImportDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'a21a4478-9e9f-4a6e-9926-57d327ac5ab3',
      name: 'M2AbstractImport',
      level: 'M2',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M2',
      isEntry: true,
      typeArguments: { UcpComponent: ['ImportModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'ccc5a016-7c61-46c1-a2fb-cdb89f639a67',
          name: 'ImportModel',
          declaredBy: 'ImportModel',
        }),
        new ImportModel().init({
          uuid: '19fa045a-ac1c-4bd1-870d-b64e72afcf97',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
        new ImportModel().init({
          uuid: '25d5b670-4fa6-4deb-b269-902b8219542d',
          name: 'M3Import',
          declaredBy: 'M3Import',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'bfb243b2-e559-44e4-9d1e-f48735ac6095',
          name: 'incorporates',
          returnType: 'typeof ImportModel',
          body: [
            'return ImportModel; // the ONE authored mark (plan 2026-10-11 ruling 4, Q1 A): a stored ImportModel unit is typed by THIS component',
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'e38ac13a-540f-4a88-b2e9-ec3aec340dad',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'ca853394-d511-489e-89b2-572744de9c2e',
          name: 'instanceOf M3Import',
          description: 'instanceOf: M3Import is the M3 class binding ImportModel (M3Element<ImportModel>) — rule 2 holds by construction (spec/mof-self.md rule 2; plan 2026-10-11 FORK 1 (a), oopPO)',
          kind: 'instanceOf',
          source: '',
          target: 'M3Import',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '16b715d9-4b65-4734-a6e1-4cb6539fa436',
          name: 'uses ImportModel',
          kind: 'dependency',
          source: '',
          target: 'ImportModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '9559c042-00ca-480e-ae64-b4b6b136f5e0',
          name: 'uses UcpComponent',
          kind: 'dependency',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '6e1b87c8-434b-4c7a-91f2-99325fbd0aa5',
          name: 'uses M3Import',
          kind: 'dependency',
          source: '',
          target: 'M3Import',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
