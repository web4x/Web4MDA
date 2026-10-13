import { ClassModel } from '../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `SecureTransport` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class SecureTransportDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'b43d3654-8252-4010-827c-d99f15df567e',
      name: 'SecureTransport',
      description: 'TAG_SSL_SEC_TRANS (rule 6, F3): the first concrete TaggedComponent — TLS required, and the TLS port. Serialized in the scenario-unit JSON next to the IOR string, never inside it. Spec 14 I3.',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.Ior',
      isEntry: true,
      typeArguments: { TaggedComponent: ['SecureTransportModel'] },
      imports: [
        new ImportModel().init({
          uuid: '0d15dcf9-011a-426d-88d8-5ab0d1f6c2f6',
          name: 'SecureTransportModel',
          declaredBy: 'SecureTransportModel',
        }),
        new ImportModel().init({
          uuid: '42fd8946-9ff4-4e22-b12f-f7b322371149',
          name: 'TaggedComponent',
          declaredBy: 'TaggedComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'caafc72e-2ac5-4ee9-aec5-2771eef3824a',
          name: 'port',
          returnType: 'number',
          body: [
            'return this.model.port ?? 0;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '58e8de01-9b91-47a7-ad34-bcc6ca1cad87',
          name: 'isTlsRequired',
          returnType: 'boolean',
          body: [
            'return this.model.tlsRequired ?? true;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '0f5976eb-b03d-4f88-a42a-20be780b2a8f',
          name: 'json',
          returnType: 'Record<string, unknown>',
          body: [
            'return { tag: this.tag, port: this.port, tlsRequired: this.isTlsRequired };',
          ],
          visibility: 'public',
          isOverride: true,
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '5de1ed27-c35c-4aad-8600-dc2c09d8789b',
          name: 'extends TaggedComponent',
          kind: 'generalization',
          source: '',
          target: 'TaggedComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '4197a33d-2ca1-4736-bd97-070f10e0cb37',
          name: 'uses SecureTransportModel',
          kind: 'dependency',
          source: '',
          target: 'SecureTransportModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '8e92a3ae-763b-4f0e-a1e6-c0cfaa01b10d',
          name: 'uses TaggedComponent',
          kind: 'dependency',
          source: '',
          target: 'TaggedComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
