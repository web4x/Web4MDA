import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';
import { TypeAliasModel } from '../src/ts/EAM/layer3/TypeAliasModel.js';

/**
 * The model source of `Mof` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class MofDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '457fee95-7e5c-4d8a-8396-461070215da4',
      name: 'Mof',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      imports: [
        new ImportModel().init({
          uuid: 'e6f59466-ec04-4450-a457-9ecdee8b2fb2',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
        new ImportModel().init({
          uuid: '00c9acd2-bf52-4930-8ccb-ecefd8f6a7c6',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: '08b99f7a-c9e4-4421-9d24-e9ccf4933c08',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: 'b2922cdb-beeb-4bb2-8823-b971fcd09e6c',
          name: 'Authority',
          declaredBy: 'Authority',
          isInterface: true,
          isTypeOnly: true,
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '7c2c0c3b-7ccf-468d-8cdc-f2c264f8216e',
          name: 'cache',
          type: 'WeakMap<object, Mof>',
          visibility: 'private',
          initializer: 'new WeakMap()',
          isStatic: true,
          isReadonly: true,
        }),
        new AttributeModel().init({
          uuid: 'e700ec2d-eb05-43b0-94b5-59f4073542e4',
          name: 'loaded',
          type: 'Map<string, object>',
          visibility: 'private',
          initializer: 'new Map()',
          isStatic: true,
          isReadonly: true,
        }),
        new AttributeModel().init({
          uuid: '2cc46a9e-bf6e-47ab-b493-d15f44daca62',
          name: 'opened',
          type: 'Authority | undefined',
          visibility: 'private',
          initializer: 'undefined',
          isStatic: true,
        }),
        new AttributeModel().init({
          uuid: '517f0a0e-40b1-41e1-a55d-2f9cd02a7317',
          name: 'implements',
          type: 'Interfaces',
          visibility: 'public',
          initializer: '[]',
        }),
        new AttributeModel().init({
          uuid: 'bf5e3174-bf36-47eb-9682-913d5079b7e7',
          name: 'typeArguments',
          type: 'Bindings',
          visibility: 'public',
          initializer: '{}',
        }),
        new AttributeModel().init({
          uuid: 'dbd25e6d-cb94-4e8d-ad09-f25a43576f22',
          name: 'modelClass',
          type: 'ModelClass | undefined',
          visibility: 'public',
          initializer: 'undefined',
        }),
        new AttributeModel().init({
          uuid: '1db4605f-f401-48d8-870d-7f8aaf58576a',
          name: 'classModel',
          type: 'ClassModel | undefined',
          visibility: 'public',
          initializer: 'undefined',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'dbf302a4-4132-4d61-b213-b53782db5415',
          name: 'of',
          parameters: [
            new ParameterModel().init({
              uuid: '77d7358a-90b4-4bd0-b1f5-455562c02479',
              name: 'ctor',
              type: 'object',
              defaultValue: '',
            }),
          ],
          returnType: 'Mof',
          body: [
            'const cached = Mof.cache.get(ctor);',
            'if (cached !== undefined) return cached;',
            'const mof = new Mof().initialize(ctor);',
            'Mof.cache.set(ctor, mof);',
            'return mof;',
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '711722c2-a148-437e-bc4b-3cf955d88a3c',
          name: 'register',
          parameters: [
            new ParameterModel().init({
              uuid: '40253cc5-3996-4948-89e1-6d992b6d5d9e',
              name: 'ctor',
              type: 'object',
              defaultValue: '',
            }),
          ],
          returnType: 'void',
          body: [
            "Mof.loaded.set(Mof.key(Mof.namespaceOf(ctor), String(Reflect.get(ctor, 'name') ?? '')), ctor); // <namespace>.<Name> (spec/ior.md rule 9): twins never collide",
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: 'a3579dee-81a0-4a96-94ff-e589e017b454',
          name: 'key',
          parameters: [
            new ParameterModel().init({
              uuid: '25efb00e-0a12-48f7-a5e4-36ffe11d86fe',
              name: 'namespace',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '3311be2d-b5aa-4b73-9009-5ed1fc22ac67',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return namespace === '' ? name : `${namespace}.${name}`;",
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '58f60be8-f9b8-4f2b-a5b2-907cfb3444e0',
          name: 'namespaceOf',
          parameters: [
            new ParameterModel().init({
              uuid: '8ac313c4-4f94-4d24-984f-c37a14389c3b',
              name: 'ctor',
              type: 'object',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "const own = Object.getOwnPropertyDescriptor(ctor, 'namespace')?.get; // the class's OWN generated getter: an inherited parent's namespace is never borrowed",
            "return own === undefined ? '' : String(own.call(ctor));",
          ],
          visibility: 'private',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '53359010-f261-4c51-9e78-0f8175f4f2f4',
          name: 'loadedClass',
          parameters: [
            new ParameterModel().init({
              uuid: '26fca5c8-47a5-4466-9156-46fdb029bea9',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'object | undefined',
          body: [
            'return Mof.loaded.get(name);',
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '8ede85bd-e40c-4e2b-8cbd-47819cd2244c',
          name: 'loadedClassNamed',
          parameters: [
            new ParameterModel().init({
              uuid: 'e7d67f8f-d5c9-4bda-a661-eed0e0958444',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'object | undefined',
          body: [
            'const keys = [...Mof.loaded.keys()].filter((key) => key === name || key.endsWith(`.${name}`)); // asked by NAME: no namespace is spelled by the caller (P2a, oopPO L2)',
            "if (keys.length > 1) throw new Error(`Mof.loadedClassNamed: '${name}' is ambiguous — loaded in ${keys.map((key) => (key === name ? '(root)' : key.slice(0, -name.length - 1))).join(' and ')} (twins, rule 9): never guessed`);",
            "return keys.length === 1 ? Mof.loaded.get(keys[0] ?? '') : undefined; // absence is a state (not loaded yet): the CALLER names its refusal",
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '1c94de86-8fcc-48de-a779-12b859cd126b',
          name: 'incorporating',
          parameters: [
            new ParameterModel().init({
              uuid: '0687020c-5e13-47ea-a475-8e33dd6533fb',
              name: 'model',
              type: 'object',
              defaultValue: '',
            }),
          ],
          returnType: 'object',
          body: [
            "const marked = [...Mof.loaded.values()].filter((c) => Mof.of(c).own(c, 'incorporates') === model); // the OWN typed mark only (plan 2026-10-11 ruling 4): an inherited copy is no second binder, a NAME never decides",
            "const name = String(Reflect.get(model, 'name') ?? '');",
            "if (marked.length === 0) throw new Error(`Mof.incorporating: no loaded component incorporates '${name}' — ONE authored mark per model (ruling 4), never a name convention`);",
            "if (marked.length > 1) throw new Error(`Mof.incorporating: '${name}' is incorporated by ${marked.length} components (${marked.map((c) => String(Reflect.get(c, 'name') ?? '')).join(', ')}) — ONE authored mark per model (ruling 4)`);",
            'const component = marked[0] ?? {};',
            'const bound = Mof.of(component).modelClass;',
            "if (bound !== model) throw new Error(`Mof.incorporating: ${String(Reflect.get(component, 'name') ?? '')} marks '${name}' but binds '${String(Reflect.get(bound ?? {}, 'name') ?? '')}' — the mark must equal the binding (ruling 4)`);",
            'return component;',
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: 'c05e42df-bf04-4702-a295-7b04965f7b1a',
          name: 'open',
          parameters: [
            new ParameterModel().init({
              uuid: '6f0ef9ed-fb76-4bd1-938f-466a61efcb22',
              name: 'store',
              type: 'Authority',
              defaultValue: '',
            }),
          ],
          returnType: 'void',
          body: [
            "if (Mof.opened !== undefined && Mof.opened !== store) throw new Error('Mof.open: a store is already open — ONE store (rule 8)');",
            'Mof.opened = store;',
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '80023d27-f28d-467b-ba4f-3cdec75e5441',
          name: 'store',
          returnType: 'Authority | undefined',
          body: [
            'return Mof.opened;',
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'b2085814-3b3d-43a4-b483-bc8c84b4a9fe',
          name: 'close',
          returnType: 'void',
          body: [
            'Mof.opened = undefined;',
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: 'da343008-2a14-4923-95d6-94b931b825b4',
          name: 'attach',
          parameters: [
            new ParameterModel().init({
              uuid: '9f052d41-2b49-4350-bcc5-a687c7756220',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '5c521d87-7f1e-4520-8584-38d497c2dafa',
              name: 'classModel',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            'const ctor = Mof.loaded.get(Mof.key(classModel.namespace, name));',
            'if (ctor === undefined) return false;',
            'Mof.of(ctor).classModel = classModel;',
            'return true;',
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: 'c1df8880-8b32-45f9-b33f-dd48cb8d3be4',
          name: 'initialize',
          parameters: [
            new ParameterModel().init({
              uuid: '81467c63-f182-484f-8df6-d0d872fabf49',
              name: 'ctor',
              type: 'object',
              defaultValue: '',
            }),
          ],
          returnType: 'this',
          body: [
            'const chain = [ctor];',
            'let c = Object.getPrototypeOf(ctor) as object;',
            'while (c !== Function.prototype) {',
            '  chain.unshift(c);',
            '  c = Object.getPrototypeOf(c) as object;',
            '}',
            "const names = chain.map((x) => String(Reflect.get(x, 'name') ?? ''));",
            'for (const [depth, x] of chain.entries()) {',
            "  const declared = (this.own(x, 'implements') ?? []) as Interfaces;",
            '  for (const i of declared) if (!this.implements.includes(i)) this.implements.push(i);',
            "  const bindings = (this.own(x, 'typeArguments') ?? {}) as Bindings;",
            '  for (const [template, args] of Object.entries(bindings)) {',
            '    this.typeArguments[template] = args;',
            '    if (names.slice(0, depth).includes(template)) this.modelClass = args[0] as ModelClass; // a binding of an ancestor: the model',
            '  }',
            '}',
            'return this;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '04fb776e-8982-4eff-9f31-385fc941ec7e',
          name: 'own',
          parameters: [
            new ParameterModel().init({
              uuid: 'b25c9b33-41f1-4606-ae52-529e8149ac90',
              name: 'c',
              type: 'object',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '6478c164-05d1-4d89-93d2-599949e0a88b',
              name: 'key',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'unknown',
          body: [
            'const descriptor = Object.getOwnPropertyDescriptor(c, key);',
            'return descriptor?.get === undefined ? undefined : descriptor.get.call(c);',
          ],
          visibility: 'private',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '2cfd64df-59b8-4a97-a7a8-5c84496422ec',
          name: 'uses Interface',
          kind: 'dependency',
          source: '',
          target: 'Interface',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '4a800287-1c5c-442d-b535-54b6c782234e',
          name: 'uses ClassModel',
          kind: 'dependency',
          source: '',
          target: 'ClassModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'a1dfdd77-a245-4b58-9681-1d612152d52d',
          name: 'uses Model',
          kind: 'dependency',
          source: '',
          target: 'Model',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '39a8ce83-84fd-4714-adeb-aaf4e1651f1d',
          name: 'uses Authority',
          kind: 'dependency',
          source: '',
          target: 'Authority',
          multiplicity: '1',
          redefines: '',
          initializer: '',
          isTypeOnly: true,
        }),
      ],
      typeAliases: [
        new TypeAliasModel().init({
          uuid: '21819680-b73a-4c25-9295-26a477e39956',
          name: 'Interfaces',
          definition: 'Array<typeof Interface>',
        }),
        new TypeAliasModel().init({
          uuid: 'a02a43da-b148-4ba9-b582-2b05a1b18fd7',
          name: 'Bindings',
          definition: 'Record<string, Array<abstract new () => object>>',
        }),
        new TypeAliasModel().init({
          uuid: '1decb069-e938-448e-ac72-0ee6785dd5d4',
          name: 'ModelClass',
          definition: 'new () => Model',
        }),
      ],
    });
  }
}
