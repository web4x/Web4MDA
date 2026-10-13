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
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: '397fa132-fd57-44f8-a091-d5fe764d91e3',
          name: 'ImportModel',
          declaredBy: 'ImportModel',
        }),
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
            'const units = this.units();',
            'return this.dependenciesIn(units, name, this.declarersOf(units));',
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
            'const declarers = this.declarersOf(units);',
            'return units.filter((c) => c.name !== name && this.dependenciesIn(units, c.name, declarers).includes(name)).map((c) => c.name);',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '99056666-41bd-43ac-beb6-3a738b482e07',
          name: 'dependantsOfAll',
          returnType: 'Map<string, string[]>',
          body: [
            'const units = this.units();',
            'const declarers = this.declarersOf(units);',
            'const index = new Map();',
            'for (const c of units) {',
            '  for (const d of this.dependenciesIn(units, c.name, declarers)) {',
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
          uuid: 'b35e2400-9961-4434-9160-989cd9c80950',
          name: 'derivedImports',
          parameters: [
            new ParameterModel().init({
              uuid: '50f25756-c839-4da3-9cb8-74031be72614',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'ImportModel[]',
          body: [
            'const units = this.units();',
            'const c = units.find((u) => u.name === name);',
            "if (c === undefined) throw new Error(`M2AbstractDependency: '${name}' is not a unit of the model`);",
            "return c.relationships.filter((r) => r.kind === 'dependency').map((r) => this.importOf(units, r));",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '6fb81f02-e0df-419d-aad0-b1b9ea0a99bc',
          name: 'derivedImportsOfAll',
          returnType: 'Map<string, ImportModel[]>',
          body: [
            'const units = this.units();',
            'const index = new Map();',
            "for (const c of units) index.set(c.name, c.relationships.filter((r) => r.kind === 'dependency').map((r) => this.importOf(units, r)));",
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
            new ParameterModel().init({
              uuid: '583e5d18-7b22-41e4-ae39-caa2a6e6600f',
              name: 'declarers',
              type: 'Map<string, string>',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'const c = units.find((u) => u.name === name);',
            "const declared = c === undefined ? [] : c.relationships.filter((r) => r.kind === 'dependency').map((r) => declarers.get(r.target) ?? r.target).filter((d) => d !== name);",
            'return declared.filter((d, k) => declared.indexOf(d) === k);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'fb1ba081-de47-4c34-807b-d0856e012ebd',
          name: 'declarersOf',
          parameters: [
            new ParameterModel().init({
              uuid: '9bade62f-dfb5-421b-ba16-c4fee6c4764b',
              name: 'units',
              type: 'ClassModel[]',
              defaultValue: '',
            }),
          ],
          returnType: 'Map<string, string>',
          body: [
            'const declarers = new Map();',
            'for (const u of units) for (const t of u.typeAliases) declarers.set(t.name, u.name);',
            'for (const u of units) declarers.set(u.name, u.name); // a unit name wins over an alias of the same name, as importOf finds it first',
            'return declarers;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '7e5437bd-c19a-4de4-81e6-e07bda7e8ca4',
          name: 'importOf',
          parameters: [
            new ParameterModel().init({
              uuid: '4461ab74-f6d7-4387-b577-7bd741b0cc16',
              name: 'units',
              type: 'ClassModel[]',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'e560db3a-d1ad-4679-9a2c-ce24689c7398',
              name: 'r',
              type: 'RelationshipModel',
              defaultValue: '',
            }),
          ],
          returnType: 'ImportModel',
          body: [
            'const declarer = units.find((u) => u.name === r.target) ?? units.find((u) => u.typeAliases.some((t) => t.name === r.target));',
            "if (declarer === undefined) throw new Error(`M2AbstractDependency: dependency target '${r.target}' is neither a unit nor a type alias declared by one`);",
            'return new ImportModel().init({',
            '  uuid: r.uuid,',
            '  name: r.target,',
            '  declaredBy: declarer.name,',
            '  isInterface: declarer.isInterface,',
            '  isTypeOnly: r.isTypeOnly,',
            '});',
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
        new RelationshipModel().init({
          uuid: '5023da1a-4763-4e19-be66-b3e94137e9a0',
          name: 'uses ImportModel',
          kind: 'dependency',
          source: '',
          target: 'ImportModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '5e308133-5f52-4cb7-900a-cce5c0a77194',
          name: 'uses ClassModel',
          kind: 'dependency',
          source: '',
          target: 'ClassModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
          isTypeOnly: true,
        }),
        new RelationshipModel().init({
          uuid: 'd9689693-f912-471c-be54-838575128b1b',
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
          uuid: '985b1a55-92d6-4612-847e-fe9e493f8874',
          name: 'uses RelationshipModel',
          kind: 'dependency',
          source: '',
          target: 'RelationshipModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '5e471030-8590-4db8-ae2f-5871caf3e411',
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
          uuid: 'af22eabf-55d4-4d62-a58c-35811df70546',
          name: 'uses M2AbstractCollection',
          kind: 'dependency',
          source: '',
          target: 'M2AbstractCollection',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'c65c38bf-f50f-4e67-85ac-e508a073106c',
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
