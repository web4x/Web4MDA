import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M2AbstractAttribute` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M2AbstractAttributeDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '58cd958f-9e07-4d7c-bcb3-68b481082db8',
      name: 'M2AbstractAttribute',
      level: 'M2',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M2',
      component: 'com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractAttribute',
      isEntry: true,
      typeArguments: { UcpComponent: ['AttributeModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'f3202775-0ab2-47e1-977a-816040fe2673',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: '02b20297-2ad4-4ba0-99e8-7aec56c2c9a8',
          name: 'AttributeModel',
          declaredBy: 'AttributeModel',
        }),
        new ImportModel().init({
          uuid: '6e1c3656-699a-4d12-84bd-19c4c16cf666',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
        new ImportModel().init({
          uuid: 'ebdeed59-045a-4aa4-a693-19ec709f6562',
          name: 'M3Attribute',
          declaredBy: 'M3Attribute',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'c56eabf1-82a8-4549-9e86-ce4e81197ffb',
          name: 'attribute',
          returnType: 'AttributeModel',
          body: [
            'return this.model instanceof AttributeModel ? this.model : new AttributeModel();',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'a5ee1562-83fe-4cd6-bd2e-2d78db41d25c',
          name: 'toSource',
          returnType: 'string',
          body: [
            'const a = this.attribute;',
            "return `${a.name}${a.type === '' ? '' : `: ${a.type}`}${a.initializer === '' ? '' : ` = ${a.initializer}`}`;",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'c9c65a66-f96a-4ac3-ae37-3b1656896e98',
          name: 'incorporates',
          returnType: 'typeof AttributeModel',
          body: [
            'return AttributeModel; // the ONE authored mark (plan 2026-10-11 ruling 4): a stored AttributeModel unit is typed by THIS component',
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '0eed83f8-57e5-4c02-8fd4-b8740599b8fb',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'da99b138-dd91-4bdd-9a18-425fb89802ef',
          name: 'instanceOf M3Attribute',
          description: 'instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2AbstractAttribute called new M3Attribute()) — spec/mof-self.md rule 2',
          kind: 'instanceOf',
          source: '',
          target: 'M3Attribute',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
