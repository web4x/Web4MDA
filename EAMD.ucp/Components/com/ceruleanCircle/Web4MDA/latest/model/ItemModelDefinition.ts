import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `ItemModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class ItemModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'f14f1305-ad7f-4aee-a3d5-72acaaa8e7fb',
      name: 'ItemModel',
      level: 'M1',
      language: '',
      namespace: '',
      isAbstract: true,
      imports: [
        new ImportModel().init({
          uuid: '5f612a49-c819-4e53-9d80-6cf12e961021',
          name: 'Defaults',
          declaredBy: 'Defaults',
        }),
        new ImportModel().init({
          uuid: '684ad750-9f61-4815-9f14-49bfb5229ca5',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: 'b1252fa5-ed3e-4c30-ac22-4eb7350a4b76',
          name: 'ModelUnit',
          declaredBy: 'ModelUnit',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '3b9209c8-478b-42b9-8b63-9583324456bb',
          name: 'displayName',
          type: '',
          visibility: 'public',
          initializer: 'Defaults.displayNameOf(this.name)',
        }),
        new AttributeModel().init({
          uuid: 'f693ffe7-6180-4af9-a094-ddca7f701935',
          name: 'icon',
          type: '',
          visibility: 'public',
          initializer: 'Defaults.icon',
        }),
        new AttributeModel().init({
          uuid: '8af6ddbb-290b-42e8-9f7d-0ce1f7dd42ac',
          name: 'badge',
          type: '',
          visibility: 'public',
          initializer: 'Defaults.badge',
        }),
        new AttributeModel().init({
          uuid: '443bc46d-59d9-419f-bc99-2269e7e0aacd',
          name: 'description',
          type: '',
          visibility: 'public',
          initializer: 'Defaults.description',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '45910ed8-2f0c-4d6b-a670-5db46c08b9f2',
          name: 'init',
          parameters: [
            new ParameterModel().init({
              uuid: '2b6e4ff1-c9ae-41b7-8e08-5786b2c47dfd',
              name: 'json',
              type: 'Init<this>',
              defaultValue: '',
            }),
          ],
          returnType: 'this',
          body: [
            'super.init(json);',
            "if (!('displayName' in json) && this.displayName === '') this.displayName = Defaults.displayNameOf(this.name); // the class's own value stays",
            'return this;',
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'd4d05fcf-55b1-4567-83c0-eb823f1ef2c1',
          name: 'toLiteral',
          parameters: [
            new ParameterModel().init({
              uuid: '117cacbb-6af9-4cf7-a6d2-9a5a1e30e08f',
              name: 'indent',
              type: 'string',
              defaultValue: "''",
            }),
          ],
          returnType: 'string',
          body: [
            'const inherited = Object.keys(Reflect.construct(ItemModel, []));',
            'const fresh = Reflect.construct(this.constructor, []).init({',
            '  uuid: this.uuid,',
            '  name: this.name,',
            '});',
            'const lines = [];',
            'for (const [key, value] of Object.entries(this)) {',
            "  const shown = key === 'uuid' || key === 'name' ? true : inherited.includes(key) ? JSON.stringify(value) !== JSON.stringify(fresh[key]) : this.isWritten(value);",
            '  if (shown) lines.push(`${indent}  ${key}: ${this.literalOf(key, value, `${indent}  `)},`);',
            '}',
            "return [`new ${this.constructor.name}().init({`, ...lines, `${indent}})`].join('\\n');",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '6e22c285-5eaa-41ee-9f0b-6f7b391873ff',
          name: 'modelTypes',
          returnType: 'string[]',
          body: [
            'const names = [this.constructor.name];',
            'for (const value of Object.values(this)) {',
            '  if (!Array.isArray(value)) continue;',
            '  for (const v of value) if (v instanceof ItemModel) for (const n of v.modelTypes()) if (!names.includes(n)) names.push(n);',
            '}',
            'return names;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '4727dbb0-483c-489d-8be6-599eb60b432e',
          name: 'isWritten',
          parameters: [
            new ParameterModel().init({
              uuid: 'dcad677e-9ac0-434f-a0cb-46aea3ac7be5',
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
          uuid: '46665cbe-39f6-4a8b-8d97-832834afc053',
          name: 'literalOf',
          parameters: [
            new ParameterModel().init({
              uuid: '39a33b38-a7c2-41ec-a8bf-9533bd624fb6',
              name: 'key',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '58c6c85d-af73-4a18-82d9-451418ebb8c5',
              name: 'value',
              type: 'unknown',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '24097c56-a82d-482c-90af-38afec2142b5',
              name: 'indent',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "if (typeof value === 'string') return this.quoted(value);",
            "if (Array.isArray(value) && value.some((v) => v instanceof ItemModel)) return ['[', ...value.map((v) => `${indent}  ${v.toLiteral(`${indent}  `)},`), `${indent}]`].join('\\n');",
            "if (Array.isArray(value) && key === 'body') return ['[', ...value.map((v) => `${indent}  ${this.quoted(String(v))},`), `${indent}]`].join('\\n');",
            "if (Array.isArray(value)) return `[${value.map((v) => this.quoted(String(v))).join(', ')}]`;",
            "if (value !== null && typeof value === 'object') return `{ ${Object.entries(value).map(([k, v]) => `${/^\\w+$/.test(k) ? k : this.quoted(k)}: ${this.literalOf(k, v, indent)}`).join(', ')} }`;",
            'return String(value);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'fe239bef-02ab-4fdb-ac92-7b2bb9a9fb32',
          name: 'quoted',
          parameters: [
            new ParameterModel().init({
              uuid: 'efccfec8-e031-4550-8ee7-240320baa3f7',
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
          uuid: 'd81a199d-f1e6-48e8-a957-45ac9c377947',
          name: 'extends ModelUnit',
          kind: 'generalization',
          source: '',
          target: 'ModelUnit',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
}
