import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M2AbstractClass` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M2AbstractClassDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '464ba3b0-bb38-4966-baba-f6d15fde48d2',
      name: 'M2AbstractClass',
      level: 'M2',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M2',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: '783e88ce-21a8-4e3c-a970-abfb857c9389',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: '3c4567cd-9d0b-43d0-be9a-3b1a6f097ec6',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '0edc798d-1248-44f2-bc6d-5cce20444acc',
          name: 'M1Catalog',
          declaredBy: 'M1Catalog',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '186c98e3-dda4-4477-a77c-13cd42381019',
          name: 'M1Class',
          declaredBy: 'M1Class',
        }),
        new ImportModel().init({
          uuid: '212aab8f-70e6-467e-8840-0f4481683d2f',
          name: 'M2TypescriptClass',
          declaredBy: 'M2TypescriptClass',
        }),
        new ImportModel().init({
          uuid: '184199b3-3ce3-4aad-b054-a9b7f5892e21',
          name: 'M3Class',
          declaredBy: 'M3Class',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '5a581d3d-e8ae-4ee2-9ed3-b3ed2d2f5c22',
          name: 'create',
          parameters: [
            new ParameterModel().init({
              uuid: 'fa70f8a1-5df3-49b4-9762-b5d54bf6d5a6',
              name: 'classModel',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'M1Class',
          body: [
            'const m1 = new ClassModel().init({',
            '  ...classModel.toJSON(),',
            '  isAbstract: true,',
            '});',
            'return super.create(m1);',
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '19a9e4b4-4c28-4940-b863-0d7245f2712e',
          name: 'createExisting',
          parameters: [
            new ParameterModel().init({
              uuid: 'f52a5c2a-aa57-4d5e-9168-e1ef7378a58f',
              name: 'catalog',
              type: 'M1Catalog',
              defaultValue: '',
            }),
          ],
          returnType: 'M1Class[]',
          body: [
            'this.resolving(catalog);',
            'return catalog.abstractClasses().map((c) => this.create(c));',
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '50165e96-321e-40f5-a09a-aa1ea41035db',
          name: 'defaults',
          returnType: 'Init<ClassModel>',
          body: [
            'return {',
            '  ...super.defaults(),',
            "  name: 'M2AbstractClass',",
            '  isAbstract: true,',
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '4c8fcdda-1d51-49d6-933b-bdc9c8ebbc8a',
          name: 'incorporates',
          returnType: 'typeof ClassModel',
          body: [
            'return ClassModel; // the ONE authored mark (plan 2026-10-11 ruling 4, Tron Q2 A): a stored ClassModel unit is typed by THIS component',
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'b98eaba7-5f7d-400e-8c82-0d5d17790130',
          name: 'extends M2TypescriptClass',
          kind: 'generalization',
          source: '',
          target: 'M2TypescriptClass',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '4bfbfec2-dd22-4bfd-a67e-22ebbd9fddc6',
          name: 'instanceOf M3Class',
          description: 'instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2AbstractClass called new M3Class()) — spec/mof-self.md rule 2',
          kind: 'instanceOf',
          source: '',
          target: 'M3Class',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'deb59683-f6ab-4b5a-a7bd-3b183e73e7b0',
          name: 'uses ClassModel',
          kind: 'dependency',
          source: '',
          target: 'ClassModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '2374adff-2b16-4b05-bc3c-d5ff2da5557f',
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
          uuid: 'ea3389f5-88a6-4c00-b186-8a949ea138c2',
          name: 'uses M1Catalog',
          kind: 'dependency',
          source: '',
          target: 'M1Catalog',
          multiplicity: '1',
          redefines: '',
          initializer: '',
          isTypeOnly: true,
        }),
        new RelationshipModel().init({
          uuid: 'ba461c4a-6955-47f0-a902-2ba9060f858b',
          name: 'uses M1Class',
          kind: 'dependency',
          source: '',
          target: 'M1Class',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'a96f9b7a-8cea-440e-91cb-201f80b51283',
          name: 'uses M2TypescriptClass',
          kind: 'dependency',
          source: '',
          target: 'M2TypescriptClass',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'e5559713-73ef-412c-a4ff-9e1099f5a560',
          name: 'uses M3Class',
          kind: 'dependency',
          source: '',
          target: 'M3Class',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
