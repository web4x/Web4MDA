import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';
import { TypeAliasModel } from '../src/ts/EAM/layer3/TypeAliasModel.js';

/**
 * The model source of `Model` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class ModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '30f7523f-19b1-4932-b1f5-43465707d6d3',
      name: 'Model',
      level: 'M1',
      language: '',
      namespace: 'Web4MDA',
      isAbstract: true,
      imports: [
        new ImportModel().init({
          uuid: '12bc8fbc-2f76-4685-8b0b-823d93bc0833',
          name: 'Unit',
          declaredBy: 'Unit',
          isInterface: true,
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'd045d897-ec52-4261-8405-e9710aaaffcb',
          name: 'toJSON',
          returnType: 'Json<this>',
          body: [
            'return Object.fromEntries(Object.entries(this)) as Json<this>;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '5700364a-178a-4a3c-a945-fc093a3a3ec1',
          name: 'init',
          parameters: [
            new ParameterModel().init({
              uuid: '96e67690-be85-4cc9-a837-d8686c134dbd',
              name: 'json',
              type: 'Init<this>',
              defaultValue: '',
            }),
          ],
          returnType: 'this',
          body: [
            'Object.assign(this, this.rehydrated(json));',
            'return this;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '85d96332-c3cc-4877-9f81-6c0cdb2a1a96',
          name: 'references',
          returnType: 'Record<string, Reference>',
          body: [
            'return {};',
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'f9d3d1e4-6704-405f-ae73-1fdac72c5192',
          name: 'rehydrated',
          parameters: [
            new ParameterModel().init({
              uuid: '002d128f-b795-4841-a7f2-47fdc1fe1826',
              name: 'json',
              type: 'object',
              defaultValue: '',
            }),
          ],
          returnType: 'object',
          body: [
            'let ends = Model.references;',
            'for (let k = this.constructor; k !== Model && k !== null; k = Object.getPrototypeOf(k)) {',
            "  const own = Object.getOwnPropertyDescriptor(k, 'references');",
            '  if (own !== undefined && own.get !== undefined) ends = { ...own.get.call(k), ...ends };',
            '}',
            'const plain = { ...json };',
            'for (const [key, target] of Object.entries(ends)) {',
            '  const value = Reflect.get(plain, key);',
            '  if (value === undefined || (Array.isArray(value) && value.length === 0)) continue;',
            "  if (typeof target === 'string') throw new Error(target);",
            '  Reflect.set(plain, key, Array.isArray(value) ? value.map((stored) => this.rehydrate(key, target, stored)) : this.rehydrate(key, target, value));',
            '}',
            'return plain;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'a01fcd74-012b-4c3f-bfad-84c854bbd454',
          name: 'rehydrate',
          parameters: [
            new ParameterModel().init({
              uuid: 'd50b4841-ddf1-4c7a-96dc-34a9cedb0a42',
              name: 'key',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'a8efd02b-4e53-4f60-a2ff-865fe9717374',
              name: 'target',
              type: 'new () => { init(json?: unknown): unknown }',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '7ca62d65-ff79-4dd3-88db-d173d7c90372',
              name: 'stored',
              type: 'unknown',
              defaultValue: '',
            }),
          ],
          returnType: 'unknown',
          body: [
            'if (stored instanceof target) return stored;',
            "const held = Reflect.get(Object(stored), 'heldUnits');",
            'if (Array.isArray(held) && held.length > 0) throw new Error(`${this.constructor.name}.${key}: the stored ${target.name} holds ${held.length} unit(s) - rehydrating it by value would drop them, refused (spec/model-json.md AC12)`);',
            "if (Reflect.get(Object(stored), 'initialized') === false) return new target();",
            "return new target().init(Reflect.get(Object(stored), 'model'));",
          ],
          visibility: 'private',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'be78f747-40c7-4beb-bf50-834f4b234502',
          name: 'extends Unit',
          kind: 'generalization',
          source: '',
          target: 'Unit',
          multiplicity: '1',
          redefines: '',
        }),
      ],
      typeAliases: [
        new TypeAliasModel().init({
          uuid: 'b350cb65-7ba2-4f16-abd5-6f4c381b25a6',
          name: 'Writable',
          typeParameters: ['M', 'K extends keyof M'],
          definition: '(<T>() => T extends { [Q in K]: M[K] } ? 1 : 2) extends <T>() => T extends { -readonly [Q in K]: M[K] } ? 1 : 2 ? K : never',
        }),
        new TypeAliasModel().init({
          uuid: '150a00e2-b292-4c1f-bbce-cdb2678723ff',
          name: 'Json',
          typeParameters: ['M'],
          definition: '{ [K in keyof M as M[K] extends (...a: never[]) => unknown ? never : Writable<M, K>]: M[K] }',
        }),
        new TypeAliasModel().init({
          uuid: '2fb00fe6-5a2e-4292-9c75-35ad4b9736e9',
          name: 'Optional',
          typeParameters: ['M', 'K extends keyof M'],
          definition: 'K extends DefaultedKey ? K : M[K] extends boolean | readonly unknown[] | Record<string, readonly unknown[]> ? K : never',
        }),
        new TypeAliasModel().init({
          uuid: '01ea6253-37d7-4a53-9d38-27628ddf8fd8',
          name: 'Init',
          typeParameters: ['M'],
          definition: '{ [K in keyof Json<M> as K extends Optional<M, K> ? never : K]: Json<M>[K] } & { [K in keyof Json<M> as K extends Optional<M, K> ? K : never]?: Json<M>[K] }',
        }),
        new TypeAliasModel().init({
          uuid: '428416c5-b6c1-42e2-a6bf-00f8ffb096d2',
          name: 'DefaultedKey',
          definition: "'uuid' | 'displayName' | 'icon' | 'badge' | 'description'",
        }),
        new TypeAliasModel().init({
          uuid: 'b04bff5e-5006-4a43-9384-51c3bf7acca8',
          name: 'Reference',
          definition: '(new () => { init(json?: unknown): unknown }) | string',
        }),
      ],
    });
  }
}
