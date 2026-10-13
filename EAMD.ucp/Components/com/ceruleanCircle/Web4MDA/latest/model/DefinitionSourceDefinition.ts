import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `DefinitionSource` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class DefinitionSourceDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '6d5f0808-6758-443b-8a82-c4909c6c561e',
      name: 'DefinitionSource',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      imports: [
        new ImportModel().init({
          uuid: '8fb61eaa-18a6-4da7-855d-9b6ed5a56416',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '1b9d95d9-e938-4300-92ef-01e7d0ab8b70',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
        new ImportModel().init({
          uuid: '78024146-5e37-491a-984c-fede1780937b',
          name: 'Defaults',
          declaredBy: 'Defaults',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'cd7f229f-0bf4-4e9d-8e60-9733f71cf333',
          name: 'definition',
          parameters: [
            new ParameterModel().init({
              uuid: '2fcf99b6-3026-46e3-ba76-cbe711c6d1fe',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '172300f3-7ecb-46a0-b31a-66cf7df7fa34',
              name: 'prefix',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "const types = this.modelTypes(c).filter((t) => t !== 'ClassModel').sort();",
            'return [',
            "  ...['ClassModel', ...types].map((t) => `import { ${t} } from '${prefix}${t}.js';`),",
            "  '',",
            "  '/**',",
            "  ` * The model source of \\`${c.name}\\` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's \\`model/\\`.`,",
            "  \" * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).\",",
            "  ' */',",
            '  `export class ${c.name}Definition {`,',
            "  '  constructor() {}',",
            "  '',",
            "  '  get model(): ClassModel {',",
            "  `    return ${this.literal(c, '    ')};`,",
            "  '  }',",
            "  '}',",
            "  '',",
            "].join('\\n');",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'bc0f829b-92d0-4dec-8e38-71a3233df754',
          name: 'literal',
          parameters: [
            new ParameterModel().init({
              uuid: '09ea1144-1648-4fce-ad30-b13b4935e37f',
              name: 'm',
              type: 'ItemModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'ea5c98b0-04bc-4a2b-8f2c-3f51703467c1',
              name: 'indent',
              type: 'string',
              defaultValue: "''",
            }),
          ],
          returnType: 'string',
          body: [
            'const lines = [];',
            'for (const [key, value] of Object.entries(m)) if (this.isShown(m, key, value)) lines.push(`${indent}  ${key}: ${this.literalOf(key, value, `${indent}  `)},`);',
            "return [`new ${m.constructor.name}().init({`, ...lines, `${indent}})`].join('\\n');",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'b46df609-02cf-4e0f-bb5d-adeccbfb09f2',
          name: 'modelTypes',
          parameters: [
            new ParameterModel().init({
              uuid: '35b5d7f0-4248-4cd4-ac24-c49a7c64800b',
              name: 'm',
              type: 'ItemModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'const names = [m.constructor.name];',
            'for (const value of Object.values(m)) {',
            '  if (!Array.isArray(value)) continue;',
            '  for (const v of value) if (v instanceof ItemModel) for (const n of this.modelTypes(v)) if (!names.includes(n)) names.push(n);',
            '}',
            'return names;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'f9a05bde-7a30-4a93-9cb2-1f9608760861',
          name: 'isShown',
          parameters: [
            new ParameterModel().init({
              uuid: '83ec4ddc-01ad-484d-8f28-0e3603ba4ed7',
              name: 'm',
              type: 'ItemModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '6e67841f-6c44-4242-aacb-1f091bd7d5a4',
              name: 'key',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '83203e7e-6070-4850-8fdd-491312cd7962',
              name: 'value',
              type: 'unknown',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            "if (key === 'uuid' || key === 'name') return true;",
            "if (key === 'displayName') return value !== Defaults.displayNameOf(m.name);",
            "if (key === 'icon') return value !== Defaults.icon;",
            "if (key === 'badge') return value !== Defaults.badge;",
            "if (key === 'description') return value !== Defaults.description;",
            "if (key === 'version') return value !== Defaults.version;",
            'return this.isWritten(value);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '87abd90d-f253-49dc-9c01-904cc74e4b71',
          name: 'isWritten',
          parameters: [
            new ParameterModel().init({
              uuid: '15a68872-e398-476e-8fa9-9385d72c2605',
              name: 'value',
              type: 'unknown',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            "if (typeof value === 'boolean') return value;",
            'if (Array.isArray(value)) return value.length > 0;',
            "if (value !== null && typeof value === 'object') return Object.keys(value).length > 0;",
            'return true;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '8986ccfc-19ac-479c-ada5-59b628853b7a',
          name: 'literalOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'bf927efc-d1ec-4cf5-b1df-792c62ea959e',
              name: 'key',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '83243e42-bdef-40e5-a722-671deffc264d',
              name: 'value',
              type: 'unknown',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '794ba07e-fa8c-413a-9a95-53cceb800eab',
              name: 'indent',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "if (typeof value === 'string') return this.quoted(value);",
            "if (Array.isArray(value) && value.some((v) => v instanceof ItemModel)) return ['[', ...value.map((v) => `${indent}  ${this.literal(v, `${indent}  `)},`), `${indent}]`].join('\\n');",
            "if (Array.isArray(value) && key === 'body') return ['[', ...value.map((v) => `${indent}  ${this.quoted(String(v))},`), `${indent}]`].join('\\n');",
            "if (Array.isArray(value)) return `[${value.map((v) => this.quoted(String(v))).join(', ')}]`;",
            "if (value !== null && typeof value === 'object') return `{ ${Object.entries(value).map(([k, v]) => `${/^\\w+$/.test(k) ? k : this.quoted(k)}: ${this.literalOf(k, v, indent)}`).join(', ')} }`;",
            'return String(value);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '9908cbcb-b6ba-4097-8e38-db1359408554',
          name: 'quoted',
          parameters: [
            new ParameterModel().init({
              uuid: '4ac2f230-0408-42ad-bda0-f4d911ee8363',
              name: 'text',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return /['\\u0000-\\u001f]/.test(text) ? JSON.stringify(text) : `'${text.replace(/\\\\/g, '\\\\\\\\')}'`;",
          ],
          visibility: 'private',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'ff471fa9-3ce9-4593-a0d5-f8b9be85e6b1',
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
          uuid: '14fb65e7-43d5-4aae-be52-8424d3bfa5f7',
          name: 'uses ItemModel',
          kind: 'dependency',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '636bbcd5-4967-490f-b1aa-417d621cbd44',
          name: 'uses Defaults',
          kind: 'dependency',
          source: '',
          target: 'Defaults',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
