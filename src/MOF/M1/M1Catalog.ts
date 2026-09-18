import { mkdirSync } from 'node:fs';
import { Model } from '../../Model.js';
import { AttributeModel } from '../../AttributeModel.js';
import { ClassModel } from '../../ClassModel.js';
import { M2ES2020Class } from '../M2/M2ES2020Class.js';
import { M2ThinglishClass } from '../M2/M2ThinglishClass.js';
import { M2ThinglishTypescriptClass } from '../M2/M2ThinglishTypescriptClass.js';
import { ImportModel } from '../../ImportModel.js';
import { M2MermaidClass } from '../M2/M2MermaidClass.js';
import { M2PlantUmlClass } from '../M2/M2PlantUmlClass.js';
import { M2TypescriptClass } from '../M2/M2TypescriptClass.js';
import { MethodModel } from '../../MethodModel.js';
import { ParameterModel } from '../../ParameterModel.js';
import { RelationshipModel } from '../../RelationshipModel.js';
import { TypeAliasModel } from '../../TypeAliasModel.js';
import { UcpComponent } from '../../UcpComponent.js';

/**
 * M1Catalog — the models of the classes that currently exist at M1 in this repository
 * (`src/Model.ts`, `src/TypedModel.ts`, `src/ItemModel.ts`, `src/Web4MDAModel.ts`, `src/Web4MDA.ts`).
 * No scenario store yet (Tron): the models — and their once-minted uuids — live here in code until then.
 * The catalog owns the knowledge "which M1 classes exist and what they look like";
 * the M2 classes create them from it. Gated against the files on disk in M1Catalog.test.ts.
 */
export class M1Catalog extends UcpComponent {
  constructor() {
    super();
  }

  /** The languages every M1 class is generated in. */
  languages(): M2ES2020Class[] {
    return [
      M2TypescriptClass.create(),
      M2ES2020Class.create(),
      M2ThinglishTypescriptClass.create(),
      M2ThinglishClass.create(),
      M2PlantUmlClass.create(),
      M2MermaidClass.create(),
    ];
  }

  /**
   * Generates every existing M1 class in every language under `<root>/<directory>/<Name>.<extension>`
   * (`gen/ts/…`, `gen/js/…`, `gen/thinglish.ts/…`, `gen/thinglish.js/…`, `gen/puml/…`, `gen/mmd/…`) plus each language's derived files
   * (`gen/svg/…` from PlantUML). Returns the written paths.
   */
  async generate(root = 'gen'): Promise<string[]> {
    const written: string[] = [];
    for (const language of this.languages()) {
      const dir = `${root}/${language.directory}`;
      mkdirSync(dir, { recursive: true });
      for (const m1 of language.createExisting(this)) {
        const path = m1.save(dir);
        if (path !== '') written.push(path);
        written.push(...(await language.derived(m1, root)));
      }
    }
    return written;
  }

  /** Constructor-of-the-process: `npm run generate` → writes gen/. No-op on import. */
  static start(argv: readonly string[] = globalThis.process?.argv ?? [], entry: string = import.meta.url): boolean {
    const main = argv[1];
    if (main === undefined || new URL(main, 'file:///').href !== entry) return false;
    void new M1Catalog()
      .init()
      .generate()
      .then((paths) => paths.forEach((p) => console.log(p)));
    return true;
  }

  /** All existing M1 classes, in dependency order. */
  classes(): ClassModel[] {
    return [
      this.interfaceClass(),
      this.unitClass(),
      this.treeClass(),
      this.containerClass(),
      this.modelClass(),
      this.typedModelClass(),
      this.itemModelClass(),
      this.displayableClass(),
      this.componentClass(),
      this.viewClass(),
      this.ucpUnitClass(),
      this.fileClass(),
      this.folderClass(),
      this.ucpComponentClass(),
      this.attributeModelClass(),
      this.parameterModelClass(),
      this.importModelClass(),
      this.methodModelClass(),
      this.relationshipModelClass(),
      this.typeAliasModelClass(),
      this.classModelClass(),
      this.fileModelClass(),
      this.defaultFileClass(),
      this.defaultFolderClass(),
      this.packageModelClass(),
      this.packageClass(),
      this.plantUmlServerModelClass(),
      this.plantUmlServerClass(),
      this.radicalOopGateClass(),
      this.web4MDAModelClass(),
      this.web4MDAClass(),
    ];
  }

