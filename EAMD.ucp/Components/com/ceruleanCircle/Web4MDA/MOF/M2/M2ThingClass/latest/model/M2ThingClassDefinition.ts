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
      uuid: '2ac8ee08-390d-47bd-870e-119933f4afb5',
      name: 'M2ThingClass',
      level: 'M2',
      language: '',
      namespace: 'MOF.M2',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: 'f03d2c57-ea28-49cf-8a8f-884c6e393ac2',
          name: 'AttributeModel',
          declaredBy: 'AttributeModel',
        }),
        new ImportModel().init({
          uuid: '91bab69e-cdba-4048-9f9e-e6275a35c5c9',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: '282847a6-8aa5-4a3b-a9db-2a8854fd9d11',
          name: 'ImportModel',
          declaredBy: 'ImportModel',
        }),
        new ImportModel().init({
          uuid: 'c975153e-c412-4e40-8f55-1601722065d0',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '3b3d8650-7d4d-4727-bfcb-2a60ca644bc0',
          name: 'M1Catalog',
          declaredBy: 'M1Catalog',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: 'fa930118-39dc-4edf-9775-87699db788a7',
          name: 'M1Class',
          declaredBy: 'M1Class',
        }),
        new ImportModel().init({
          uuid: 'b2cf5b81-1956-4e6a-bd76-70194e3b90bc',
          name: 'M1Layout',
          declaredBy: 'M1Layout',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: 'eec43bed-4826-404b-931d-c5dceb8b1a71',
          name: 'MethodModel',
          declaredBy: 'MethodModel',
        }),
        new ImportModel().init({
          uuid: '06c3df68-84f1-4d09-8094-02c22e527152',
          name: 'ParameterModel',
          declaredBy: 'ParameterModel',
        }),
        new ImportModel().init({
          uuid: 'a3619a75-8fcd-4317-b803-8c1e853e89f4',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
        }),
        new ImportModel().init({
          uuid: '9035b736-22ba-4d0e-9bd0-2bc3e06867e0',
          name: 'NodeJSFolder',
          declaredBy: 'NodeJSFolder',
        }),
        new ImportModel().init({
          uuid: '8600934e-b513-40f8-bac5-ef2b8a8a472c',
          name: 'M3Class',
          declaredBy: 'M3Class',
        }),
        new ImportModel().init({
          uuid: 'cb804432-6653-418c-a160-17ee162b68dd',
          name: 'M2ES2020Class',
          declaredBy: 'M2ES2020Class',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: 'e05480eb-0dc8-4174-81f3-cbc31df12944',
          name: 'home',
          type: 'M1Layout | undefined',
          visibility: 'private',
          initializer: 'undefined',
        }),
        new AttributeModel().init({
          uuid: 'e61543f1-1765-46da-944c-9628ef1b02eb',
          name: 'declared',
          type: 'Map<string, ClassModel>',
          visibility: 'private',
          initializer: 'new Map()',
        }),
        new AttributeModel().init({
          uuid: '82f00254-cc49-4379-b419-51261be9f1af',
          name: 'trails',
          type: 'Map<string, string[]>',
          visibility: 'private',
          initializer: 'new Map()',
        }),
        new AttributeModel().init({
          uuid: '721b20b7-e233-45c0-91fd-dfe01a6a401c',
          name: 'models',
          type: 'Set<string>',
          visibility: 'private',
          initializer: 'new Set()',
        }),
        new AttributeModel().init({
          uuid: '1e73a583-108b-485b-9b24-5bfe99a5a622',
          name: 'inlined',
          type: 'Map<string, ClassModel>',
          visibility: 'private',
          initializer: 'new Map()',
        }),
        new AttributeModel().init({
          uuid: 'ae7780a1-1bd9-4f68-b278-97d077cf72f3',
          name: 'hosts',
          type: 'Map<string, string>',
          visibility: 'private',
          initializer: 'new Map()',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'e4883978-537d-4bef-a20a-479422aaef34',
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
          uuid: '3f5bfe1c-0711-4dcb-a83b-53e92d5937f8',
          name: 'extensionOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'db580e01-f5e7-4d5c-a4dd-7e3940e803f1',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return this.isInterfaceLike(c) ? 'interface.thing' : 'class.thing';",
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'aac760b0-e136-4ce4-a406-36ce1069d0c8',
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
          uuid: '73735962-da36-4636-b069-5f71e169feb8',
          name: 'within',
          parameters: [
            new ParameterModel().init({
              uuid: '3676adbf-b2af-47c0-b06a-75a4c5c81166',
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
          uuid: '04ff6903-a504-4d3d-ab12-60fe01cf5536',
          name: 'createExisting',
          parameters: [
            new ParameterModel().init({
              uuid: 'c0c0a2c9-714f-4d36-b927-113b309c84ee',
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
            'this.plan(classes);',
            'return classes.map((c) => this.create(c));',
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'b7381489-4de4-410c-8b90-f49ded9a2eba',
          name: 'plan',
          parameters: [
            new ParameterModel().init({
              uuid: '61216538-1d9e-4331-ae1e-aac83c1a8fb3',
              name: 'classes',
              type: 'ClassModel[]',
              defaultValue: '',
            }),
          ],
          returnType: 'void',
          body: [
            "this.models = new Set(classes.filter((c) => c.name === 'Model' || this.descends(c, 'Model')).map((c) => c.name));",
            'this.inlined = new Map();',
            'this.hosts = new Map();',
            'for (const name of this.models) {',
            '  const owners = classes.filter((c) => !this.models.has(c.name) && this.boundModels(c).includes(name));',
            '  const owner = owners[0];',
            '  const model = this.declared.get(name);',
            '  if (owners.length !== 1 || owner === undefined || model === undefined) continue;',
            '  const referred = classes.some((c) => c.name !== owner.name && c.name !== name && c.imports.some((i) => i.declaredBy === name));',
            '  const extended = classes.some((c) => this.bare(c.superclass) === name);',
            '  if (referred || extended) continue;',
            '  this.inlined.set(owner.name, model);',
            '  this.hosts.set(name, owner.name);',
            '}',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'a51ab43f-2b41-4b43-ad2e-dcf860c7272b',
          name: 'sourceOf',
          parameters: [
            new ParameterModel().init({
              uuid: '9d5e29ed-e975-4c3e-a159-0afa2f1e2a0e',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "if (this.hosts.has(c.name) || this.renamed(c.name) !== c.name) return '';",
            'return this.unitOf(c);',
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '84772a49-0124-4d82-adf8-2d792b6da043',
          name: 'derived',
          parameters: [
            new ParameterModel().init({
              uuid: '2b70a7ee-5153-438b-a5d3-286ab9b00347',
              name: 'm1',
              type: 'M1Class',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'c4bb65d8-c54d-4ca3-b82a-0dbfed913103',
              name: 'layout',
              type: 'M1Layout',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<string[]>',
          body: [
            'const c = m1.classModel;',
            'if (this.hosts.has(c.name) || this.renamed(c.name) === c.name) return [];',
            'const folder = new NodeJSFolder().init({',
            '  name: layout.classFolder(c.name, this.directory).path,',
            '});',
            'await folder.create();',
            'const file = folder.file(`${this.renamed(c.name)}.${this.extensionOf(c)}`);',
            'await file.writeAtomic(this.unitOf(c));',
            'return [file.path];',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'a9d5f75c-fec3-4bf3-8269-1f6ba91fa636',
          name: 'unitOf',
          parameters: [
            new ParameterModel().init({
              uuid: '8f77e0c2-dff8-492f-a38a-aee13e2e5aae',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const hosted = this.inlined.get(c.name);',
            'const imports = this.dependenciesOf(c, hosted);',
            'const lines = [`namespace ${this.namespaceOf(c)}`];',
            "if (imports.length > 0) lines.push('');",
            'for (const i of imports) lines.push(`dependency ${this.dependencyOf(c, i)}`);',
            "lines.push('', this.headerOf(c));",
            'const from = hosted === undefined ? [c] : [hosted, c];',
            'const methods = from.flatMap((k) => k.methods);',
            'const ends = from.flatMap((k) => this.ends(k));',
            'const groups = [',
            '  from.flatMap((k) => k.attributes).map((a) => [this.attributeLine(a)]),',
            '  methods.filter((m) => m.isGetter).map((m) => this.methodLines(m, c)),',
            '  ends.filter((r) => !this.end(r).isMany).map((r) => [this.endLine(r)]),',
            '  ends.filter((r) => this.end(r).isMany).map((r) => [this.endLine(r)]),',
            '  methods.filter((m) => !m.isGetter).map((m) => this.methodLines(m, c)),',
            '];',
            'let previous = 0; // a multi-line member (a block) is set apart by a blank line',
            'for (const group of groups) {',
            '  for (const member of group) {',
            "    if (previous > 1 || member.length > 1) lines.push('');",
            '    lines.push(...member);',
            '    previous = member.length;',
            '  }',
            '}',
            "lines.push('}');",
            "return lines.join('\\n') + '\\n';",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '68d60d17-fe8f-4933-b934-15a4bf94bb6e',
          name: 'dependenciesOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'aab01721-6119-428c-b94c-6a394fcf0209',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '37668ba6-50a3-4a52-8c53-761082b85729',
              name: 'hosted',
              type: 'ClassModel | undefined',
              defaultValue: '',
            }),
          ],
          returnType: 'ImportModel[]',
          body: [
            'const supers = this.supersOf(c);',
            'const own = [...c.imports, ...(hosted === undefined ? [] : hosted.imports)].filter((i) => !this.hosts.has(i.declaredBy) && i.declaredBy !== c.name);',
            "const shown = this.isInterfaceLike(c) ? own.filter((i) => i.declaredBy !== 'Interface' && !(this.rebased(c) && i.declaredBy === this.bare(c.superclass))) : own;",
            'const added = this.rebased(c)',
            '  ? supers.map((t) =>',
            '      new ImportModel().init({',
            '        name: t,',
            '        declaredBy: t,',
            '      }),',
            '    )',
            '  : [];',
            'const all = [...shown, ...added];',
            'return all.filter((i, k) => all.findIndex((j) => j.declaredBy === i.declaredBy) === k); // ONE dependency per declaring unit (D1: `{ Model }` + `type { Init }` are one unit)',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '12f4e67c-71ef-4575-bb06-48d96dd3efec',
          name: 'held',
          parameters: [
            new ParameterModel().init({
              uuid: 'bd8a557a-ef1a-481e-a03a-8c03cb6393bf',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "const carried = ['TypedModel.uuid']; // the presentation fields are RENDERED on ItemView now (ruling 6, spec v6 held table, oopTester D3)",
            'const hosted = this.inlined.get(c.name);',
            'const from = hosted === undefined ? [c] : [hosted, c];',
            'return [...carried, ...from.flatMap((k) => k.typeAliases.map((t) => `TypeAliasModel ${t.name}`)), ...from.flatMap((k) => k.imports.filter((i) => i.isTypeOnly).map((i) => `ImportModel.isTypeOnly ${i.name}`))];',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '3fba1f09-e18a-4587-a4bc-f2434ff2c588',
          name: 'translated',
          parameters: [
            new ParameterModel().init({
              uuid: 'feec501b-6997-4bdc-b000-e3857ecdef9d',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'const bindings = Object.entries(c.typeArguments).flatMap(([k, v]) => v.filter((t) => this.models.has(t)).map((t) => `binding ${k}<${t}>`));',
            "const marker = this.isInterfaceLike(c) && [c.superclass, ...c.interfaces].some((t) => this.bare(t) === 'Interface') ? ['marker Interface'] : [];",
            "return [...(c.isEntry ? ['isEntry'] : []), ...(this.isInterfaceLike(c) && c.isAbstract ? ['isAbstract'] : []), ...bindings, ...marker, ...(this.hosts.has(c.name) ? [`inlined into ${this.hosts.get(c.name) ?? ''}`] : [])];",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '7cf6549f-27dc-4a30-ae66-9a59652d0b64',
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
          uuid: '3bf00e45-6059-43f0-9143-c5ea401e1995',
          name: 'namespaceOf',
          parameters: [
            new ParameterModel().init({
              uuid: '0baf54f6-3af2-4550-b0cc-a61d56469ff4',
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
          uuid: '6656ada9-bc92-4f86-9a00-c92cd92622a6',
          name: 'dependencyOf',
          parameters: [
            new ParameterModel().init({
              uuid: '0ce0400d-9ef8-460f-8c37-42b528dcae07',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'bd79b4b8-c130-42a3-96c6-78fad881bfac',
              name: 'i',
              type: 'ImportModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const declaring = this.declaring(i.declaredBy);',
            'return `${this.namespaceOf(declaring)}.${this.renamed(i.declaredBy)}.${this.versionOf(declaring)}`;',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'f4341bc6-52de-4242-a6e6-d615d781c966',
          name: 'headerOf',
          parameters: [
            new ParameterModel().init({
              uuid: '2fb55595-02d8-4f77-971a-096c53da225a',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "const params = c.typeParameters.length === 0 ? '' : `<${c.typeParameters.join(', ')}>`;",
            'if (this.isInterfaceLike(c)) {',
            "  this.classLevel(c, 'instanceOf'); // the interface rule has no class-level clause: any such fact is a named error, never dropped",
            "  return `interface ${this.renamed(c.name)}${params}${this.listed(' extends ', this.supersOf(c))} {`;",
            '}',
            "const modifiers = c.isAbstract ? 'abstract ' : ''; // no `entry` (ruling 1): isEntry is a translation fact",
            "const extended = c.superclass === '' ? '' : ` extends ${this.unbound(c.superclass)}`;",
            "const implemented = this.listed(' implements ', [...c.interfaces.map((i) => this.unbound(i)), ...this.implementedModels(c)]);",
            "const container = this.levelTargets(c, 'containedBy').map((t) => ` containedBy ${t}`).join('');",
            "const metaclasses = this.levelTargets(c, 'instanceOf');",
            "const instanceOf = metaclasses.length === 0 ? '' : ` instanceOf ${metaclasses.join(', ')}`;",
            'return `${modifiers}class ${c.name}${params}${extended}${implemented}${container}${instanceOf} {`;',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'f08eab49-0791-4f5c-b622-c31ba06fa219',
          name: 'levelTargets',
          parameters: [
            new ParameterModel().init({
              uuid: '1c5dd48c-07ab-4579-941c-476b353b6d24',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '41847d78-e244-402e-b016-6b4a2bc4372d',
              name: 'kind',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'const hosted = this.inlined.get(c.name);',
            'const targets = [...this.classLevel(c, kind), ...(hosted === undefined ? [] : this.classLevel(hosted, kind))].map((r) => r.target);',
            'return targets.filter((t, k) => targets.indexOf(t) === k);',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'd2360c3b-5125-4a26-ad3d-4d202dbb3db8',
          name: 'isInterfaceLike',
          parameters: [
            new ParameterModel().init({
              uuid: '3c0f8747-11d7-4dc0-9806-dfebe897516a',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            'return c.isInterface || (this.models.has(c.name) && !this.hosts.has(c.name));',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'fae1b4c4-a9f6-4727-a46d-e8cbed5be5f9',
          name: 'renamed',
          parameters: [
            new ParameterModel().init({
              uuid: '9cfc137e-246e-407d-ac8a-3716cd61b0d6',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return name === 'ItemModel' ? 'ItemView' : name;",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '6de80280-edc5-4894-a26b-495b662bf73d',
          name: 'rebased',
          parameters: [
            new ParameterModel().init({
              uuid: '550da427-9ee5-4e83-810e-cd704c6b4465',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            'return this.renamed(c.name) !== c.name;',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'edc95702-03c4-476d-b1e7-1205d2145774',
          name: 'supersOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'a59c17d5-afb9-4d19-bb36-e72f8dbff90e',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'if (!this.isInterfaceLike(c)) return [];',
            "if (this.rebased(c)) return ['View', 'Displayable'];",
            "return [...(c.superclass === '' ? [] : [c.superclass]), ...c.interfaces].filter((t) => this.bare(t) !== 'Interface').map((t) => this.renamed(t));",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '4f01c3bd-621e-4f58-a107-e2f292e29461',
          name: 'implementedModels',
          parameters: [
            new ParameterModel().init({
              uuid: '3819b5ff-c518-415d-a924-0fe1500b63ab',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'const bound = this.boundModels(c).filter((n) => !this.hosts.has(n)).map((n) => this.renamed(n));',
            'const hosted = this.inlined.get(c.name);',
            "const base = hosted === undefined ? '' : this.bare(hosted.superclass);",
            "return base === '' || bound.includes(this.renamed(base)) ? bound : [...bound, this.renamed(base)];",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'e14bc458-7c14-4931-92a8-142531207871',
          name: 'unbound',
          parameters: [
            new ParameterModel().init({
              uuid: 'c103db5a-9afb-4bb9-a476-2e252f4c62dd',
              name: 'type',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const m = /^(\\w+)<(.+)>$/.exec(type);',
            'if (m === null) return type;',
            "const args = (m[2] ?? '').split(',').map((a) => a.trim());",
            'return args.every((a) => this.models.has(a)) ? (m[1] ?? type) : type;',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '49d4d048-616e-4960-95d8-5dcce8547622',
          name: 'boundModels',
          parameters: [
            new ParameterModel().init({
              uuid: '1bfc5c36-3f09-4311-a00d-ee9d5c868e58',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'return Object.values(c.typeArguments).flatMap((v) => v.filter((t) => this.models.has(t)));',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '75c8cc0a-8276-43f7-b172-2a3a2db3e27a',
          name: 'listed',
          parameters: [
            new ParameterModel().init({
              uuid: 'fbebb691-8972-45d3-a3b1-de31b0c682cc',
              name: 'keyword',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '48453f68-ac74-481a-bc90-2503dbcd9857',
              name: 'types',
              type: 'string[]',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return types.length === 0 ? '' : `${keyword}${types.join(', ')}`;",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '312de1ec-6e8a-41d7-bd6f-87fe1637688a',
          name: 'descends',
          parameters: [
            new ParameterModel().init({
              uuid: 'd7f91fb8-98d6-4461-b7c5-b8944b7a5a05',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'ad854105-5312-468e-a2e5-e1ff61c3e42b',
              name: 'ancestor',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            'let k = this.declared.get(this.bare(c.superclass));',
            'for (let depth = 0; k !== undefined && depth < 64; depth += 1) {',
            '  if (k.name === ancestor) return true;',
            '  k = this.declared.get(this.bare(k.superclass));',
            '}',
            'return false;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'b8611c56-60ab-4119-a506-574c6359976d',
          name: 'attributeLine',
          parameters: [
            new ParameterModel().init({
              uuid: 'e1a566ed-5008-4656-8dce-597e076df4a3',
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
          uuid: '641e1c73-4cd7-4649-8002-a850651bea7f',
          name: 'ends',
          parameters: [
            new ParameterModel().init({
              uuid: '2821f0c6-53ef-43f4-8751-768550aa7b2a',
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
          uuid: '2e1e2571-a019-4164-9fc0-3507561a7fea',
          name: 'classLevel',
          parameters: [
            new ParameterModel().init({
              uuid: 'b9c60968-b070-45e8-a90f-e1dae32d2312',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'ae93b94e-2e98-4b9a-870b-4c5b5cb04175',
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
          uuid: '90f68ed5-2b48-492c-a244-629cbac2940f',
          name: 'endLine',
          parameters: [
            new ParameterModel().init({
              uuid: 'a4ed3cc3-2f5f-4c36-966f-181afc835283',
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
          uuid: 'abaab34c-5068-4b19-bc33-77e4bf617f9a',
          name: 'methodLines',
          parameters: [
            new ParameterModel().init({
              uuid: '29494601-9b00-48a0-9ce2-0a4524e5c1e3',
              name: 'm',
              type: 'MethodModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '3628ada8-7837-4750-a941-8664edb9a67c',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "const modifiers = `${m.isAbstract && !this.isInterfaceLike(c) ? 'abstract ' : ''}${m.isStatic ? 'static ' : ''}${m.visibility === 'public' ? '' : `${m.visibility} `}${m.isOverride ? 'override ' : ''}${m.isAsync ? 'async ' : ''}`;",
            'const signature = m.isGetter',
            '  ? `${modifiers}property ${m.name}${this.typeText(m.returnType)} get`',
            "  : `${modifiers}${m.name}${m.typeParameters.length === 0 ? '' : `<${m.typeParameters.join(', ')}>`}(${m.parameters.map((p) => this.parameterText(p)).join(', ')})${this.typeText(m.returnType)}`;",
            'if (m.isAbstract || (this.isInterfaceLike(c) && m.body.length === 0)) return [`  ${signature};`];',
            "return [`  ${signature} {`, ...m.body.map((l) => (l === '' ? '' : `    ${l}`)), '  }'];",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '22a6581d-800a-4818-84a5-763b23ec4f6b',
          name: 'parameterText',
          parameters: [
            new ParameterModel().init({
              uuid: '8831f56a-2620-4810-957a-8e97cb949cb0',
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
          uuid: 'b198157e-d85b-461f-bb97-1938dabd6e5b',
          name: 'typeText',
          parameters: [
            new ParameterModel().init({
              uuid: '7200580a-e58c-4b63-b0c9-2c7328fc1507',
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
          uuid: 'a8ad65d9-6a9e-4441-9115-4f46d1eaf13f',
          name: 'declaring',
          parameters: [
            new ParameterModel().init({
              uuid: 'ce9d2327-fa6f-4a2b-90e7-f62014587df4',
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
          uuid: 'cae2458d-28c4-4207-b4d5-1224660fa1ef',
          name: 'packageName',
          parameters: [
            new ParameterModel().init({
              uuid: 'fcce672a-5f56-450b-8d82-5b59c46672f0',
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
          uuid: '46963672-9ec2-45e8-bcea-6df6aa54ea5b',
          name: 'versionOf',
          parameters: [
            new ParameterModel().init({
              uuid: '85227585-dde5-4a59-a7c4-143128438c13',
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
          uuid: '52e1e382-5430-4870-9813-92c043ecf6f7',
          name: 'trail',
          parameters: [
            new ParameterModel().init({
              uuid: '3fb0a0fb-a49c-4be6-9635-1f41cbbdd7dc',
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
          uuid: 'ca080df5-ac38-4aa1-a1df-82465edf1816',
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
          uuid: '937486b9-cd8d-4e15-9bed-45d611382c40',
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
