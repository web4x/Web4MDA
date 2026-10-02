import { AttributeModel } from '../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M2ThingClass` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M2ThingClassDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'e55349ac-08f0-4364-a6b0-da58d074d76d',
      name: 'M2ThingClass',
      level: 'M2',
      language: '',
      namespace: 'MOF.M2',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: 'a4fa2617-40ff-4a3e-a44c-549d10e0ed19',
          name: 'AttributeModel',
          declaredBy: 'AttributeModel',
        }),
        new ImportModel().init({
          uuid: '1c56fb78-0740-46b8-b277-c3c7ddb2dc2d',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: 'ea8ad881-204b-4f6f-adb7-5c864560b556',
          name: 'ImportModel',
          declaredBy: 'ImportModel',
        }),
        new ImportModel().init({
          uuid: '19334504-4052-43bd-9a7d-989fdf4134d2',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '18eedabd-8ef3-4f46-97c9-b53fcebde6e9',
          name: 'M1Catalog',
          declaredBy: 'M1Catalog',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '717fba6f-0fdf-4c87-ab4e-9127976af5d7',
          name: 'M1Class',
          declaredBy: 'M1Class',
        }),
        new ImportModel().init({
          uuid: 'e52bf78a-f6f3-4074-a598-3babc50ce431',
          name: 'M1Layout',
          declaredBy: 'M1Layout',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '7e0bbb3e-84ce-4a82-9a1d-9ad792e6f973',
          name: 'MethodModel',
          declaredBy: 'MethodModel',
        }),
        new ImportModel().init({
          uuid: '1b33169a-f3b1-4564-ae30-3053c42ca3a8',
          name: 'ParameterModel',
          declaredBy: 'ParameterModel',
        }),
        new ImportModel().init({
          uuid: 'c5d8cf3f-9320-4d72-9a3a-5f1e7b968889',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
        }),
        new ImportModel().init({
          uuid: '63dde17f-e3b6-4b3b-ac98-0522ed7c3f09',
          name: 'M3Class',
          declaredBy: 'M3Class',
        }),
        new ImportModel().init({
          uuid: '418abdc4-ebac-4642-8dff-c9217e678e38',
          name: 'M2ES2020Class',
          declaredBy: 'M2ES2020Class',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: 'ee443f22-4c07-4368-999c-ae4b85baf182',
          name: 'home',
          type: 'M1Layout | undefined',
          visibility: 'private',
          initializer: 'undefined',
        }),
        new AttributeModel().init({
          uuid: 'f024b2ea-54f3-40bc-b750-30d63a5d3c64',
          name: 'declared',
          type: 'Map<string, ClassModel>',
          visibility: 'private',
          initializer: 'new Map()',
        }),
        new AttributeModel().init({
          uuid: '7e994194-f2f8-4800-a318-ab1614afa143',
          name: 'trails',
          type: 'Map<string, string[]>',
          visibility: 'private',
          initializer: 'new Map()',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '0a84af63-82ca-4de4-b089-0eabc9552056',
          name: 'extension',
          returnType: 'string',
          body: [
            "return 'class.thing';",
          ],
          visibility: 'public',
          isOverride: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '6326d722-9697-40d6-bfbb-949c05e802bb',
          name: 'extensionOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'a7fa89cf-3904-4120-ad69-3271bf4c605a',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return c.isInterface ? 'interface.thing' : 'class.thing';",
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '74deeba6-0462-428b-aaf2-96dbf7b1c636',
          name: 'directory',
          returnType: 'string',
          body: [
            "return 'thinglish';",
          ],
          visibility: 'public',
          isOverride: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '051ab46a-ec39-43b9-8030-85f76ac42d3e',
          name: 'within',
          parameters: [
            new ParameterModel().init({
              uuid: '927f3c22-b023-4262-9f2c-c7e44baa144b',
              name: 'layout',
              type: 'M1Layout',
              defaultValue: '',
            }),
          ],
          returnType: 'this',
          body: [
            'this.home = layout;',
            'this.trails = new Map(); // a new layout invalidates every remembered trail',
            'return super.within(layout);',
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'a93ff964-d0ae-4239-bce3-cdca5c610e57',
          name: 'createExisting',
          parameters: [
            new ParameterModel().init({
              uuid: '17e2cc6a-c705-4729-ae2d-1bee79bf2fe1',
              name: 'catalog',
              type: 'M1Catalog',
              defaultValue: '',
            }),
          ],
          returnType: 'M1Class[]',
          body: [
            "if (this.home === undefined) this.within(catalog.homeLayout(''));",
            'const classes = catalog.classes();',
            'this.declared = new Map();',
            'for (const k of [...classes, catalog.placedModel()]) this.declared.set(k.name, k);',
            'return classes.map((c) => this.create(c));',
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '71c5671e-50b4-449a-bf80-e0c4b9d93a21',
          name: 'sourceOf',
          parameters: [
            new ParameterModel().init({
              uuid: '87a6818d-260d-45ac-980b-172b6c92a9e7',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const lines = [`namespace ${this.namespaceOf(c)}`];',
            "if (c.imports.length > 0) lines.push('');",
            'for (const i of c.imports) lines.push(`dependency ${this.dependencyOf(c, i)}`);',
            "lines.push('');",
            'lines.push(this.headerOf(c));',
            'for (const a of c.attributes) lines.push(this.attributeLine(a));',
            'for (const r of this.ends(c)) lines.push(this.endLine(r));',
            'for (const m of c.methods) {',
            "  lines.push('');",
            '  lines.push(...this.methodLines(m, c));',
            '}',
            "lines.push('}');",
            "return lines.join('\\n') + '\\n';",
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '66aba3ed-8629-4303-b3a5-4e093f4da103',
          name: 'held',
          parameters: [
            new ParameterModel().init({
              uuid: 'c24262b3-b5b9-4bd6-b401-18ca9cecaab9',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "const carried = ['TypedModel.uuid', 'ItemModel.displayName', 'ItemModel.icon', 'ItemModel.badge', 'ItemModel.description'];",
            'return [...carried, ...c.typeAliases.map((t) => `TypeAliasModel ${t.name}`), ...c.imports.filter((i) => i.isTypeOnly).map((i) => `ImportModel.isTypeOnly ${i.name}`)];',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '3b95b602-3fb6-4be3-b0a0-5bd79a1fa37e',
          name: 'defaults',
          returnType: 'Init<ClassModel>',
          body: [
            'return {',
            '  ...super.defaults(),',
            "  name: 'M2ThingClass',",
            "  language: 'Thing',",
            "  namespace: '',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '1d1afd0c-c6bd-4a3a-9ac2-f7f94e0c4f3e',
          name: 'namespaceOf',
          parameters: [
            new ParameterModel().init({
              uuid: '23e1f491-e7a3-4262-a472-5fc2ea9528a0',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return c.namespace === '' ? this.packageName(c) : `${this.packageName(c)}.${c.namespace}`;",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'ab440feb-2b40-4a6f-99c7-bc63d9d0b8f5',
          name: 'dependencyOf',
          parameters: [
            new ParameterModel().init({
              uuid: '5b05440c-da63-417d-9ed9-f66cb79036da',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'b93883f9-9b1d-412c-92e7-279d0cb3add1',
              name: 'i',
              type: 'ImportModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const declaring = this.declaring(i.declaredBy);',
            'return `${this.namespaceOf(declaring)}.${i.declaredBy}.${this.versionOf(declaring)}`;',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'c7282114-6224-47bd-a4fe-ff0f96665f7f',
          name: 'headerOf',
          parameters: [
            new ParameterModel().init({
              uuid: '28eff8d9-ff19-48d9-9d98-3bc693d054d0',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "const params = c.typeParameters.length === 0 ? '' : `<${c.typeParameters.join(', ')}>`;",
            'if (c.isInterface) {',
            "  this.classLevel(c, 'instanceOf'); // the interface rule has no class-level clause: any such fact is a named error, never dropped",
            "  const supers = [...(c.superclass === '' ? [] : [c.superclass]), ...c.interfaces];",
            "  return `interface ${c.name}${params}${supers.length === 0 ? '' : ` extends ${supers.join(', ')}`} {`;",
            '}',
            "const modifiers = `${c.isAbstract ? 'abstract ' : ''}${c.isEntry ? 'entry ' : ''}`;",
            "const extended = c.superclass === '' ? '' : ` extends ${c.superclass}`;",
            "const implemented = c.interfaces.length === 0 ? '' : ` implements ${c.interfaces.join(', ')}`;",
            "const container = this.classLevel(c, 'containedBy').map((r) => ` containedBy ${r.target}`).join('');",
            "const metaclasses = this.classLevel(c, 'instanceOf').map((r) => r.target);",
            "const instanceOf = metaclasses.length === 0 ? '' : ` instanceOf ${metaclasses.join(', ')}`;",
            'return `${modifiers}class ${c.name}${params}${extended}${implemented}${container}${instanceOf} {`;',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '624caa34-15e6-4cc5-ae56-fd8f627e8341',
          name: 'attributeLine',
          parameters: [
            new ParameterModel().init({
              uuid: 'c29efb43-58d6-4652-95c0-77f04ae15d5f',
              name: 'a',
              type: 'AttributeModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "const modifiers = `${a.isStatic ? 'static ' : ''}${a.visibility === 'public' ? '' : `${a.visibility} `}${a.isOverride ? 'override ' : ''}${a.isReadonly ? 'readonly ' : ''}`;",
            "return `  ${modifiers}attribute ${a.name}${this.typeText(a.type)}${a.initializer === '' ? '' : ` = ${a.initializer}`}`;",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'a37b62a5-a572-4e59-a821-f584ef2bff50',
          name: 'ends',
          parameters: [
            new ParameterModel().init({
              uuid: '8f2cf264-3bf5-4907-b203-d5c90a79b49e',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'RelationshipModel[]',
          body: [
            "return c.relationships.filter((r) => (r.kind === 'contains' || r.kind === 'containedBy' || r.kind === 'references') && r.name !== '');",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'a773a980-fe4c-43b6-99b3-7e656cf3ba31',
          name: 'classLevel',
          parameters: [
            new ParameterModel().init({
              uuid: '7fb2a518-ace7-46d6-9349-7157456f16ef',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'e827616b-d61c-42b2-8901-09d2140752e0',
              name: 'kind',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'RelationshipModel[]',
          body: [
            "const odd = c.relationships.filter((r) => r.kind !== 'generalization' && r.kind !== 'realization' && !this.ends(c).includes(r) && !(r.kind === 'instanceOf' || (r.kind === 'containedBy' && r.name === '')));",
            'const strange = this.ends(c).filter((r) => !/^\\w+$/.test(r.name));',
            "if (odd.length > 0 || strange.length > 0) throw new Error(`M2ThingClass: ${c.name} has a relationship the grammar cannot express: ${[...odd, ...strange].map((r) => `${r.kind} '${r.name}'`).join(', ')}`);",
            "if (c.isInterface && c.relationships.some((r) => r.kind === 'instanceOf' || (r.kind === 'containedBy' && r.name === ''))) throw new Error(`M2ThingClass: interface ${c.name} has a class-level relationship \u2014 the interface rule has no clause for it`);",
            "return c.relationships.filter((r) => r.kind === kind && (kind === 'instanceOf' || r.name === ''));",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'ea2216cc-a236-4883-a8ac-925ba7688002',
          name: 'endLine',
          parameters: [
            new ParameterModel().init({
              uuid: '6b1cdbfc-8659-43e3-9797-909eee8e6404',
              name: 'r',
              type: 'RelationshipModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const end = this.end(r);',
            "return `  ${end.isMany ? 'collection' : 'relationship'} ${end.name}${end.isOptional ? '?' : ''}: ${end.target} ${end.kind}${end.redefines === '' ? '' : ` redefines ${end.redefines}`}`;",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '1cd6a9a4-e0d4-4646-bc97-5bf561b6f5f3',
          name: 'methodLines',
          parameters: [
            new ParameterModel().init({
              uuid: 'a0139a4c-f23b-45ed-8fc0-375e02027259',
              name: 'm',
              type: 'MethodModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'caa6f063-ca80-4a03-b485-7f0a7c52e22a',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "const modifiers = `${m.isAbstract || c.isInterface ? 'abstract ' : ''}${m.isStatic ? 'static ' : ''}${m.visibility === 'public' ? '' : `${m.visibility} `}${m.isOverride ? 'override ' : ''}${m.isAsync ? 'async ' : ''}`;",
            'const signature = m.isGetter',
            '  ? `${modifiers}property ${m.name}${this.typeText(m.returnType)} get`',
            "  : `${modifiers}${m.name}${m.typeParameters.length === 0 ? '' : `<${m.typeParameters.join(', ')}>`}(${m.parameters.map((p) => this.parameterText(p)).join(', ')})${this.typeText(m.returnType)}`;",
            'if (m.isAbstract || c.isInterface) return [`  ${signature};`];',
            "return [`  ${signature} {`, ...m.body.map((l) => (l === '' ? '' : `    ${l}`)), '  }'];",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '3b4e8624-2536-4450-8f19-e191b8603506',
          name: 'parameterText',
          parameters: [
            new ParameterModel().init({
              uuid: '17a6e3c2-10a1-4ad9-b34b-d6a76f94628a',
              name: 'p',
              type: 'ParameterModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return `${p.isRest ? '...' : ''}${p.name}${p.isOptional ? '?' : ''}${this.typeText(p.type)}${p.defaultValue === '' ? '' : ` = ${p.defaultValue}`}`;",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '41414f97-32bf-42b1-ba3c-f79f25c8a90b',
          name: 'typeText',
          parameters: [
            new ParameterModel().init({
              uuid: '61367ce0-2a25-4423-963a-be774ac5410e',
              name: 'type',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return type === '' ? '' : `: ${type}`;",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '93c95546-495e-4705-a3b6-edb3cc1e3b52',
          name: 'declaring',
          parameters: [
            new ParameterModel().init({
              uuid: '39e5fce4-e4f9-46f0-a88b-d4bd5dfdb055',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'ClassModel',
          body: [
            'const found = this.declared.get(name);',
            "if (found === undefined) throw new Error(`M2ThingClass: '${name}' is declared by no catalogued class (or createExisting(catalog) was not asked) \u2014 a dependency is never guessed`);",
            'return found;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'efa4df4f-acdb-4d08-b5b9-58482c0cc867',
          name: 'packageName',
          parameters: [
            new ParameterModel().init({
              uuid: 'c9ac8658-c98d-4e42-9f4a-e500ee1f03ff',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const names = this.trail(c);',
            "const start = names.indexOf('Components') + 1;",
            "return names.slice(start, names.indexOf(this.layoutOf().packageName, start) + 1).join('.');",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '6408e726-b54f-470b-b501-ea0b4df4c61f',
          name: 'versionOf',
          parameters: [
            new ParameterModel().init({
              uuid: '739cd760-de06-4209-976d-6de64bd0498b',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const names = this.trail(c);',
            "return names[names.indexOf('src') - 1] ?? '';",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'd66693d0-def0-41a7-9a98-a9040c8fd50a',
          name: 'trail',
          parameters: [
            new ParameterModel().init({
              uuid: 'cfbe8cf7-7bdc-484f-a2a0-a8111948f99e',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'const known = this.trails.get(c.name);',
            'if (known !== undefined) return known;',
            'const names = this.layoutOf().classFolder(c.name, this.directory).breadcrumb.map((f) => f.name);',
            'this.trails.set(c.name, names);',
            'return names;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '27779628-fb1f-4942-87b6-2b02f84dc3d2',
          name: 'layoutOf',
          returnType: 'M1Layout',
          body: [
            "if (this.home === undefined) throw new Error('M2ThingClass: no layout \u2014 qualified names are derived from it; within(layout) first');",
            'return this.home;',
          ],
          visibility: 'private',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '2bfa8cba-27e2-4e14-ab5a-b92f1e8e4416',
          name: 'extends M2ES2020Class',
          kind: 'generalization',
          source: '',
          target: 'M2ES2020Class',
          multiplicity: '1',
          redefines: '',
        }),
        // instanceOf: an M2 language class is an instance of M3Class (spec rule 2, INC 4b) — a MODEL fact, no source form
        new RelationshipModel().init({
          uuid: '6f2b8c1e-5d3a-4e9b-a7c4-2f1d8e6b9a03',
          name: 'instanceOf M3Class',
          kind: 'instanceOf',
          source: '',
          target: 'M3Class',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
}