  abstractClasses(): ClassModel[] {
    return this.classes().filter((c) => c.isAbstract);
  }

  concreteClasses(): ClassModel[] {
    return this.classes().filter((c) => !c.isAbstract && !c.isInterface);
  }

  /** The Thinglish interfaces among the M1 classes: abstract classes extending `Interface`. */
  interfaceClasses(): ClassModel[] {
    return this.classes().filter((c) => c.isInterface);
  }

  /** `src/Interface.ts` */
  interfaceClass(): ClassModel {
    const c = this.classModel('Interface', '15f9ac24-2e47-43f3-81be-b452a17a03ab');
    c.isAbstract = true;
    c.methods = [
      this.getter('implements', 'Array<typeof Interface>', [
        'return [];',
      ], { isStatic: true }),
      this.getter('typeArguments', 'Record<string, Array<abstract new () => object>>', [
        'return {};',
      ], { isStatic: true }),
    ];
    return c;
  }

  /** `src/Unit.ts` */
  unitClass(): ClassModel {
    const c = this.classModel('Unit', 'ba6a5ee2-f99c-4079-a41c-d32b13b0577b');
    c.isAbstract = true;
    c.isInterface = true;
    c.imports = [this.import('Interface')];
    c.relationships = [this.generalization('Interface')];
    c.methods = [
      this.getter('uuid', 'string', [], { isAbstract: true }),
    ];
    return c;
  }

  /** `src/Tree.ts` */
  treeClass(): ClassModel {
    const c = this.classModel('Tree', '9fa9afa2-dd64-40b5-bbff-c67ca12c3ef6');
    c.isAbstract = true;
    c.isInterface = true;
    c.imports = [this.import('Interface')];
    c.relationships = [this.generalization('Interface'), this.relationship('parent', 'Tree', '0..1', 'containedBy', 'Tree')];
    return c;
  }

  /** `src/Container.ts` */
  containerClass(): ClassModel {
    const c = this.classModel('Container', '0bed9d3a-ede7-44bd-8481-323d80b413dc');
    c.isAbstract = true;
    c.isInterface = true;
    c.typeParameters = ['T'];
    c.imports = [this.import('Tree')];
    c.relationships = [this.generalization('Tree'), this.collection('children', 'T', '0..n', 'contains', 'Container')];
    return c;
  }

  /** `src/Model.ts` */
  modelClass(): ClassModel {
    const c = this.classModel('Model', '30f7523f-19b1-4932-b1f5-43465707d6d3');
    c.isAbstract = true;
    c.imports = [this.import('Unit')];
    c.typeAliases = [this.typeAlias('Json', ['M'], '{ [K in keyof M as M[K] extends (...a: never[]) => unknown ? never : K]: M[K] }')];
    c.relationships = [this.generalization('Unit')];
    c.methods = [
      this.method('toJSON', [], 'Json<this>', [
        'return Object.fromEntries(Object.entries(this)) as Json<this>;',
      ]),
      this.method('init', [this.parameter('json', 'Json<this>', '')], 'this', [
        'Object.assign(this, json);',
        'return this;',
      ]),
    ];
    return c;
  }

  /** `src/TypedModel.ts` */
  typedModelClass(): ClassModel {
    const c = this.classModel('TypedModel', 'ece4cf5e-9f2d-4585-a861-79703f71161b');
    c.isAbstract = true;
    c.imports = [this.import('Model')];
    c.attributes = [
      this.attribute('uuid', 'string', 'public', 'crypto.randomUUID()'),
      this.attribute('name', '', 'public', "''"),
    ];
    c.relationships = [this.generalization('Model')];
    return c;
  }

  /** `src/ItemModel.ts` */
  itemModelClass(): ClassModel {
    const c = this.classModel('ItemModel', 'f14f1305-ad7f-4aee-a3d5-72acaaa8e7fb');
    c.isAbstract = true;
    c.imports = [this.import('TypedModel')];
    c.attributes = [
      this.attribute('displayName', '', 'public', "''"),
      this.attribute('icon', '', 'public', "''"),
      this.attribute('badge', '', 'public', "''"),
      this.attribute('description', '', 'public', "''"),
    ];
    c.relationships = [this.generalization('TypedModel')];
    return c;
  }

