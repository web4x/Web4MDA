import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `View` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class ViewDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '1894c3b4-47c4-4642-9a4d-c9803cc90e4d',
      name: 'View',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isAbstract: true,
      isInterface: true,
      imports: [
        new ImportModel().init({
          uuid: 'a7ea963a-b8af-40f5-8c58-7afa6d4c33d1',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '4a0649c2-9d4f-47af-97be-c7cecc0d5a72',
          name: 'extends Interface',
          kind: 'generalization',
          source: '',
          target: 'Interface',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'ddaa422e-95cc-4b99-8926-46262cdec2a4',
          name: 'uses Interface',
          kind: 'dependency',
          source: '',
          target: 'Interface',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
