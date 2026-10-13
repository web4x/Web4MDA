import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M2AbstractTypeAlias` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M2AbstractTypeAliasDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '37a39057-c4b3-4744-a05f-592ab74cea67',
      name: 'M2AbstractTypeAlias',
      level: 'M2',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M2',
      isEntry: true,
      typeArguments: { UcpComponent: ['TypeAliasModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'c103d327-9207-40c0-bb78-b9527d8a1fd9',
          name: 'TypeAliasModel',
          declaredBy: 'TypeAliasModel',
        }),
        new ImportModel().init({
          uuid: '7595951c-9506-47a1-a170-338a17f6ff85',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
        new ImportModel().init({
          uuid: '0f0928f2-2722-4aa3-b26a-34ff75e235ee',
          name: 'M3TypeAlias',
          declaredBy: 'M3TypeAlias',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'cdc21ba5-2397-4044-8697-83f631c23ec4',
          name: 'incorporates',
          returnType: 'typeof TypeAliasModel',
          body: [
            'return TypeAliasModel; // the ONE authored mark (plan 2026-10-11 ruling 4, Q1 A): a stored TypeAliasModel unit is typed by THIS component',
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '0ff71094-0d13-4423-b717-d933d5885ac8',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '6e4c0c07-0be0-4dd5-a06b-f1da1358c536',
          name: 'instanceOf M3TypeAlias',
          description: 'instanceOf: M3TypeAlias is the M3 class binding TypeAliasModel (M3Element<TypeAliasModel>) — rule 2 holds by construction (spec/mof-self.md rule 2; plan 2026-10-11 FORK 1 (a), oopPO)',
          kind: 'instanceOf',
          source: '',
          target: 'M3TypeAlias',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '7273b4e6-1df8-4ac6-9fa1-bff3a15782a1',
          name: 'uses TypeAliasModel',
          kind: 'dependency',
          source: '',
          target: 'TypeAliasModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '2d75d118-84f6-4624-9d1d-3b8401cc935b',
          name: 'uses UcpComponent',
          kind: 'dependency',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '018fa47f-f6f0-4dcf-b4b3-744cda67531e',
          name: 'uses M3TypeAlias',
          kind: 'dependency',
          source: '',
          target: 'M3TypeAlias',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
