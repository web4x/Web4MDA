import { Model } from '../../Model.js';
import { AttributeModel } from '../AttributeModel.js';
import { ClassModel } from '../ClassModel.js';
import { MethodModel } from '../MethodModel.js';
import { ParameterModel } from '../ParameterModel.js';

/**
 * M1Catalog — the models of the classes that currently exist at M1 in this repository
 * (`src/Model.ts`, `src/Web4MDAModel.ts`, `src/Web4MDA.ts`).
 * The catalog owns the knowledge "which M1 classes exist and what they look like";
 * the M2 classes create them from it. Gated against the files on disk in M1Catalog.test.ts.
 */
export class M1Catalog {
  private model: Model = {};
  private initialized = false;

  constructor() {}

  init(model: Model = new ClassModel()): this {
    this.model = model;
    this.initialized = true;
    return this;
  }

  get isInitialized(): boolean {
    return this.initialized;
  }

  /** All existing M1 classes, in dependency order. */
  classes(): ClassModel[] {
    return [this.modelClass(), this.web4MDAModelClass(), this.web4MDAClass()];
  }

  abstractClasses(): ClassModel[] {
    return this.classes().filter((c) => c.isAbstract);
  }

  concreteClasses(): ClassModel[] {
    return this.classes().filter((c) => !c.isAbstract);
  }

  /** `src/Model.ts` */
  modelClass(): ClassModel {
    const c = this.classModel('Model');
    c.isAbstract = true;
    return c;
  }

  /** `src/Web4MDAModel.ts` */
  web4MDAModelClass(): ClassModel {
    const c = this.classModel('Web4MDAModel');
    c.superclass = 'Model';
    c.imports = ["import { Model } from './Model.js';"];
    c.attributes = [this.attribute('name', '', 'public', "'Web4MDA'"), this.attribute('version', '', 'public', "'0.1.0'")];
    return c;
  }

  /** `src/Web4MDA.ts` */
  web4MDAClass(): ClassModel {
    const c = this.classModel('Web4MDA');
    c.isEntry = true;
    c.imports = [
      "import { pathToFileURL } from 'node:url';",
      "import { Model } from './Model.js';",
      "import { Web4MDAModel } from './Web4MDAModel.js';",
    ];
    c.attributes = [this.attribute('model', 'Model', 'private', '{}'), this.attribute('initialized', '', 'private', 'false')];
    c.methods = [
      this.method('init', [this.parameter('model', 'Model', 'new Web4MDAModel()')], 'this', [
        'this.model = model;',
        'this.initialized = true;',
        'return this;',
      ]),
      this.getter('isInitialized', 'boolean', ['return this.initialized;']),
      this.method('describe', [], 'string', [
        "if (!(this.model instanceof Web4MDAModel)) return 'Web4MDA (uninitialized)';",
        'return `${this.model.name} v${this.model.version}`;',
      ]),
      this.staticMethod(
        'start',
        [this.parameter('argv', 'readonly string[]', 'process.argv'), this.parameter('entry', 'string', 'import.meta.url')],
        'boolean',
        [
          'const main = argv[1];',
          'if (main === undefined || pathToFileURL(main).href !== entry) return false;',
          'console.log(new Web4MDA().init().describe());',
          'return true;',
        ],
      ),
    ];
    return c;
  }

  private classModel(name: string): ClassModel {
    const c = new ClassModel();
    c.name = name;
    c.level = 'M1';
    return c;
  }

  private attribute(name: string, type: string, visibility: 'public' | 'private', initializer: string): AttributeModel {
    const a = new AttributeModel();
    a.name = name;
    a.type = type;
    a.visibility = visibility;
    a.initializer = initializer;
    return a;
  }

  private parameter(name: string, type: string, defaultValue: string): ParameterModel {
    const p = new ParameterModel();
    p.name = name;
    p.type = type;
    p.defaultValue = defaultValue;
    return p;
  }

  private method(name: string, parameters: ParameterModel[], returnType: string, body: string[]): MethodModel {
    const m = new MethodModel();
    m.name = name;
    m.parameters = parameters;
    m.returnType = returnType;
    m.body = body;
    return m;
  }

  private getter(name: string, returnType: string, body: string[]): MethodModel {
    const m = this.method(name, [], returnType, body);
    m.isGetter = true;
    return m;
  }

  private staticMethod(name: string, parameters: ParameterModel[], returnType: string, body: string[]): MethodModel {
    const m = this.method(name, parameters, returnType, body);
    m.isStatic = true;
    return m;
  }
}
