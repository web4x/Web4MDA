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
      component: 'com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractImport',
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
      ],
    });
  }
}
