import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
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
      namespace: 'com.ceruleanCircle.Web4MDA',
      isAbstract: true,
      methods: [
        new MethodModel().init({
          uuid: '191c4028-db44-4759-a955-81280109ebcd',
          name: 'companionKeyOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'e1eb0f85-90ed-4ad6-a956-013bd378eb57',
              name: 'end',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'return `${end}Components`;',
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: 'd045d897-ec52-4261-8405-e9710aaaffcb',
          name: 'toJSON',
          returnType: 'Json<this>',
          body: [
            "const derived = Reflect.get(this.constructor, 'derivedEnds') ?? {}; // spec/model-json.md rule C (oopPO ruling 3 (ii)): a DERIVED end is never stored",
            'return Object.fromEntries(Object.entries(this).filter(([key]) => !(key in derived)).flatMap(([key, value]) => { // BY REFERENCE (spec/model-json.md Storage form): a referenced unit / Ior / IOR part answers for itself',
            '  const stored = Array.isArray(value) ? value.map((v) => v?.toReference?.() ?? v) : (value?.toReference?.() ?? value);',
            '  const components = Array.isArray(value) ? value.map((v) => v?.componentsJSON ?? []) : (value?.componentsJSON ?? []);',
            '  return components.flat().length > 0 ? [[key, stored], [Model.companionKeyOf(key), components]] : [[key, stored]]; // ior.md rule 6: tagged components NEXT TO the IOR string, never dropped',
            '})) as Json<this>;',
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
            'const plain = { ...json };',
            'const seen = new Set();',
            'for (let k = this.constructor; k !== Model && k !== null; k = Object.getPrototypeOf(k)) {',
            "  const own = Object.getOwnPropertyDescriptor(k, 'referenceEnds');",
            '  const ends = own === undefined || own.get === undefined ? {} : own.get.call(k);',
            '  for (const key of Object.keys(ends)) {',
            '    const target = Reflect.get(ends, key);',
            '    const value = Reflect.get(plain, key);',
            '    const unset = seen.has(key) || value === undefined || value === null || (Array.isArray(value) && value.length === 0); // R3: a null 0..1 end is ABSENT — never rebuilt into an empty instance',
            '    seen.add(key);',
            '    if (unset) continue;',
            "    if (typeof target === 'string') throw new Error(target);",
            "    const read = Reflect.get(target, 'fromReference'); // BY REFERENCE (R3 s2): the referenced class reads its own stored form",
            '    const components = Reflect.get(plain, Model.companionKeyOf(key)); // ior.md rule 6: tagged components stored NEXT TO an IOR string',
            '    Reflect.deleteProperty(plain, Model.companionKeyOf(key));',
            '    const rebuilt = (Array.isArray(value) ? value : [value]).map((stored, i) => {',
            '      if (stored instanceof target) return stored;',
            "      const back = typeof read === 'function' ? read.call(target, stored, Array.isArray(value) && Array.isArray(components) ? components[i] : components) : undefined;",
            '      if (back !== undefined) return back;',
            "      const held = Reflect.get(Object(stored), 'heldUnits');",
            '      if (Array.isArray(held) && held.length > 0) throw new Error(`${this.constructor.name}.${key}: the stored ${target.name} holds ${held.length} unit(s) - rehydrating it by value would drop them, refused (spec/model-json.md AC12)`);',
            "      if (Reflect.get(Object(stored), 'initialized') === false) return new target();",
            "      return new target().init(Reflect.get(Object(stored), 'model'));",
            '    });',
            '    Reflect.set(plain, key, Array.isArray(value) ? rebuilt : rebuilt[0]);',
            '  }',
            '}',
            'Object.assign(this, plain);',
            'return this;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '22ff1c72-537f-4eec-9687-314341ec760a',
          name: 'isModelClass',
          parameters: [
            new ParameterModel().init({
              uuid: '7d917478-1773-40b6-b135-d03192beff1e',
              name: 'c',
              type: 'unknown',
              defaultValue: '',
            }),
          ],
          returnType: 'c is new () => Model',
          body: [
            "return typeof c === 'function' && c.prototype instanceof Model;",
          ],
          visibility: 'public',
          isStatic: true,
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
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '6df9133c-d04c-486f-bd4a-8f79fc595174',
          name: 'uses Unit',
          kind: 'dependency',
          source: '',
          target: 'Unit',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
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
          definition: "'uuid' | 'displayName' | 'icon' | 'badge' | 'description' | 'version' | 'position'",
        }),
        new TypeAliasModel().init({
          uuid: '5d177de8-f55f-4f35-bfb3-6d83feae694f',
          name: 'JsonValue',
          definition: 'string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue }',
        }),
      ],
    });
  }
}
