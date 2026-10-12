import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M2AbstractDependency` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M2AbstractDependencyDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '75b4bf5d-5646-4d29-ba13-7baf88926f9a',
      name: 'M2AbstractDependency',
      level: 'M2',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M2',
      component: 'com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractDependency',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: '0faf2853-0499-460c-84d1-a4ff3ae11016',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '11d4d97c-aef7-443a-8ca4-5c4092843d63',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '4eb0d0f1-e724-438c-9de6-7d0d4f12bd12',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
        }),
        new ImportModel().init({
          uuid: '1e7be072-5202-4399-afd4-361054ec8db2',
          name: 'M1Catalog',
          declaredBy: 'M1Catalog',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: 'b42bf39c-1dee-4cd0-8c46-2ddee880972a',
          name: 'M2AbstractCollection',
          declaredBy: 'M2AbstractCollection',
        }),
        new ImportModel().init({
          uuid: '8c7ba96c-f9c9-4c73-b6fd-53efc32f3963',
          name: 'M3Relationship',
          declaredBy: 'M3Relationship',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '7e9af986-2850-468b-8a5c-e39e75974b4d',
          name: 'catalog',
          type: 'M1Catalog | undefined',
          visibility: 'private',
          initializer: 'undefined',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '4fe959f6-af8d-432a-8ef0-a5e5684b6389',
          name: 'over',
          parameters: [
            new ParameterModel().init({
              uuid: 'd236479f-a937-4a91-a746-ef1af04ed3ba',
              name: 'catalog',
              type: 'M1Catalog',
              defaultValue: '',
            }),
          ],
          returnType: 'this',
          body: [
            'this.catalog = catalog;',
            'return this;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'cfdc1b23-a7ae-495c-8e36-fc54feb3cfc8',
          name: 'dependantsName',
          returnType: 'string',
          body: [
            "return 'dependants';",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '5df61837-efeb-4a6f-acf5-2fc3e329292f',
          name: 'dependantsEnd',
          returnType: 'RelationshipModel',
          body: [
            'return new M3Relationship().init(this.relationship).opposite(this.dependantsName);',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '866e949f-d751-494b-b707-8033c6b74365',
          name: 'dependencies',
          parameters: [
            new ParameterModel().init({
              uuid: 'f7a1ea59-49f7-434e-a6b8-afbbc2457499',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'return this.dependenciesIn(this.units(), name);',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'c6e05b58-9f10-462f-b75c-93132e749442',
          name: 'dependants',
          parameters: [
            new ParameterModel().init({
              uuid: 'b8e8a28a-0f01-471c-b82d-4b0b73afd70a',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'const units = this.units();',
            'return units.filter((c) => c.name !== name && this.dependenciesIn(units, c.name).includes(name)).map((c) => c.name);',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '99056666-41bd-43ac-beb6-3a738b482e07',
          name: 'dependantsOfAll',
          returnType: 'Map<string, string[]>',
          body: [
            'const units = this.units();',
            'const index = new Map();',
            'for (const c of units) {',
            '  for (const d of this.dependenciesIn(units, c.name)) {',
            '    const users = index.get(d) ?? [];',
            '    users.push(c.name);',
            '    index.set(d, users);',
            '  }',
            '}',
            'return index;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '227df918-9f81-44d7-a0f8-8ea6bf16f567',
          name: 'defaults',
          returnType: 'Init<RelationshipModel>',
          body: [
            'return {',
            '  ...super.defaults(),',
            "  name: 'dependencies',",
            "  kind: 'dependency',",
            "  multiplicity: '0..n',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'ff5d08c5-a310-403f-a48d-6506b9dc3dfa',
          name: 'dependenciesIn',
          parameters: [
            new ParameterModel().init({
              uuid: 'dea0954c-dfaa-4a3f-b371-45a28cdebb6c',
              name: 'units',
              type: 'ClassModel[]',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '2ac73de1-1ce2-4ac1-8040-f173f8b49caf',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'const declared = units.find((c) => c.name === name)?.imports.map((i) => i.declaredBy).filter((d) => d !== name) ?? [];',
            'return declared.filter((d, k) => declared.indexOf(d) === k);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'fc193d82-bb4a-492b-b84a-e99c74ee168a',
          name: 'units',
          returnType: 'ClassModel[]',
          body: [
            "if (this.catalog === undefined) throw new Error('M2AbstractDependency: over(catalog) first — a relationship navigates a model, never a guess');",
            'return [...this.catalog.classes(), this.catalog.placedModel()];',
          ],
          visibility: 'private',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'a5439319-6db3-4161-90b0-d1c3d91c6ed6',
          name: 'extends M2AbstractCollection',
          kind: 'generalization',
          source: '',
          target: 'M2AbstractCollection',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '3df10f85-6f6f-4850-b88e-01ebc6e564db',
          name: 'instanceOf M3Relationship',
          kind: 'instanceOf',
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
