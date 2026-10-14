import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M3TypeAlias` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M3TypeAliasDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '0266a828-adfa-41b5-bcbb-3b1d8d542090',
      name: 'M3TypeAlias',
      level: 'M3',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M3',
      isEntry: true,
      typeArguments: { M3Element: ['TypeAliasModel'] },
      methods: [
        new MethodModel().init({
          uuid: 'c219d8b9-286b-449a-8629-bc89c66a4b57',
          name: 'defaults',
          returnType: 'Init<TypeAliasModel>',
          body: [
            'return {',
            "  name: 'M3TypeAlias',",
            "  definition: '',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '1a7bfbb4-217e-484a-aae9-5722ed5fa1e4',
          name: 'extends M3Element',
          kind: 'generalization',
          source: '',
          target: 'M3Element',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '2e813f33-4394-4b17-b3bd-33f6c2c192f6',
          name: 'uses TypeAliasModel',
          kind: 'dependency',
          source: '',
          target: 'TypeAliasModel',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '93c39355-6d95-4ead-9338-951489fd9c08',
          name: 'uses Init',
          kind: 'dependency',
          source: '',
          target: 'Init',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
          isTypeOnly: true,
        }),
        new RelationshipModel().init({
          uuid: 'ec1dfb75-56db-4951-a41b-6ac3a973abe0',
          name: 'uses M3Element',
          kind: 'dependency',
          source: '',
          target: 'M3Element',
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
