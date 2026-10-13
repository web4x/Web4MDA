import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M2TypescriptAttribute` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M2TypescriptAttributeDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'af39d0bc-832a-4b4d-b744-94a7015ae53e',
      name: 'M2TypescriptAttribute',
      level: 'M2',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M2',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: '1d535b7a-f144-48d1-aa8b-d25d80cc5b99',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: '415fed80-d292-474f-8f56-bc249c350588',
          name: 'M3Attribute',
          declaredBy: 'M3Attribute',
        }),
        new ImportModel().init({
          uuid: 'c983510f-6f71-4422-85c3-98836630519c',
          name: 'M2AbstractAttribute',
          declaredBy: 'M2AbstractAttribute',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '93f13b93-b1e1-4104-ad4b-f0e26ca6a230',
          name: 'toSource',
          returnType: 'string',
          body: [
            'const a = this.attribute;',
            "const visibility = a.visibility === 'public' ? '' : `${a.visibility} `;",
            "const modifiers = `${a.isStatic ? 'static ' : ''}${a.isReadonly ? 'readonly ' : ''}${a.isOverride ? 'override ' : ''}`;",
            "const type = a.type === '' ? '' : `: ${a.type}`;",
            'return `${visibility}${modifiers}${a.name}${type} = ${a.initializer};`;',
          ],
          visibility: 'public',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'f9b694cd-7f3a-46d4-85d8-4c3c6806b173',
          name: 'extends M2AbstractAttribute',
          kind: 'generalization',
          source: '',
          target: 'M2AbstractAttribute',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'e7dc64b5-c52f-4201-bf34-65ca86395cd6',
          name: 'instanceOf M3Attribute',
          description: 'instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2TypescriptAttribute called new M3Attribute()) — spec/mof-self.md rule 2',
          kind: 'instanceOf',
          source: '',
          target: 'M3Attribute',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '5d85915e-b5d7-4a1b-acc7-8ea4f6df26b6',
          name: 'uses Model',
          kind: 'dependency',
          source: '',
          target: 'Model',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '05a83e1c-a8aa-4509-ae80-206cb3170d0d',
          name: 'uses M3Attribute',
          kind: 'dependency',
          source: '',
          target: 'M3Attribute',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'f0c310a5-fae8-4803-8c18-f21ecd750def',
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
