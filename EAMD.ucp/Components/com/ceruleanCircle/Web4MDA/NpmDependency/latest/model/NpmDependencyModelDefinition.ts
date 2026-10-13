import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `NpmDependencyModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class NpmDependencyModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'd2385ed5-366f-4b49-aa82-2d2f898207db',
      name: 'NpmDependencyModel',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      imports: [
        new ImportModel().init({
          uuid: 'b60c9d36-23d7-4b09-a4bd-76411233f78b',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: 'aa3ac754-04b2-4663-84d7-ec227858f8c3',
          name: 'range',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: 'd864336e-de07-452e-8548-879d85256857',
          name: 'isDev',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '6e9896f0-6c53-43de-97af-74275b8ae6f3',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '744d96b7-b184-4f5e-91b1-a3ad08b5227d',
          name: 'uses ItemModel',
          kind: 'dependency',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
