import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `UcpUnit` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class UcpUnitDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'e994e082-88ea-4c95-8b53-3a149a8b1717',
      name: 'UcpUnit',
      level: 'M1',
      language: '',
      namespace: 'Web4MDA',
      isAbstract: true,
      typeParameters: ['M extends Model = Model'],
      imports: [
        new ImportModel().init({
          uuid: '51b803c9-632b-4b27-81f0-c01a6045d650',
          name: 'File',
          declaredBy: 'File',
          isInterface: true,
        }),
        new ImportModel().init({
          uuid: '88a2018d-1cd7-40a0-8bf4-1cba11b6728d',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: 'b5bf5e8a-d092-4fd8-886b-b4d988758b1d',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '27947869-9d51-487c-9d49-f42ceb6e4cba',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
        new ImportModel().init({
          uuid: 'd42a0c51-ddf9-4d11-aec4-95b1e3a7ab9b',
          name: 'Mof',
          declaredBy: 'Mof',
        }),
        new ImportModel().init({
          uuid: '3798031a-5a99-49ad-adfa-1e322c75056b',
          name: 'Ior',
          declaredBy: 'Ior',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '548aa172-7164-461f-a5e6-12e89b3f6f11',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
        }),
        new ImportModel().init({
          uuid: 'cedc5956-6406-4df5-a28d-4acb5b1372f4',
          name: 'Tree',
          declaredBy: 'Tree',
          isInterface: true,
        }),
        new ImportModel().init({
          uuid: '45226c15-e586-4383-af42-4e522ec9c168',
          name: 'ModelUnit',
          declaredBy: 'ModelUnit',
        }),
        new ImportModel().init({
          uuid: '27954ea5-ac74-47fc-83eb-be2b2a74b42c',
          name: 'Unit',
          declaredBy: 'Unit',
          isInterface: true,
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '56e58cee-d0ec-4cfa-a5ec-592819e31cea',
          name: 'model',
          type: 'Partial<M>',
          visibility: 'protected',
          initializer: '{}',
        }),
        new AttributeModel().init({
          uuid: 'afe23ec5-e9ef-4e7b-b5da-d9957d6d5898',
          name: 'initialized',
          type: '',
          visibility: 'private',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: 'e353a0b8-8906-4386-9ffa-1447665d3dab',
          name: 'leafChildren',
          type: 'Tree[]',
          visibility: 'private',
          initializer: '[]',
          isStatic: true,
          isReadonly: true,
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '636bd300-211a-43e5-a574-91382207a36c',
          name: 'typeParameters',
          returnType: 'string[]',
          body: [
            "return ['M'];",
          ],
          visibility: 'public',
          isStatic: true,
          isOverride: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '196869ab-bd28-492c-9298-b64b796d0f70',
          name: 'mof',
          returnType: 'Mof',
          body: [
            'return Mof.of(this);',
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '8aadb746-7aec-4582-bbfb-3d6240490d7c',
          name: 'start',
          parameters: [
            new ParameterModel().init({
              uuid: 'ddb51365-1c6b-4eca-9277-1a94893d3d03',
              name: 'argv',
              type: 'readonly string[]',
              defaultValue: 'globalThis.process?.argv ?? []',
            }),
            new ParameterModel().init({
              uuid: '0a5df380-919c-4c37-ae61-64f960e19fad',
              name: 'entry',
              type: 'string',
              defaultValue: "''",
            }),
          ],
          returnType: 'boolean',
          body: [
            'Mof.of(this);',
            'Mof.register(this);',
            'const main = argv[1];',
            "return main !== undefined && entry !== '' && new URL(main, 'file:///').href === entry;",
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '5fcbeb71-ab9b-4e27-9aea-c8cc22a75937',
          name: 'init',
          parameters: [
            new ParameterModel().init({
              uuid: 'fe39f12e-0679-4a71-ba3c-179fe48c2fdb',
              name: 'json',
              type: 'Init<M> | M',
              defaultValue: '',
              isOptional: true,
            }),
          ],
          returnType: 'this',
          body: [
            'if (json instanceof Model) this.model = json;',
            'else this.model = this.build(json);',
            "// TRACKING TIME (oopTester on 87a49ef): the model's references become a NON-WRITABLE own property, so an outside",
            '// holder of the model cannot reassign them (`m.references = …` throws); still enumerable (the JSON carries them) and',
            '// configurable only so init() — the ONE path — can re-track the same model. A deliberate defineProperty/Reflect',
            "// rewrite is a reflection bypass, OUTSIDE the threat model (oopPO ruling); copying the model is Tron's question.",
            "Object.defineProperty(this.model, 'references', {",
            '  value: this.tracked(this.model.references ?? []),',
            '  writable: false,',
            '  enumerable: true,',
            '  configurable: true,',
            '});',
            'this.initialized = true;',
            'return this;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '6bf2cdbf-c181-48bb-8782-ac7383b4f274',
          name: 'tracked',
          parameters: [
            new ParameterModel().init({
              uuid: '410b0573-01dc-43de-b9ca-246d6811a9ea',
              name: 'entries',
              type: 'readonly Readonly<RelationshipModel>[]',
              defaultValue: '',
            }),
          ],
          returnType: 'readonly Readonly<RelationshipModel>[]',
          body: [
            "const refused = entries.filter((r) => r.kind !== 'references');",
            "if (refused.length > 0) throw new Error(`${this.constructor.name}: a unit's references are kind 'references' only — refused: ${refused.map((r) => `'${r.kind}'`).join(', ')}`);",
            'return Object.freeze(entries.map((r) => Object.freeze(Object.assign(new RelationshipModel(), r)))); // a COPY: the caller keeps no handle into the tracking data',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'ed1c4276-109f-4224-aa3e-51b03056adff',
          name: 'isInitialized',
          returnType: 'boolean',
          body: [
            'return this.initialized;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '5fb0b639-a922-499a-ba20-06b26286f8ff',
          name: 'uuid',
          returnType: 'string',
          body: [
            "return this.model.uuid ?? '';",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '87f86984-a6a0-4394-bd15-506103da0dba',
          name: 'ownIor',
          returnType: 'Ior',
          body: [
            'const store = Mof.store;',
            "if (store === undefined) throw new Error('UcpUnit.ownIor: no store is open (rule 8)');",
            'const profile = store.profile;',
            "if (profile === undefined) throw new Error('UcpUnit.ownIor: the open store has no profile (rule 8)'); // two conditions, two named errors (rule 8 at 8972bfa5)",
            'const model = Mof.of(this.constructor).classModel;',
            'if (model === undefined) throw new Error(`UcpUnit.ownIor: ${this.constructor.name} has no ClassModel attached (rule 8)`);',
            "if (this.uuid === '') throw new Error(`UcpUnit.ownIor: ${this.constructor.name} has no uuid — not initialized (rule 8)`);",
            "const type = model.namespace === '' ? model.name : `${model.namespace}.${model.name}`;",
            "const parse = Reflect.get(Mof.loadedClass('Web4MDA.Ior') ?? {}, 'parse');",
            "if (typeof parse !== 'function') throw new Error('UcpUnit.ownIor: the Ior class is not loaded (rule 8)');",
            "return parse.call(Mof.loadedClass('Web4MDA.Ior'), `ior:instance://${profile.address}/${type}.${model.version}/${this.uuid}`);",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '87e5509e-044b-4b11-ad5e-49a50ddd040f',
          name: 'toReference',
          returnType: 'unknown',
          body: [
            "const parts = Reflect.get(Mof.loadedClass('Web4MDA.Ior') ?? {}, 'parts'); // the IOR PARTS are declared by the Ior itself — never a list held here",
            "if (Array.isArray(parts) && parts.some((p) => this instanceof p)) return { class: Mof.key(String(Reflect.get(this.constructor, 'namespace') ?? ''), this.constructor.name), ...this.model.toJSON?.() }; // A2: an owned part, class-TAGGED JSON (Tron 2026-10-07: C)",
            'return this.ownIor.toString(); // B: a unit is stored BY REFERENCE as its own typed IOR, never by value',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '7c4b9f7e-cd26-4d86-9e4c-cb5b92d42d2a',
          name: 'fromReference',
          parameters: [
            new ParameterModel().init({
              uuid: 'f25130f0-64cc-4f84-a0e8-a20aa5fb3446',
              name: 'stored',
              type: 'unknown',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '349b9ba8-6367-4207-8f76-ac4d9d73c917',
              name: 'components',
              type: 'unknown',
              defaultValue: '',
            }),
          ],
          returnType: 'unknown',
          body: [
            "if (typeof stored === 'string') {",
            "  const ior = Mof.loadedClass('Web4MDA.Ior');",
            "  const parse = Reflect.get(ior ?? {}, 'parse');",
            "  if (this === ior && typeof parse === 'function') return parse.call(ior, stored).withComponents(Array.isArray(components) ? components : []); // A1: a whole Ior, its tagged components beside it",
            "  if (typeof parse === 'function') return parse.call(ior, stored); // B: a unit's own IOR, kept as a typed Ior — the exact unit only by await end.resolve() (rule 9; R4 ruling A: never a hollow instance, never a sync read)",
            "  throw new Error(`UcpUnit.fromReference: the Ior class is not loaded — '${stored}' cannot be read back (rule 9)`);",
            '}',
            "const tag = stored !== null && typeof stored === 'object' ? Reflect.get(stored, 'class') : undefined;",
            "if (typeof tag !== 'string') return undefined; // not stored by reference: the by-value reader decides",
            'const exact = Mof.loadedClass(tag);',
            "if (!UcpUnit.isUnitClass(exact)) throw new Error(`UcpUnit.fromReference: '${tag}' is not a loaded unit class (spec/ior.md rule 9) - never guessed`);",
            "return new exact().init(Object.fromEntries(Object.entries(Object(stored)).filter(([k]) => k !== 'class'))); // A2: an owned IOR part comes back as the EXACT class its tag names",
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: 'bd2ee406-87fc-4fc2-a9f8-d48aac68edc9',
          name: 'isUnitClass',
          parameters: [
            new ParameterModel().init({
              uuid: '84126a2c-43e3-4308-8be8-c81e854b8b27',
              name: 'c',
              type: 'unknown',
              defaultValue: '',
            }),
          ],
          returnType: 'c is new () => UcpUnit',
          body: [
            "return typeof c === 'function' && c.prototype instanceof UcpUnit;",
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '502c609b-dea3-4c0b-af18-856c4e3e62f6',
          name: 'references',
          returnType: 'readonly Readonly<RelationshipModel>[]',
          body: [
            'return Object.freeze([...(this.model.references ?? [])]); // a non-live list of the frozen tracked entries',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '5dd688bf-f7c0-4d64-8308-de5fa8292741',
          name: 'children',
          returnType: 'readonly Tree[]',
          body: [
            'Object.freeze(UcpUnit.leafChildren);',
            'return UcpUnit.leafChildren;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '108f8959-6c77-4b27-a686-3436bb2cc650',
          name: 'name',
          returnType: 'string',
          body: [
            "const name = this.model instanceof ModelUnit ? this.model.name : '';",
            "return name === '' ? this.constructor.name : name;",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '31d9e01a-00b6-4e3f-ba70-01d96969a378',
          name: 'breadcrumb',
          returnType: 'UcpUnit[]',
          body: [
            'const above = this.parent instanceof UcpUnit ? this.parent.breadcrumb : [];',
            'return [...above, this];',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '8e93cf50-18c4-4992-829d-54842bd323eb',
          name: 'path',
          returnType: 'string',
          body: [
            "return this.breadcrumb.map((f) => f.name).join('/');",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '3e04ae00-762c-4f68-b3c8-be881addd50e',
          name: 'unit',
          returnType: 'Partial<M>',
          body: [
            'return this.model;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '35bb0554-dff9-4fe4-89f4-d05aca7c87e6',
          name: 'defaults',
          returnType: 'Init<M>',
          body: [
            'return {} as Init<M>;',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'b05c0188-e9a5-4d36-bfde-e8b1fd28b65f',
          name: 'defaultModel',
          returnType: 'M',
          visibility: 'protected',
          isAbstract: true,
        }),
        new MethodModel().init({
          uuid: 'c8416d4c-b9b8-4db7-bce1-ded04b5151ce',
          name: 'build',
          parameters: [
            new ParameterModel().init({
              uuid: '6f5c436c-1017-49ba-8bf6-eff4c992c4a8',
              name: 'json',
              type: 'Init<M> | undefined',
              defaultValue: '',
            }),
          ],
          returnType: 'Partial<M>',
          body: [
            'return this.defaultModel().init(json ?? this.defaults()) as M;',
          ],
          visibility: 'private',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '0aeae675-e342-44a8-9e76-a979fdac1df1',
          name: 'extends File',
          kind: 'generalization',
          source: '',
          target: 'File',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'a2296e07-2aff-4f8a-b386-31f51cc13ffb',
          name: 'implements Unit',
          kind: 'realization',
          source: '',
          target: 'Unit',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '7ee570cc-16d1-4a34-b63d-3b795c5d261b',
          name: 'parent',
          kind: 'containedBy',
          source: 'UcpUnit',
          target: 'Tree',
          multiplicity: '0..1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