  /** `src/Displayable.ts` */
  displayableClass(): ClassModel {
    const c = this.classModel('Displayable', '58ef1bf3-87ea-4ea4-a63c-219958631dca');
    c.isAbstract = true;
    c.isInterface = true;
    c.imports = [this.import('Interface')];
    c.relationships = [this.generalization('Interface')];
    c.methods = [
      this.getter('name', 'string', [], { isAbstract: true }),
      this.getter('displayName', 'string', [], { isAbstract: true }),
      this.getter('icon', 'string', [], { isAbstract: true }),
      this.getter('badge', 'string', [], { isAbstract: true }),
      this.getter('description', 'string', [], { isAbstract: true }),
    ];
    return c;
  }

  /** `src/Component.ts` */
  componentClass(): ClassModel {
    const c = this.classModel('Component', '67f78c3d-5a14-4873-8d83-0ec891144c68');
    c.isAbstract = true;
    c.isInterface = true;
    c.imports = [this.import('Model'), this.import('Tree')];
    c.relationships = [this.generalization('Tree')];
    c.methods = [
      this.method('init', [this.parameter('model', 'Model', '')], 'this', [], { isAbstract: true }),
      this.getter('isInitialized', 'boolean', [], { isAbstract: true }),
    ];
    return c;
  }

  /** `src/View.ts` */
  viewClass(): ClassModel {
    const c = this.classModel('View', '1894c3b4-47c4-4642-9a4d-c9803cc90e4d');
    c.isAbstract = true;
    c.isInterface = true;
    c.imports = [this.import('Interface')];
    c.relationships = [this.generalization('Interface')];
    return c;
  }

  /** `src/UcpUnit.ts` */
  ucpUnitClass(): ClassModel {
    const c = this.classModel('UcpUnit', 'e994e082-88ea-4c95-8b53-3a149a8b1717');
    c.isAbstract = true;
    c.imports = [this.import('Interface'), this.import('Model'), this.import('Unit')];
    c.attributes = [
      this.attribute('model', 'Partial<Model>', 'protected', '{}'),
      this.attribute('initialized', '', 'private', 'false'),
    ];
    c.relationships = [this.realization('Unit')];
    c.methods = [
      this.getter('typeArguments', 'Record<string, Array<abstract new () => object>>', [
        'return {};',
      ], { isStatic: true }),
      this.method('init', [this.parameter('model', 'Partial<Model>', 'this.defaultModel()')], 'this', [
        'this.model = model;',
        'this.initialized = true;',
        'return this;',
      ]),
      this.getter('isInitialized', 'boolean', [
        'return this.initialized;',
      ]),
      this.getter('uuid', 'string', [
        "return this.model.uuid ?? '';",
      ]),
      this.getter('unit', 'Partial<Model>', [
        'return this.model;',
      ]),
      this.method('defaultModel', [], 'Partial<Model>', [
        'return {};',
      ], { visibility: 'protected' }),
    ];
    return c;
  }

  /** `src/File.ts` */
  fileClass(): ClassModel {
    const c = this.classModel('File', '7c6652dc-cbb2-4b2d-84e4-f3e0b10d655f');
    c.isAbstract = true;
    c.isInterface = true;
    c.imports = [this.import('Unit')];
    c.relationships = [this.generalization('Unit')];
    c.methods = [
      this.getter('path', 'string', [], { isAbstract: true }),
    ];
    return c;
  }

  /** `src/Folder.ts` */
  folderClass(): ClassModel {
    const c = this.classModel('Folder', '64e8e121-9b4b-4f2a-871a-07c3bdeecd9d');
    c.isAbstract = true;
    c.isInterface = true;
    c.typeArguments = { Container: ['File'] };
    c.imports = [this.import('Container'), this.import('File'), this.import('Interface'), this.import('Tree')];
    c.relationships = [this.generalization('File'), this.realization('Container'), this.relationship('parent', 'Tree', '0..1', 'containedBy', 'Folder'), this.collection('children', 'File', '0..n', 'contains', 'Folder')];
    return c;
  }

