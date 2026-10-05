import { ClassModel } from '../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `InternetProfile` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class InternetProfileDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '8dcd8388-4ab4-41da-8c9f-2cc472e81cdb',
      name: 'InternetProfile',
      description: 'TAG_INTERNET_IOP: the IIOP profile — `<host>:<port>` and the object key. Spec 14 I1.',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { TaggedProfile: ['InternetProfileModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'b052d43c-18b2-4748-bf30-6d1b9d4a2dca',
          name: 'InternetProfileModel',
          declaredBy: 'InternetProfileModel',
        }),
        new ImportModel().init({
          uuid: '10736d27-667b-4563-9c44-e88b0c72e8a9',
          name: 'ObjectKey',
          declaredBy: 'ObjectKey',
        }),
        new ImportModel().init({
          uuid: '6350d634-657e-4fa7-98c3-f417ba6c2be3',
          name: 'TaggedProfile',
          declaredBy: 'TaggedProfile',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'e47b2992-abaa-4601-99dd-677fe1eeb5e8',
          name: 'address',
          returnType: 'string',
          body: [
            "return `${this.model.host ?? ''}:${this.model.port ?? 0}`;",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '05495b31-c15c-4124-a6bf-8b0a6308464b',
          name: 'objectKey',
          returnType: 'ObjectKey | undefined',
          body: [
            'return this.model.objectKey;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '701679c6-b350-4811-82ac-112c6350bf9f',
          name: 'extends TaggedProfile',
          kind: 'generalization',
          source: '',
          target: 'TaggedProfile',
          multiplicity: '1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: '7fe8d120-52c2-4eb6-bf05-c355ac74f3e2',
          name: '',
          kind: 'packagedIn',
          source: '',
          target: 'Ior',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
}
