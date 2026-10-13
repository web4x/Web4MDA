import { ClassModel } from '../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `UnknownTaggedComponent` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class UnknownTaggedComponentDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '90518c84-d154-455e-9e9a-6f825dabe0f5',
      name: 'UnknownTaggedComponent',
      description: 'A TaggedComponent whose tag no class knows (rule 6, CORBA): PRESERVED, never dropped — its raw JSON is kept in `data` and re-emitted unchanged. Spec 14 I3.',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.Ior',
      isEntry: true,
      typeArguments: { TaggedComponent: ['TaggedComponentModel'] },
      imports: [
        new ImportModel().init({
          uuid: '74587a9a-9c7e-4db9-9ade-d84c8d2fca6f',
          name: 'TaggedComponent',
          declaredBy: 'TaggedComponent',
        }),
        new ImportModel().init({
          uuid: '60b5145c-2281-4727-b80f-5feaeac16f96',
          name: 'TaggedComponentModel',
          declaredBy: 'TaggedComponentModel',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '41f31cdf-a392-4322-8ae2-db26ac33c0cc',
          name: 'extends TaggedComponent',
          kind: 'generalization',
          source: '',
          target: 'TaggedComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '0d61bf76-ae26-473a-8715-8010ed750ec1',
          name: 'uses TaggedComponent',
          kind: 'dependency',
          source: '',
          target: 'TaggedComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '3387a968-488a-4f15-947a-85b3b90f1f65',
          name: 'uses TaggedComponentModel',
          kind: 'dependency',
          source: '',
          target: 'TaggedComponentModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
