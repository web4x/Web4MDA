import { ClassModel } from '../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { RelationshipModel } from '../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `SecureTransportModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class SecureTransportModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '058923ff-2e28-4ec7-a143-1e26b838cd43',
      name: 'SecureTransportModel',
      description: 'TAG_SSL_SEC_TRANS (tag 20): TLS required, and the TLS port. Spec 14 I3.',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.Ior',
      attributes: [
        new AttributeModel().init({
          uuid: '8140e1b6-1881-4842-97fd-88721dbfc08d',
          name: 'tag',
          type: 'number',
          visibility: 'public',
          initializer: '20',
          isOverride: true,
        }),
        new AttributeModel().init({
          uuid: 'd1de2d56-ebdd-4c8f-a2b1-ae09acfe3090',
          name: 'port',
          type: 'number',
          visibility: 'public',
          initializer: '0',
        }),
        new AttributeModel().init({
          uuid: '0d9cc926-e9c1-4dff-8af2-7cf40c1d20ad',
          name: 'tlsRequired',
          type: 'boolean',
          visibility: 'public',
          initializer: 'true',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '339f4856-a768-4c60-ab0d-966b5028f82d',
          name: 'extends TaggedComponentModel',
          kind: 'generalization',
          source: '',
          target: 'TaggedComponentModel',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '2295d85f-7a93-41a0-abe5-be581f173eb8',
          name: 'uses TaggedComponentModel',
          kind: 'dependency',
          source: '',
          target: 'TaggedComponentModel',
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
