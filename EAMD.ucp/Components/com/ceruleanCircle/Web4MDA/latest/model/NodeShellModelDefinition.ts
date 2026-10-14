import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `NodeShellModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class NodeShellModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'ff707994-9d1f-491e-ac02-5b8e062f9927',
      name: 'NodeShellModel',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      relationships: [
        new RelationshipModel().init({
          uuid: 'a0feb034-dbf9-4bcf-9922-cb0c8846f383',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '12cc2a89-07c8-4cf1-b4a2-8a48c4a6be61',
          name: 'uses ItemModel',
          kind: 'dependency',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
      ],
    });
  }
}