  /** `src/UcpComponent.ts` */
  ucpComponentClass(): ClassModel {
    const c = this.classModel('UcpComponent', '72a1afbe-8115-4f4c-ad1d-310a65646755');
    c.isAbstract = true;
    c.typeArguments = { Container: ['File'] };
    c.imports = [this.import('Component'), this.import('Displayable'), this.import('File'), this.import('FileModel'), this.import('Folder'), this.import('Interface'), this.import('ItemModel'), this.import('Tree'), this.import('TypedModel'), this.import('UcpUnit')];
    c.relationships = [this.generalization('UcpUnit'), this.realization('Displayable'), this.realization('Component'), this.realization('Folder'), this.relationship('parent', 'Tree', '0..1', 'containedBy', 'UcpComponent'), this.collection('children', 'File', '0..n', 'contains', 'UcpComponent')];
    c.methods = [
      this.getter('name', 'string', [
        "const name = this.model instanceof TypedModel ? this.model.name : '';",
        "return name === '' ? this.constructor.name : name;",
      ]),
      this.getter('displayName', 'string', [
        "const displayName = this.display('displayName');",
        "return displayName === '' ? this.name : displayName;",
      ]),
      this.getter('icon', 'string', [
        "return this.display('icon');",
      ]),
      this.getter('badge', 'string', [
        "return this.display('badge');",
      ]),
      this.getter('description', 'string', [
        "return this.display('description');",
      ]),
      this.getter('path', 'string', [
        "return this.model instanceof FileModel ? this.model.path : '';",
      ]),
      this.method('display', [this.parameter('field', "'displayName' | 'icon' | 'badge' | 'description'", '')], 'string', [
        "return this.model instanceof ItemModel ? this.model[field] : '';",
      ], { visibility: 'private' }),
    ];
    return c;
  }

  /** `src/AttributeModel.ts` */
  attributeModelClass(): ClassModel {
    const c = this.classModel('AttributeModel', 'b122b02a-d7f9-4797-87b2-1e451da882a2');
    c.imports = [this.import('ItemModel')];
    c.attributes = [
      this.attribute('type', '', 'public', "''"),
      this.attribute('visibility', "'public' | 'protected' | 'private'", 'public', "'public'"),
      this.attribute('initializer', '', 'public', "''"),
      this.attribute('isOverride', '', 'public', 'false'),
    ];
    c.relationships = [this.generalization('ItemModel')];
    return c;
  }

  /** `src/ParameterModel.ts` */
  parameterModelClass(): ClassModel {
    const c = this.classModel('ParameterModel', 'dbbdd6f9-e429-4095-a8d6-1a86f42b49c3');
    c.imports = [this.import('ItemModel')];
    c.attributes = [
      this.attribute('type', '', 'public', "''"),
      this.attribute('defaultValue', '', 'public', "''"),
      this.attribute('isOptional', '', 'public', 'false'),
    ];
    c.relationships = [this.generalization('ItemModel')];
    return c;
  }

  /** `src/ImportModel.ts` */
  importModelClass(): ClassModel {
    const c = this.classModel('ImportModel', 'f3653f34-2e41-4c3b-8ada-afafc75d4d36');
    c.imports = [this.import('ItemModel')];
    c.attributes = [
      this.attribute('from', '', 'public', "''"),
      this.attribute('isInterface', '', 'public', 'false'),
    ];
    c.relationships = [this.generalization('ItemModel')];
    return c;
  }

  /** `src/MethodModel.ts` */
  methodModelClass(): ClassModel {
    const c = this.classModel('MethodModel', '4d04bfd3-eeb8-4390-bd2b-06ecad155ecb');
    c.imports = [this.import('ItemModel'), this.import('ParameterModel')];
    c.attributes = [
      this.attribute('parameters', 'ParameterModel[]', 'public', '[]'),
      this.attribute('returnType', '', 'public', "''"),
      this.attribute('body', 'string[]', 'public', '[]'),
      this.attribute('visibility', "'public' | 'protected' | 'private'", 'public', "'public'"),
      this.attribute('isStatic', '', 'public', 'false'),
      this.attribute('isOverride', '', 'public', 'false'),
      this.attribute('isAbstract', '', 'public', 'false'),
      this.attribute('isAsync', '', 'public', 'false'),
      this.attribute('isGetter', '', 'public', 'false'),
    ];
    c.relationships = [this.generalization('ItemModel')];
    return c;
  }

