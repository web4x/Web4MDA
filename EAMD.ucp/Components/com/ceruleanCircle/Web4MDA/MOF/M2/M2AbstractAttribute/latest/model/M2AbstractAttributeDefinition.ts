import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../../../latest/src/ts/EAM/layer3/ParameterModel.js';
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
      isEntry: true,
      typeArguments: { UcpComponent: ['AttributeModel'] },
      methods: [
        new MethodModel().init({
          uuid: 'c56eabf1-82a8-4549-9e86-ce4e81197ffb',
          name: 'attribute',
          returnType: 'FieldModel',
          body: [
            'return this.model instanceof FieldModel ? this.model : new AttributeModel();',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '55394520-bbf6-46e7-a82e-eb799957d0e7',
          name: 'notationType',
          returnType: 'string',
          body: [
            'const a = this.attribute;',
            "if (a.type !== '') return a.type;",
            'const v = a.initializer.trim();',
            "if (/^(['\"`])[\\s\\S]*\\1$/.test(v)) return 'string';",
            "if (v === 'true' || v === 'false') return 'boolean';",
            "if (/^-?\\d+n$/.test(v)) return 'bigint';",
            "if (/^-?\\d[\\d_]*(?:\\.\\d+)?(?:e[+-]?\\d+)?$/i.test(v)) return 'number';",
            "return '';",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '2e5b9e7d-79b6-4a62-9d03-c2050fd88f08',
          name: 'isPrimitive',
          returnType: 'boolean',
          body: [
            "return this.isPrimitiveWithin([]);",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '61a43949-cafc-43e3-8736-300797e89ca2',
          name: 'isPrimitiveWithin',
          parameters: [
            new ParameterModel().init({
              uuid: '1b34ac9b-a960-4e8d-a4d9-a839fc5808b7',
              name: 'aliases',
              type: 'TypeAliasModel[]',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            "const t = this.attribute.type.trim();",
            "return t !== '' && this.isPrimitiveType(t, aliases, []);",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '5a32fdfe-e638-4aba-97a9-cc6aa1bfd346',
          name: 'isPrimitiveType',
          parameters: [
            new ParameterModel().init({
              uuid: '174a425a-a255-447c-b7fd-5b64027ec3b1',
              name: 'type',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '20363a5d-58f9-439b-a7c4-a79943d98bf8',
              name: 'aliases',
              type: 'TypeAliasModel[]',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '9f444c1f-10e6-4789-adc5-c99a40ddb21f',
              name: 'seen',
              type: 'string[]',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            "const t = type.trim();",
            "const members = this.members(t);",
            "if (members.length > 1) return members.every((x) => this.isPrimitiveType(x, aliases, seen));",
            "const array = /^(?:readonly )?(.+)\\[\\]$/.exec(t);",
            "if (array !== null) return this.isPrimitiveType((array[1] ?? '').replace(/^\\((.*)\\)$/, '$1'), aliases, seen);",
            "const record = /^Record<\\s*string\\s*,\\s*(.+)>$/.exec(t) ?? /^\\{\\s*\\[\\s*\\w+\\s*:\\s*string\\s*\\]\\s*:\\s*(.+?);?\\s*\\}$/.exec(t);",
            "if (record !== null) return this.isPrimitiveType(record[1] ?? '', aliases, seen);",
            "const alias = aliases.find((a) => a.name === t && a.typeParameters.length === 0);",
            "if (alias !== undefined) return seen.includes(t) || this.isPrimitiveType(alias.definition, aliases, [...seen, t]);",
            "return /^(string|number|boolean|bigint|null)$/.test(t) || /^'[^']*'$/.test(t);",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'edff5a7a-16fe-4e69-8549-e435923b4bf4',
          name: 'members',
          parameters: [
            new ParameterModel().init({
              uuid: '4336fd2e-1a3e-43e9-b672-26b44eb9b82c',
              name: 'type',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "const out = [];",
            "let depth = 0;",
            "let quoted = false;",
            "let current = '';",
            "for (const ch of type) {",
            "  if (ch === \"'\") quoted = !quoted;",
            "  if (!quoted && '([{<'.includes(ch)) depth += 1;",
            "  if (!quoted && ')]}>'.includes(ch)) depth -= 1;",
            "  if (!quoted && depth === 0 && ch === '|') {",
            "    out.push(current.trim());",
            "    current = '';",
            "  } else current += ch;",
            "}",
            "out.push(current.trim());",
            "return out;",
          ],
          visibility: 'private',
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
        new RelationshipModel().init({
          uuid: '5e1a5c93-0d91-4183-8d4f-ef4b828e3976',
          name: 'uses Model',
          kind: 'dependency',
          source: '',
          target: 'Model',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'e09f302d-4658-4f22-9ddb-a5af245a6ef1',
          name: 'uses AttributeModel',
          kind: 'dependency',
          source: '',
          target: 'AttributeModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '1e0f2dee-d8dd-429e-b899-2c9f93a1232d',
          name: 'uses FieldModel',
          kind: 'dependency',
          source: '',
          target: 'FieldModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '5a12552b-0138-4260-b93b-77fa06ea277a',
          name: 'uses UcpComponent',
          kind: 'dependency',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'c20df8de-3103-4047-9e66-466d0d7499b4',
          name: 'uses M3Attribute',
          kind: 'dependency',
          source: '',
          target: 'M3Attribute',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '19d204ae-7bca-4070-99d3-6ffd3cac6d9a',
          name: 'uses TypeAliasModel',
          kind: 'dependency',
          source: '',
          target: 'TypeAliasModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
          isTypeOnly: true,
        }),
      ],
    });
  }
}
