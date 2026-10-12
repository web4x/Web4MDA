import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M3Attribute` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M3AttributeDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '11ae0e62-285f-4228-916e-eba4921eebbc',
      name: 'M3Attribute',
      level: 'M3',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M3',
      component: 'com.ceruleanCircle.Web4MDA.MOF.M3.M3Attribute',
      isEntry: true,
      typeArguments: { M3Element: ['AttributeModel'] },
      imports: [
        new ImportModel().init({
          uuid: '4fd31586-f250-4766-b58e-ee2ee8f06ab5',
          name: 'AttributeModel',
          declaredBy: 'AttributeModel',
        }),
        new ImportModel().init({
          uuid: '8b37d49b-ba28-4be1-b321-e0b06feb802e',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '1a9b3264-0f70-46be-943d-940fc53b918b',
          name: 'M3Element',
          declaredBy: 'M3Element',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '4ecbfcbd-9113-4a80-9835-5f4c0651dd90',
          name: 'defaults',
          returnType: 'Init<AttributeModel>',
          body: [
            'return {',
            "  name: 'M3Attribute',",
            "  type: '',",
            "  visibility: 'public',",
            "  initializer: '',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'f9efd9a5-74ea-44a9-803f-f8d6d35a0407',
          name: 'extends M3Element',
          kind: 'generalization',
          source: '',
          target: 'M3Element',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
