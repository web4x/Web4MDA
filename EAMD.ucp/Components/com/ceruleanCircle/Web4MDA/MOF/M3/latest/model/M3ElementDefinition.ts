import { ClassModel } from '../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M3Element` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M3ElementDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '71982e01-9595-4124-bf11-a766f724a71a',
      name: 'M3Element',
      level: 'M3',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M3',
      isAbstract: true,
      isEntry: true,
      typeParameters: ['M extends Model = Model'],
      typeArguments: { UcpComponent: ['M'] },
      imports: [
        new ImportModel().init({
          uuid: 'af8630e7-503e-402b-83fb-53cea8066f2f',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: 'e88f1b64-e997-4be7-8b8e-e7b32ced2665',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '536e6026-09cb-4749-bfde-25941d9cde5d',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '67456e8e-24cc-42c2-bbd5-34afe6259cb8',
          name: 'uses Model',
          kind: 'dependency',
          source: '',
          target: 'Model',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '8940b319-5ac6-4d5e-b7dc-c160d83b4965',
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