  /** `src/RelationshipModel.ts` */
  relationshipModelClass(): ClassModel {
    const c = this.classModel('RelationshipModel', '2e178ab2-9874-4947-8497-9143fbda4f23');
    c.imports = [this.import('ItemModel')];
    c.attributes = [
      this.attribute('kind', "'contains' | 'containedBy' | 'references' | 'generalization' | 'realization' | ''", 'public', "''"),
      this.attribute('source', '', 'public', "''"),
      this.attribute('target', '', 'public', "''"),
      this.attribute('multiplicity', "'0..1' | '0..n' | '1' | '1..n' | ''", 'public', "''"),
      this.attribute('redefines', '', 'public', "''"),
    ];
    c.relationships = [this.generalization('ItemModel')];
    return c;
  }

  /** `src/TypeAliasModel.ts` */
  typeAliasModelClass(): ClassModel {
    const c = this.classModel('TypeAliasModel', 'ce1f445d-6fda-4769-8d62-e938fe4c678e');
    c.imports = [this.import('ItemModel')];
    c.attributes = [
      this.attribute('typeParameters', 'string[]', 'public', '[]'),
      this.attribute('definition', '', 'public', "''"),
    ];
    c.relationships = [this.generalization('ItemModel')];
    return c;
  }

  /** `src/ClassModel.ts` */
  classModelClass(): ClassModel {
    const c = this.classModel('ClassModel', '8aff3a77-8fb6-4be4-a1e4-d7bc25e3017d');
    c.imports = [this.import('ItemModel'), this.import('AttributeModel'), this.import('ImportModel'), this.import('MethodModel'), this.import('RelationshipModel'), this.import('TypeAliasModel')];
    c.attributes = [
      this.attribute('level', "'M1' | 'M2' | 'M3' | ''", 'public', "''"),
      this.attribute('language', '', 'public', "''"),
      this.attribute('isAbstract', '', 'public', 'false'),
      this.attribute('isInterface', '', 'public', 'false'),
      this.attribute('isEntry', '', 'public', 'false'),
      this.attribute('typeParameters', 'string[]', 'public', '[]'),
      this.attribute('typeArguments', 'Record<string, string[]>', 'public', '{}'),
      this.attribute('imports', 'ImportModel[]', 'public', '[]'),
      this.attribute('attributes', 'AttributeModel[]', 'public', '[]'),
      this.attribute('methods', 'MethodModel[]', 'public', '[]'),
      this.attribute('relationships', 'RelationshipModel[]', 'public', '[]'),
      this.attribute('typeAliases', 'TypeAliasModel[]', 'public', '[]'),
    ];
    c.relationships = [this.generalization('ItemModel')];
    c.methods = [
      this.getter('superclass', 'string', [
        "const g = this.relationships.find((r) => r.kind === 'generalization');",
        "if (g === undefined) return '';",
        'return this.bound(g.target);',
      ]),
      this.getter('interfaces', 'string[]', [
        "return this.relationships.filter((r) => r.kind === 'realization').map((r) => this.bound(r.target));",
      ]),
      this.method('bound', [this.parameter('target', 'string', '')], 'string', [
        'const args = this.typeArguments[target];',
        'if (args === undefined) return target;',
        "return `${target}<${args.join(', ')}>`;",
      ], { visibility: 'private' }),
    ];
    return c;
  }

  /** `src/FileModel.ts` */
  fileModelClass(): ClassModel {
    const c = this.classModel('FileModel', '20d20b09-fc32-4519-96ad-89f59e84dce5');
    c.imports = [this.import('ItemModel')];
    c.attributes = [
      this.attribute('path', '', 'public', "''"),
    ];
    c.relationships = [this.generalization('ItemModel')];
    return c;
  }

  /** `src/DefaultFile.ts` */
  defaultFileClass(): ClassModel {
    const c = this.classModel('DefaultFile', '6b83f4f7-cfa2-44ec-b40b-2640e9ac16a2');
    c.imports = [this.import('File'), this.import('FileModel'), this.import('Interface'), this.import('Model'), this.import('UcpComponent')];
    c.relationships = [this.generalization('UcpComponent'), this.realization('File')];
    c.methods = [
      this.method('defaultModel', [], 'Model', [
        'return new FileModel();',
      ], { visibility: 'protected', isOverride: true }),
    ];
    return c;
  }

  /** `src/DefaultFolder.ts` */
  defaultFolderClass(): ClassModel {
    const c = this.classModel('DefaultFolder', '673a629c-a6c6-4ddb-bd34-110bf2c1333a');
    c.imports = [this.import('FileModel'), this.import('Folder'), this.import('Interface'), this.import('Model'), this.import('UcpComponent')];
    c.relationships = [this.generalization('UcpComponent'), this.realization('Folder')];
    c.methods = [
      this.method('defaultModel', [], 'Model', [
        'return new FileModel();',
      ], { visibility: 'protected', isOverride: true }),
    ];
    return c;
  }

