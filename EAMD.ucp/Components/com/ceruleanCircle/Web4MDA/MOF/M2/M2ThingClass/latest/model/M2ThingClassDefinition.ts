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
      uuid: '20f74f61-2340-459f-bbf5-489d019310c5',
      name: 'M2ThingClass',
      level: 'M2',
      language: '',
      namespace: 'MOF.M2',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: '0dcc579c-32fe-4fff-852d-4504592fb59d',
          name: 'AttributeModel',
          declaredBy: 'AttributeModel',
        }),
        new ImportModel().init({
          uuid: '25a63e65-384e-455d-9694-2fd862f5d864',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: 'd193bbf7-98d4-4959-afda-3706e9833c27',
          name: 'ImportModel',
          declaredBy: 'ImportModel',
        }),
        new ImportModel().init({
          uuid: '92ab8728-0e11-4c25-acfa-c771ba90a140',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: 'af0c8785-aa7b-48ec-ba96-dd105281a132',
          name: 'M1Catalog',
          declaredBy: 'M1Catalog',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: 'e4b4c261-09fd-47ef-800f-db9d4c416836',
          name: 'M1Class',
          declaredBy: 'M1Class',
        }),
        new ImportModel().init({
          uuid: '994efe62-6345-4b1c-a8a3-44285224db87',
          name: 'M1Layout',
          declaredBy: 'M1Layout',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '499d4d82-8b10-4c18-9d63-0e41416020f2',
          name: 'MethodModel',
          declaredBy: 'MethodModel',
        }),
        new ImportModel().init({
          uuid: '81f32bc9-77cb-46a3-b984-9f96a5e036b2',
          name: 'ParameterModel',
          declaredBy: 'ParameterModel',
        }),
        new ImportModel().init({
          uuid: '61a18bcc-ece0-4927-b2d9-bc4eadb84f44',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
        }),
        new ImportModel().init({
          uuid: 'e3877176-8a7f-43f9-b54a-26879cbc49c3',
          name: 'NodeJSFolder',
          declaredBy: 'NodeJSFolder',
        }),
        new ImportModel().init({
          uuid: 'c0b8de6e-a1dd-4b65-af18-1d428ae37ffb',
          name: 'M3Class',
          declaredBy: 'M3Class',
        }),
        new ImportModel().init({
          uuid: 'abee720d-f60e-41bf-a948-87f236710619',
          name: 'M2ES2020Class',
          declaredBy: 'M2ES2020Class',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '1fe26f4e-413d-432e-bdba-41c3a9929d66',
          name: 'home',
          type: 'M1Layout | undefined',
          visibility: 'private',
          initializer: 'undefined',
        }),
        new AttributeModel().init({
          uuid: 'e28b6076-b136-4958-aa88-14e711ee469d',
          name: 'declared',
          type: 'Map<string, ClassModel>',
          visibility: 'private',
          initializer: 'new Map()',
        }),
        new AttributeModel().init({
          uuid: 'dd5bc74b-291a-42d6-ba9e-bf8a64faecd7',
          name: 'trails',
          type: 'Map<string, string[]>',
          visibility: 'private',
          initializer: 'new Map()',
        }),
        new AttributeModel().init({
          uuid: '3dbf6e91-c832-4778-bf33-3e6ed9b0bf42',
          name: 'classes',
          type: 'ClassModel[]',
          visibility: 'private',
          initializer: '[]',
        }),
        new AttributeModel().init({
          uuid: '7027e414-a51c-4318-8c30-df3936d44a76',
          name: 'models',
          type: 'Set<string>',
          visibility: 'private',
          initializer: 'new Set()',
        }),
        new AttributeModel().init({
          uuid: 'ffda007c-fa51-4289-835a-a101e52b3288',
          name: 'inlined',
          type: 'Map<string, ClassModel>',
          visibility: 'private',
          initializer: 'new Map()',
        }),
        new AttributeModel().init({
          uuid: 'b7f48b87-1004-4844-8df0-328cae9b91bf',
          name: 'hosts',
          type: 'Map<string, string>',
          visibility: 'private',
          initializer: 'new Map()',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'fcb07ab1-1de1-4341-9581-7403c51229ac',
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
          uuid: 'e15ad0f6-9d89-45d3-aa48-baaeede4aa62',
          name: 'extensionOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'beb66016-cb3a-42f3-a338-7ea141f6109b',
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
          uuid: '2fe481d2-deae-4597-910c-ca5b6ddd6ee2',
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
          uuid: '134dfc25-e729-42f5-8f6f-7cc74c0a83d0',
          name: 'within',
          parameters: [
            new ParameterModel().init({
              uuid: '32895cf5-114a-4549-97eb-c3dc8c6b41e3',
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
          uuid: '107e22e1-b395-4d4e-a24d-c682d78cd97e',
          name: 'createExisting',
          parameters: [
            new ParameterModel().init({
              uuid: 'b5cc1ac9-cadf-484d-8b07-10522003a4fd',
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
          uuid: '6289fe44-df5c-470a-aa69-9e73dcc6deef',
          name: 'plan',
          parameters: [
            new ParameterModel().init({
              uuid: '074faa8b-1041-4b26-925b-78e4cbf18296',
              name: 'classes',
              type: 'ClassModel[]',
              defaultValue: '',
            }),
          ],
          returnType: 'void',
          body: [
            'this.classes = classes;',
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
          uuid: 'cb03aa67-078d-4be4-a0f8-1aa04a235c7f',
          name: 'sourceOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'b2653b30-ddc7-4f21-8f59-66e56d640991',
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
          uuid: '4d34f157-fb22-41bc-ad07-eafb095d9411',
          name: 'derived',
          parameters: [
            new ParameterModel().init({
              uuid: 'ed468919-0053-4dd2-9e33-52d2bd573cb4',
              name: 'm1',
              type: 'M1Class',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '04c254d2-aab6-491b-85c4-6119fe85b045',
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
          uuid: '9916e9f0-b5c2-451b-8592-888ccf9443a3',
          name: 'unitOf',
          parameters: [
            new ParameterModel().init({
              uuid: '4bfb459f-04a2-4caa-a8c4-e3a83b1a15aa',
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
          uuid: '850dc41e-a14a-4dcb-844b-b46ed8abce34',
          name: 'dependenciesOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'ba68695d-ca6d-47fb-be25-1e4122b6f59b',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '28c34248-e470-4021-a4d4-03c6f039e5db',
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
            'return all.filter((i, k) => all.findIndex((j) => j.name === i.name && j.declaredBy === i.declaredBy) === k);',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'ffcb727b-d29d-4b86-8920-41ac7d18f705',
          name: 'held',
          parameters: [
            new ParameterModel().init({
              uuid: 'f1723d58-dd21-4a4a-95d3-3fc6ac11044d',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "const carried = ['TypedModel.uuid', 'ItemModel.displayName', 'ItemModel.icon', 'ItemModel.badge', 'ItemModel.description'];",
            'const hosted = this.inlined.get(c.name);',
            'const from = hosted === undefined ? [c] : [hosted, c];',
            'return [...carried, ...from.flatMap((k) => k.typeAliases.map((t) => `TypeAliasModel ${t.name}`)), ...from.flatMap((k) => k.imports.filter((i) => i.isTypeOnly).map((i) => `ImportModel.isTypeOnly ${i.name}`))];',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '506d5949-582e-47f4-b31d-f07ba5186871',
          name: 'translated',
          parameters: [
            new ParameterModel().init({
              uuid: '8702323a-9d21-4eb1-a0b7-dd725b67518f',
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
          uuid: 'b4ec4798-fd9f-44cc-8be9-65852c54c43f',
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
          uuid: '70407a79-7b2f-458d-85bb-262499bc10a8',
          name: 'namespaceOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'd7c1acb3-2cce-441d-a16a-82fc60d3bd9a',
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
          uuid: 'a04afefd-5be3-4df6-8699-667edc8b2d2a',
          name: 'dependencyOf',
          parameters: [
            new ParameterModel().init({
              uuid: '371ce371-a3ba-43b0-b580-887983fc236d',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '486d5b03-32a0-4240-ae63-58daf98f6af2',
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
          uuid: 'bc2267f0-c907-4572-aba1-fd2602bc0e97',
          name: 'headerOf',
          parameters: [
            new ParameterModel().init({
              uuid: '674e969d-bbb8-463e-8e6a-70aeedc7a7e5',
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
          uuid: 'f5867b32-6feb-467d-9bde-8626dc7cf2b5',
          name: 'levelTargets',
          parameters: [
            new ParameterModel().init({
              uuid: 'fe3813f7-b407-40e2-81de-a367d4e9a488',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '11ca523d-94d6-4d75-9ee3-cdf9e4a5118c',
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
          uuid: '28ab1d1b-2daa-43a5-a29a-b3afd7ea22da',
          name: 'isInterfaceLike',
          parameters: [
            new ParameterModel().init({
              uuid: 'b07137ba-7906-4880-9cfe-d514f8103367',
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
          uuid: 'f8dafa35-b294-4bee-bb7e-244b0bfce08a',
          name: 'renamed',
          parameters: [
            new ParameterModel().init({
              uuid: '883de3f5-e565-45bf-8349-2bbe6f79b6d6',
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
          uuid: 'a1b25468-923f-400a-b0de-be221096dd14',
          name: 'rebased',
          parameters: [
            new ParameterModel().init({
              uuid: 'ce7dddcf-ba5b-4251-badc-6c2a6c0fe03a',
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
          uuid: 'bcba295b-4b74-49a3-a5e7-a8afd18a95c7',
          name: 'supersOf',
          parameters: [
            new ParameterModel().init({
              uuid: '302a4de8-b10f-4644-be8a-5bc88beba6e9',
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
          uuid: '083622dc-0b75-4a1f-a8f4-90d92c804a57',
          name: 'implementedModels',
          parameters: [
            new ParameterModel().init({
              uuid: '9baac287-3dea-442a-8121-6d391d85d127',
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
            "const owned = base !== '' && this.classes.some((k) => !this.models.has(k.name) && this.boundModels(k).includes(base));",
            'return owned ? [...bound, this.renamed(base)] : bound;',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '845a1e8c-fc4d-4a7a-9455-17dde932326b',
          name: 'unbound',
          parameters: [
            new ParameterModel().init({
              uuid: '8a640fba-a25f-42fd-96c1-4394dea266e2',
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
          uuid: '1f992fb5-2dcd-4f54-b578-f8d846a99694',
          name: 'boundModels',
          parameters: [
            new ParameterModel().init({
              uuid: '77ceedb5-4a1d-49ed-8819-3f456a75e1a2',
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
          uuid: '05efad1e-05f9-4db6-b9fb-ac05d8c6237b',
          name: 'listed',
          parameters: [
            new ParameterModel().init({
              uuid: '05cb4ce8-0253-4698-8d66-e2f30b6fec2a',
              name: 'keyword',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'a6c20aa7-468f-4e03-b836-09fa632d35f6',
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
          uuid: '31b331c9-a636-4fa1-8aed-e9297ff20a66',
          name: 'descends',
          parameters: [
            new ParameterModel().init({
              uuid: 'a98e6366-7330-4e0f-8e28-379b561f663c',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '934083a5-3851-4058-8c75-5f8d60c4f217',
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
          uuid: '9c0b7254-8f2e-483f-8d64-19c7b1a95562',
          name: 'attributeLine',
          parameters: [
            new ParameterModel().init({
              uuid: 'cedfae0c-b7f6-40da-97e2-92cb191926cd',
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
          uuid: '65fcf72a-35d6-4009-90d2-5bf5f46d700c',
          name: 'ends',
          parameters: [
            new ParameterModel().init({
              uuid: '36cc07d4-7493-431f-83ea-4024ed6e4ea7',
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
          uuid: 'ec4638c2-6dbe-449c-9532-3fa960eaab9a',
          name: 'classLevel',
          parameters: [
            new ParameterModel().init({
              uuid: '89a811a3-2270-4e91-8e81-b4d27e752bdb',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '11926655-794f-4adb-bf12-1c4a18224d2c',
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
          uuid: 'c3d7bfcb-d2ae-40ca-b477-2631396603c2',
          name: 'endLine',
          parameters: [
            new ParameterModel().init({
              uuid: 'cf272f5c-a7f8-4a98-8d11-564ca011e480',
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
          uuid: '5a742c31-18ee-41d8-81ba-9bbd399d78a0',
          name: 'methodLines',
          parameters: [
            new ParameterModel().init({
              uuid: 'c87cdff8-a050-47ba-8ee3-8922ac8e2d1d',
              name: 'm',
              type: 'MethodModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '9f861699-5f15-47e0-b5b0-8b0c3ab13c5a',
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
          uuid: '0d458d33-5a84-4fb4-be77-edf05ba584ab',
          name: 'parameterText',
          parameters: [
            new ParameterModel().init({
              uuid: 'b88247af-ed44-481b-92aa-943d23bf6527',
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
          uuid: '07c998f7-9405-4c4f-bb24-57eb7c4bff33',
          name: 'typeText',
          parameters: [
            new ParameterModel().init({
              uuid: 'f45a774d-192f-47fa-a75e-8a05c5cbb1c4',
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
          uuid: '806bbc1b-1ac9-4689-894c-32ebd0afbf64',
          name: 'declaring',
          parameters: [
            new ParameterModel().init({
              uuid: '086cc640-79e4-4e13-a516-a5e04b50474f',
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
          uuid: '6daae7ee-70f9-49fa-9787-a11ebab6656f',
          name: 'packageName',
          parameters: [
            new ParameterModel().init({
              uuid: 'e20093be-19b7-4a64-b687-68c7a14ef064',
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
          uuid: '130097e3-f586-494e-bde5-be520aaabd06',
          name: 'versionOf',
          parameters: [
            new ParameterModel().init({
              uuid: '3c5b8344-c3cc-4a07-959b-d10911bce6a2',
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
          uuid: '456579cf-2af7-4d46-ac78-33c6c95208c4',
          name: 'trail',
          parameters: [
            new ParameterModel().init({
              uuid: 'c0c1eef2-33c1-44b0-a877-4dbde07efc3d',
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
          uuid: 'b34f3cfa-0583-471e-b336-94053994d1ac',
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
          uuid: '120f0389-dd29-4293-a6b9-f702180f0993',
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
