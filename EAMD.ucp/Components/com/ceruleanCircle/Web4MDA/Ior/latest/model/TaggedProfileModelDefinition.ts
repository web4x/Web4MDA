import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `TaggedProfileModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class TaggedProfileModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '685a62c4-14ce-49a6-ab0e-fecfdd4ac950',
      name: 'TaggedProfileModel',
      description: 'CORBA TaggedProfile `{tag, data}`: the tag and the tagged components (0..n). Spec 14 I1.',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.Ior',
      attributes: [
        new AttributeModel().init({
          uuid: '65b2714c-720c-4751-99a0-d888cd855e3e',
          name: 'tag',
          type: 'number',
          visibility: 'public',
          initializer: '0',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '7d1e17e1-ec4b-4562-86e8-27592c82cd46',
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
          uuid: 'a0411b95-ca23-4756-8b60-d3800a002ea3',
          name: 'components',
          kind: 'contains',
          source: 'TaggedProfileModel',
          target: 'TaggedComponent',
          multiplicity: '0..n',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '2d198f82-2311-481f-896a-6c9c825c52d7',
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
        new RelationshipModel().init({
          uuid: 'fcc34386-0d31-477d-9127-ba2cfb1ba3c1',
          name: 'uses TaggedComponent',
          kind: 'dependency',
          source: '',
          target: 'TaggedComponent',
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
