import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `TaggedComponentModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class TaggedComponentModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'c10a5a16-e0ea-4f26-a897-adf07f237f37',
      name: 'TaggedComponentModel',
      description: 'CORBA TaggedComponent `{tag, data}`: the extension slot of a profile. Spec 14 I1.',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.Ior',
      imports: [
        new ImportModel().init({
          uuid: '03181c7d-cf7d-4f11-a4f5-a3760071a937',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: 'c773642e-0d1a-4c2a-bf61-c4c1763a7b72',
          name: 'tag',
          type: '',
          visibility: 'public',
          initializer: '0',
        }),
        new AttributeModel().init({
          uuid: '7abef0d2-953b-43d3-873d-f2e1ea8331f0',
          name: 'data',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '9623bd5c-eda5-495c-b6ae-cc33f5d2b43a',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'b82be6b7-fba8-4657-abab-142bc4c2a762',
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