  /** `src/PackageModel.ts` */
  packageModelClass(): ClassModel {
    const c = this.classModel('PackageModel', '9bd00242-8ff0-472a-8fc9-428fa57652d8');
    c.imports = [this.import('ItemModel')];
    c.relationships = [this.generalization('ItemModel')];
    return c;
  }

  /** `src/Package.ts` */
  packageClass(): ClassModel {
    const c = this.classModel('Package', '08fc43c4-9149-4351-a281-b95aa5fbf31b');
    c.typeArguments = { Container: ['UcpComponent'] };
    c.imports = [this.import('Container'), this.import('Interface'), this.import('Model'), this.import('PackageModel'), this.import('UcpComponent')];
    c.relationships = [this.generalization('UcpComponent'), this.realization('Container'), this.collection('children', 'UcpComponent', '0..n', 'contains', 'Package', 'children')];
    c.methods = [
      this.method('defaultModel', [], 'Model', [
        'return new PackageModel();',
      ], { visibility: 'protected', isOverride: true }),
    ];
    return c;
  }

  /** `src/PlantUmlServerModel.ts` */
  plantUmlServerModelClass(): ClassModel {
    const c = this.classModel('PlantUmlServerModel', 'd6712228-0e19-43df-b868-88b08594ced2');
    c.imports = [this.import('ItemModel')];
    c.attributes = [
      this.attribute('url', '', 'public', "globalThis.process?.env['PLANTUML_SERVER'] ?? 'http://localhost:8089'"),
    ];
    c.relationships = [this.generalization('ItemModel')];
    return c;
  }

  /** `src/PlantUmlServer.ts` */
  plantUmlServerClass(): ClassModel {
    const c = this.classModel('PlantUmlServer', '303848e9-8a4b-4e13-89f4-9a542f38bbd6');
    c.imports = [this.import('Model'), this.import('PlantUmlServerModel'), this.import('UcpComponent')];
    c.attributes = [
      this.attribute('alphabet', '', 'private', "'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'"),
    ];
    c.relationships = [this.generalization('UcpComponent')];
    c.methods = [
      this.getter('url', 'string', [
        "return this.model instanceof PlantUmlServerModel ? this.model.url : '';",
      ]),
      this.method('encode', [this.parameter('source', 'string', '')], 'Promise<string>', [
        'const bytes = await this.deflate(new TextEncoder().encode(source));',
        "let out = '';",
        'for (let i = 0; i < bytes.length; i += 3) {',
        '  const b1 = bytes[i] ?? 0;',
        '  const b2 = bytes[i + 1] ?? 0;',
        '  const b3 = bytes[i + 2] ?? 0;',
        '  out += this.char(b1 >> 2) + this.char(((b1 & 0x3) << 4) | (b2 >> 4)) + this.char(((b2 & 0xf) << 2) | (b3 >> 6)) + this.char(b3 & 0x3f);',
        '}',
        'return out;',
      ], { isAsync: true }),
      this.method('svgUrl', [this.parameter('source', 'string', '')], 'Promise<string>', [
        'return `${this.url}/svg/${await this.encode(source)}`;',
      ], { isAsync: true }),
      this.method('isReachable', [], 'Promise<boolean>', [
        'try {',
        "  const res = await fetch(await this.svgUrl('@startuml\\nclass Probe\\n@enduml'));",
        '  return res.ok;',
        '} catch {',
        '  return false;',
        '}',
      ], { isAsync: true }),
      this.method('svg', [this.parameter('source', 'string', '')], 'Promise<string>', [
        'const res = await fetch(await this.svgUrl(source));',
        'if (!res.ok) throw new Error(`PlantUML server ${this.url} answered ${res.status}`);',
        'return res.text();',
      ], { isAsync: true }),
      this.method('deflate', [this.parameter('bytes', 'Uint8Array<ArrayBuffer>', '')], 'Promise<Uint8Array>', [
        "const compressed = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));",
        'return new Uint8Array(await new Response(compressed).arrayBuffer());',
      ], { visibility: 'private', isAsync: true }),
      this.method('char', [this.parameter('n', 'number', '')], 'string', [
        'return this.alphabet.charAt(n & 0x3f);',
      ], { visibility: 'private' }),
      this.method('defaultModel', [], 'Model', [
        'return new PlantUmlServerModel();',
      ], { visibility: 'protected', isOverride: true }),
    ];
    return c;
  }

