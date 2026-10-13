import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M3Class` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M3ClassDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'bd610094-dbe2-486d-8682-063df0410e15',
      name: 'M3Class',
      level: 'M3',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M3',
      isEntry: true,
      typeArguments: { M3Element: ['ClassModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'ff0fbb5f-b70f-4d28-8eec-d9bd79d43296',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: '7f1c5a47-52e7-4305-b0bf-84b7075fa364',
          name: 'M3Attribute',
          declaredBy: 'M3Attribute',
        }),
        new ImportModel().init({
          uuid: '16e18f28-90ff-4239-8669-7a33e5e098ad',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '092b4daa-5de4-4d23-ac88-14f268dc9511',
          name: 'M3Element',
          declaredBy: 'M3Element',
        }),
        new ImportModel().init({
          uuid: 'f0498ecd-2b9c-4833-92a7-b7be88a50e07',
          name: 'M3Method',
          declaredBy: 'M3Method',
        }),
        new ImportModel().init({
          uuid: '79bcd346-2fe8-4723-a1d4-a2f8a86a73d2',
          name: 'M3Relationship',
          declaredBy: 'M3Relationship',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '65b19c18-5335-4b2d-a123-cc543773963b',
          name: 'relationships',
          type: 'M3Relationship[]',
          visibility: 'private',
          initializer: '[]',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '6b303151-ff59-462d-b138-9c1540a2f15b',
          name: 'init',
          parameters: [
            new ParameterModel().init({
              uuid: '7485dfe1-511c-4948-b34c-929dae41b72d',
              name: 'json',
              type: 'Init<ClassModel> | ClassModel',
              defaultValue: 'this.defaults()',
            }),
          ],
          returnType: 'this',
          body: [
            'super.init(json);',
            'this.relationships = [this.contains(new M3Attribute().init()), this.contains(new M3Method().init()), this.contains(new M3Relationship().init())];',
            'return this;',
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'b58f9404-55e6-4dc7-939d-c7192b0787d7',
          name: 'contained',
          returnType: 'M3Relationship[]',
          body: [
            'return this.relationships;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '5dfb7d64-9b0b-4459-868a-c1b27740597c',
          name: 'contains',
          parameters: [
            new ParameterModel().init({
              uuid: '45ca1a4d-52f2-4434-8513-83c5a20c038e',
              name: 'target',
              type: 'M3Element',
              defaultValue: '',
            }),
          ],
          returnType: 'M3Relationship',
          body: [
            'return new M3Relationship().init({',
            '  name: `${this.name} contains ${target.name}`,',
            "  kind: 'contains',",
            '  source: this.name,',
            '  target: target.name,',
            "  multiplicity: '0..n',",
            "  redefines: '',",
            "  initializer: '',",
            '});',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'c7df6d3b-1fe5-417f-9f10-6d7803f4d829',
          name: 'defaults',
          returnType: 'Init<ClassModel>',
          body: [
            'return {',
            "  name: 'M3Class',",
            "  level: 'M3',",
            "  language: '',",
            "  namespace: '',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '9828fa9f-efef-47f2-aa1e-4993b3d0466f',
          name: 'extends M3Element',
          kind: 'generalization',
          source: '',
          target: 'M3Element',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '91daf164-56bd-4d24-a351-dd87b4293cef',
          name: 'uses ClassModel',
          kind: 'dependency',
          source: '',
          target: 'ClassModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '126761eb-d79d-435d-afe1-87e67fc2873f',
          name: 'uses M3Attribute',
          kind: 'dependency',
          source: '',
          target: 'M3Attribute',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'e51f8410-3478-4f75-9431-c858492c50df',
          name: 'uses Init',
          kind: 'dependency',
          source: '',
          target: 'Init',
          multiplicity: '1',
          redefines: '',
          initializer: '',
          isTypeOnly: true,
        }),
        new RelationshipModel().init({
          uuid: '88a7d01e-8d17-4585-9aa0-2a7950a4c923',
          name: 'uses M3Element',
          kind: 'dependency',
          source: '',
          target: 'M3Element',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '58f40af5-1880-4097-ac5e-1a222baf1875',
          name: 'uses M3Method',
          kind: 'dependency',
          source: '',
          target: 'M3Method',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'c8bd8889-6ce0-4c1d-952c-d4532009a2c9',
          name: 'uses M3Relationship',
          kind: 'dependency',
          source: '',
          target: 'M3Relationship',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
