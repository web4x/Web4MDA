import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `SpecIterationModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5). Spec 13 S2.
 */
export class SpecIterationModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '9a7247bc-b9b0-425b-b98e-424a03af3356',
      name: 'SpecIterationModel',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: '553cf669-8b49-461c-9cab-42525e88bbe6',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '9b2eeba8-0bcb-46c7-b2c6-9f908209e32c',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
}
