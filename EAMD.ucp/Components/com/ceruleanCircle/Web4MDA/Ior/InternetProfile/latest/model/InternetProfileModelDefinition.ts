import { ClassModel } from '../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { RelationshipModel } from '../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `InternetProfileModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class InternetProfileModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '77675c9e-13ae-40dc-804e-9948f8f52bc0',
      name: 'InternetProfileModel',
      description: 'TAG_INTERNET_IOP (tag 0): host, port, the object key. Spec 14 I1.',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.Ior',
      attributes: [
        new AttributeModel().init({
          uuid: '1b2d777b-45ea-45a8-bb3f-2496f92db81e',
          name: 'host',
          type: 'string',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '11b8adf3-ecd4-4992-860f-bfdee43093a2',
          name: 'port',
          type: 'number',
          visibility: 'public',
          initializer: '0',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'f769fb1f-2f03-4f62-b728-fb47e8993e7d',
          name: 'extends TaggedProfileModel',
          kind: 'generalization',
          source: '',
          target: 'TaggedProfileModel',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '894f63de-6292-4bcb-ad60-ee1f306c4b4d',
          name: 'objectKey',
          kind: 'contains',
          source: 'InternetProfileModel',
          target: 'ObjectKey',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'b84a536f-d8ea-4e21-8188-7e4e46275eaf',
          name: 'uses ObjectKey',
          kind: 'dependency',
          source: '',
          target: 'ObjectKey',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '574f07d6-ad39-4cb0-8afb-6e561218d23f',
          name: 'uses TaggedProfileModel',
          kind: 'dependency',
          source: '',
          target: 'TaggedProfileModel',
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
