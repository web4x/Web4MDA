import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M2PlantUmlAttribute` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M2PlantUmlAttributeDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '8b7dddd2-9774-4dd8-a859-a10450f19229',
      name: 'M2PlantUmlAttribute',
      level: 'M2',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M2',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: '36db94dd-50f7-48ee-be5b-930974d6edde',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: 'eae33276-bc2d-48f4-9616-e6918f9d9215',
          name: 'M3Attribute',
          declaredBy: 'M3Attribute',
        }),
        new ImportModel().init({
          uuid: '2f15f975-c127-4553-bd7f-8df178a1b77c',
          name: 'M2AbstractAttribute',
          declaredBy: 'M2AbstractAttribute',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '70041b39-561e-4cee-aaad-88d5f8b7141a',
          name: 'toSource',
          returnType: 'string',
          body: [
            'const a = this.attribute;',
            "const type = a.type === '' ? '' : `: ${a.type}`;",
            "return `${a.visibility === 'private' ? '-' : a.visibility === 'protected' ? '#' : '+'}${a.isStatic ? '{static} ' : ''}${a.name}${type} = ${a.initializer}`;",
          ],
          visibility: 'public',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '773fc4f6-d3e0-4e6a-8c0c-f8c818bd521c',
          name: 'extends M2AbstractAttribute',
          kind: 'generalization',
          source: '',
          target: 'M2AbstractAttribute',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '628669fe-0093-40f5-965d-bfcdc956e0b1',
          name: 'instanceOf M3Attribute',
          description: 'instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2PlantUmlAttribute called new M3Attribute()) — spec/mof-self.md rule 2',
          kind: 'instanceOf',
          source: '',
          target: 'M3Attribute',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'd1ad4a60-d849-4dde-892b-5137b1b92d5b',
          name: 'uses Model',
          kind: 'dependency',
          source: '',
          target: 'Model',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'b20eabb6-58ca-4d4e-96d3-1bfb0e58cb3c',
          name: 'uses M3Attribute',
          kind: 'dependency',
          source: '',
          target: 'M3Attribute',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'b35ad675-7053-4204-a14e-1ef290cebe54',
          name: 'uses M2AbstractAttribute',
          kind: 'dependency',
          source: '',
          target: 'M2AbstractAttribute',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
