import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `TaggedProfile` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class TaggedProfileDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'c9aa01da-cd09-4e5c-855b-f996caa3f361',
      name: 'TaggedProfile',
      description: 'Abstract CORBA TaggedProfile: one way to reach the object; concrete profiles bind their own model. Spec 14 I1.',
      level: 'M1',
      language: '',
      namespace: '',
      isAbstract: true,
      typeParameters: ['M extends TaggedProfileModel = TaggedProfileModel'],
      typeArguments: { UcpComponent: ['M'] },
      imports: [
        new ImportModel().init({
          uuid: '1416a375-6a23-48ad-a0ee-128024ea8ebc',
          name: 'TaggedComponent',
          declaredBy: 'TaggedComponent',
        }),
        new ImportModel().init({
          uuid: '4f9ea01c-ef3f-42e4-ac6a-809c9026f493',
          name: 'TaggedProfileModel',
          declaredBy: 'TaggedProfileModel',
        }),
        new ImportModel().init({
          uuid: 'd156b08b-f15d-4ac3-96ed-153b0fe1bf04',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '0b3d1cea-8e9c-451c-abd5-1477f144a13b',
          name: 'tag',
          returnType: 'number',
          body: [
            'return this.model.tag ?? 0;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'e327a989-c476-4120-9278-365dfed4123d',
          name: 'components',
          returnType: 'TaggedComponent[]',
          body: [
            'return this.model.components ?? [];',
          ],
          visibility: 'public',
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '41044b45-0dea-4aa0-a530-5e8a806e175b',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: 'b96a2991-dc18-464a-9b54-df3c1684b740',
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
