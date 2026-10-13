import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M2ThinglishTypescriptClass` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M2ThinglishTypescriptClassDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '9a81823f-e8bc-42ae-8ae8-02b93ad44948',
      name: 'M2ThinglishTypescriptClass',
      level: 'M2',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M2',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: '1a8078e9-94a9-4aa1-a865-105075cce1af',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: '0eadc6b7-aa4e-4b29-879f-08817f20924d',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: 'e959519f-46d7-4fb0-b2e6-792ee0fa7d08',
          name: 'ImportModel',
          declaredBy: 'ImportModel',
        }),
        new ImportModel().init({
          uuid: '6383fd08-c00f-47ba-91be-3b6a1b5bc1a6',
          name: 'M2ThinglishClass',
          declaredBy: 'M2ThinglishClass',
        }),
        new ImportModel().init({
          uuid: '18f10a4a-e0c8-4499-ba6e-5e276c43c84a',
          name: 'M2TypescriptClass',
          declaredBy: 'M2TypescriptClass',
        }),
        new ImportModel().init({
          uuid: '5e2b184f-ac94-40d0-b26a-d4ad507e6b6c',
          name: 'M3Class',
          declaredBy: 'M3Class',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: 'e0bf4a64-7ac3-4596-b842-78a9bdfe422f',
          name: 'js',
          type: 'M2ThinglishClass',
          visibility: 'private',
          initializer: 'new M2ThinglishClass().init()',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'f7e5f965-13e8-488e-86a8-490c31f1fffd',
          name: 'directory',
          returnType: 'string',
          body: [
            "return 'thinglish.ts';",
          ],
          visibility: 'public',
          isOverride: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '5e09d113-5757-4ed3-b003-94e352b1c4cf',
          name: 'extensionOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'cb2d6a58-5994-4b25-80de-33abffcc6a95',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return this.js.extensionOf(c).replace(/\\.js$/, '.ts');",
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '88cf5e63-922c-46b3-90fc-de3b341ab766',
          name: 'importFileOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'af5af4cc-693d-42db-93c3-b10492211e9d',
              name: 'i',
              type: 'ImportModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'return this.js.importFileOf(i);',
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'a692c82b-630c-4655-9d48-d6e363e9950a',
          name: 'defaults',
          returnType: 'Init<ClassModel>',
          body: [
            'return {',
            '  ...super.defaults(),',
            "  name: 'M2ThinglishTypescriptClass',",
            "  language: 'Thinglish',",
            "  namespace: '',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '6b7aaa81-381c-4936-88d1-4f8ec0ab1e1d',
          name: 'extends M2TypescriptClass',
          kind: 'generalization',
          source: '',
          target: 'M2TypescriptClass',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'fe4e07f7-bedf-4aa8-bdd0-c4be74d0af6a',
          name: 'instanceOf M3Class',
          description: 'instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2ThinglishTypescriptClass called new M3Class()) — spec/mof-self.md rule 2',
          kind: 'instanceOf',
          source: '',
          target: 'M3Class',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '5d70e15a-44cd-42ea-93ba-a5cc8a0bea09',
          name: 'uses ClassModel',
          kind: 'dependency',
          source: '',
          target: 'ClassModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '5ed5176b-c873-437c-b549-811ae85a47b0',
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
          uuid: 'dfcd2b00-3774-4254-9e98-2ba6517334ed',
          name: 'uses ImportModel',
          kind: 'dependency',
          source: '',
          target: 'ImportModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '858ae100-319d-43c1-a118-5aafcb6e89bd',
          name: 'uses M2ThinglishClass',
          kind: 'dependency',
          source: '',
          target: 'M2ThinglishClass',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '5803b70a-8210-4f05-ae7c-5e9e1423fbd3',
          name: 'uses M2TypescriptClass',
          kind: 'dependency',
          source: '',
          target: 'M2TypescriptClass',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '875df899-f181-4278-b057-f29cae7d4e1e',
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
