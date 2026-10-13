import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `ThinglishParserModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class ThinglishParserModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '19851cd0-f798-40dc-a279-d6b07f791920',
      name: 'ThinglishParserModel',
      description: 'The model generates the `ThinglishParserModel` class; `M1Catalog.load()` collects it (rule 5). Spec 13 S2.',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      imports: [
        new ImportModel().init({
          uuid: 'd96c32fd-fc5c-4446-882e-d42a7cb5781b',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '1d018507-7604-40c7-ad3a-ab6f03a07b60',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'b21d4ad0-2235-4731-be19-761369d900be',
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
