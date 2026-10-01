import { AttributeModel } from '../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `ScenarioUnitModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5). Spec 13 S3.
 */
export class ScenarioUnitModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '7606ea0a-5c78-4845-9429-de73e531cd1c',
      name: 'ScenarioUnitModel',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: '356c3825-490a-4e38-9f63-c34b4913d7d5',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: 'b0c99aa2-4966-4e3e-b26d-a754d0c77480',
          name: 'ior',
          type: "",
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: 'd0a6aef3-f889-47a5-bf69-80e38519f7e4',
          name: 'ownerIor',
          type: "",
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '708ccfa8-369f-47fa-8544-839f04415a4d',
          name: 'model',
          type: "{ uuid?: string; name?: string; links: string[]; copies: string[]; [key: string]: unknown }",
          visibility: 'public',
          initializer: "{ links: [], copies: [] }",
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '050154cb-4968-48d0-b9e8-fc6019d2df2c',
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