  /** `src/RadicalOopGate.ts` */
  radicalOopGateClass(): ClassModel {
    const c = this.classModel('RadicalOopGate', '8c23ef7a-99c9-486f-9464-a5a44070abd0');
    c.imports = [this.import('UcpComponent')];
    c.relationships = [this.generalization('UcpComponent')];
    c.methods = [
      this.method('check', [this.parameter('ctor', 'new () => { init(): unknown; isInitialized: boolean }', '')], 'string[]', [
        'const violations = [];',
        'if (ctor.length !== 0) violations.push(`${ctor.name}: constructor takes ${ctor.length} parameter(s), must take 0`);',
        'const instance = new ctor();',
        "const model = Reflect.get(instance, 'model');",
        "if (JSON.stringify(model) !== '{}') violations.push(`${ctor.name}: model before init() is ${JSON.stringify(model)}, must be {}`);",
        'if (instance.isInitialized) violations.push(`${ctor.name}: isInitialized is true before init()`);',
        'if (instance.init() !== instance) violations.push(`${ctor.name}: init() does not return this`);',
        'if (!instance.isInitialized) violations.push(`${ctor.name}: isInitialized is false after init()`);',
        'return violations;',
      ]),
    ];
    return c;
  }

  /** `src/Web4MDAModel.ts` */
  web4MDAModelClass(): ClassModel {
    const c = this.classModel('Web4MDAModel', 'dd2fc912-075e-4ef3-8d58-823c3e3379ef');
    c.imports = [this.import('ItemModel')];
    c.attributes = [
      this.overridingAttribute('displayName', "'Web4 MDA'"),
      this.overridingAttribute('icon', "'symbol-structure'"),
      this.overridingAttribute('badge', "'M1'"),
      this.overridingAttribute('description', "'Web4 Model-Driven Architecture'"),
      this.attribute('version', '', 'public', "'0.1.0'"),
    ];
    c.relationships = [this.generalization('ItemModel')];
    return c;
  }

  /** `src/Web4MDA.ts` */
  web4MDAClass(): ClassModel {
    const c = this.classModel('Web4MDA', '19420b3c-b5c5-46ea-b5e6-2d05dbd2d7e0');
    c.isEntry = true;
    c.imports = [this.import('DefaultFile'), this.import('DefaultFolder'), this.import('FileModel'), this.import('Model'), this.import('UcpComponent'), this.import('Web4MDAModel')];
    c.relationships = [this.generalization('UcpComponent')];
    c.methods = [
      this.method('describe', [], 'string', [
        "if (!(this.model instanceof Web4MDAModel)) return 'Web4MDA (uninitialized)';",
        'return `${this.name} v${this.model.version}`;',
      ]),
      this.method('sample', [], 'DefaultFolder', [
        'const folderModel = new FileModel();',
        "folderModel.uuid = '5b1c2e0a-7d3f-4c8e-9a61-2f0b7c4d8e13';",
        "folderModel.name = 'sample';",
        "folderModel.path = 'sample';",
        'const fileModel = new FileModel();',
        "fileModel.uuid = 'c9e4f7a2-1b6d-4e0f-8c35-7a2d9b1e6f04';",
        "fileModel.name = 'readme.md';",
        "fileModel.path = 'sample/readme.md';",
        'const folder = new DefaultFolder().init(folderModel);',
        'folder.children.push(new DefaultFile().init(fileModel));',
        'return folder;',
      ]),
      this.method('start', [this.parameter('argv', 'readonly string[]', 'globalThis.process?.argv ?? []'), this.parameter('entry', 'string', 'import.meta.url')], 'boolean', [
        'const main = argv[1];',
        "if (main === undefined || new URL(main, 'file:///').href !== entry) return false;",
        'console.log(new Web4MDA().init().describe());',
        'return true;',
      ], { isStatic: true }),
      this.method('defaultModel', [], 'Model', [
        'return new Web4MDAModel();',
      ], { visibility: 'protected', isOverride: true }),
    ];
    return c;
  }
  /** uuids are minted ONCE and kept here (no store yet); never re-minted for an existing name. */
  private classModel(name: string, uuid: string): ClassModel {
    const c = new ClassModel();
    c.uuid = uuid;
    c.name = name;
    c.level = 'M1';
    return c;
  }

  /** The names of the Thinglish interfaces (gated against `interfaceClasses()`): an import of one is filed apart by dialects that do so. */
  private readonly interfaceNames = ['Unit', 'Container', 'Displayable', 'Component', 'View', 'Tree', 'File', 'Folder'];

  /** One import of a sibling class: `import { X } from './X.js';` — knows whether X is an interface. */
  private import(name: string, from = `./${name}.js`): ImportModel {
    const i = new ImportModel();
    i.name = name;
    i.from = from;
    i.isInterface = this.interfaceNames.includes(name);
    return i;
  }

  /** A relationship end of an M1 class: `name: target multiplicity`, owned by `source`. */
  private relationship(
    name: string,
    target: string,
    multiplicity: RelationshipModel['multiplicity'],
    kind: RelationshipModel['kind'],
    source = '',
    redefines = '',
  ): RelationshipModel {
    const r = new RelationshipModel();
    r.name = name;
    r.source = source;
    r.target = target;
    r.multiplicity = multiplicity;
    r.kind = kind;
    r.redefines = redefines;
    return r;
  }

  /** A type alias the class owns in its file (erased at build): `export type <name><params> = <definition>;`. */
  private typeAlias(name: string, typeParameters: string[], definition: string): TypeAliasModel {
    const t = new TypeAliasModel();
    t.name = name;
    t.typeParameters = typeParameters;
    t.definition = definition;
    return t;
  }

  /** The class this one extends (Tron: the hierarchy is modelled): a `generalization` relationship to the class-unit `target`. */
  private generalization(target: string): RelationshipModel {
    const r = new RelationshipModel();
    r.name = `extends ${target}`;
    r.kind = 'generalization';
    r.target = target;
    r.multiplicity = '1';
    return r;
  }

  /** An interface this class implements: a `realization` relationship to the interface-unit `target`. */
  private realization(target: string): RelationshipModel {
    const r = new RelationshipModel();
    r.name = `implements ${target}`;
    r.kind = 'realization';
    r.target = target;
    r.multiplicity = '1';
    return r;
  }

  /** A collection: a relationship end to many (`0..n`, `1..n`); `redefines` names the inherited end it narrows. */
  private collection(name: string, target: string, multiplicity: '0..n' | '1..n', kind: RelationshipModel['kind'], source = '', redefines = ''): RelationshipModel {
    return this.relationship(name, target, multiplicity, kind, source, redefines);
  }

  private attribute(name: string, type: string, visibility: 'public' | 'protected' | 'private', initializer: string): AttributeModel {
    const a = new AttributeModel();
    a.name = name;
    a.type = type;
    a.visibility = visibility;
    a.initializer = initializer;
    return a;
  }

  private overridingAttribute(name: string, initializer: string): AttributeModel {
    const a = this.attribute(name, '', 'public', initializer);
    a.isOverride = true;
    return a;
  }

  private parameter(name: string, type: string, defaultValue: string): ParameterModel {
    const p = new ParameterModel();
    p.name = name;
    p.type = type;
    p.defaultValue = defaultValue;
    return p;
  }

  private method(
    name: string,
    parameters: ParameterModel[],
    returnType: string,
    body: string[],
    modifiers: { visibility?: 'protected' | 'private'; isStatic?: boolean; isOverride?: boolean; isAsync?: boolean; isAbstract?: boolean } = {},
  ): MethodModel {
    const m = new MethodModel();
    m.name = name;
    m.parameters = parameters;
    m.returnType = returnType;
    m.body = body;
    m.visibility = modifiers.visibility ?? 'public';
    m.isStatic = modifiers.isStatic === true;
    m.isOverride = modifiers.isOverride === true;
    m.isAsync = modifiers.isAsync === true;
    m.isAbstract = modifiers.isAbstract === true;
    return m;
  }

  private getter(name: string, returnType: string, body: string[], modifiers: { visibility?: 'protected' | 'private'; isStatic?: boolean; isOverride?: boolean; isAbstract?: boolean } = {}): MethodModel {
    const m = this.method(name, [], returnType, body, modifiers);
    m.isGetter = true;
    return m;
  }

}

M1Catalog.start();
