import { ItemModel } from './ItemModel.class.js';
import { AttributeModel } from './AttributeModel.class.js';
import { ImportModel } from './ImportModel.class.js';
import { MethodModel } from './MethodModel.class.js';
import { RelationshipModel } from './RelationshipModel.class.js';
import { TypeAliasModel } from './TypeAliasModel.class.js';

export class ClassModel extends ItemModel {
  level = '';
  language = '';
  namespace = '';
  isAbstract = false;
  isInterface = false;
  isEntry = false;
  typeParameters = [];
  typeArguments = {};
  imports = [];
  attributes = [];
  methods = [];
  relationships = [];
  typeAliases = [];
  constructor() {
    super();
  }

  get superclass() {
    const g = this.relationships.find((r) => r.kind === 'generalization');
    if (g === undefined) return '';
    return this.bound(g.target);
  }

  get interfaces() {
    return this.relationships.filter((r) => r.kind === 'realization').map((r) => this.bound(r.target));
  }

  get sourceUnit() {
    return `${this.namespace === '' ? '' : `${this.namespace.replace(/\./g, '/')}/`}${this.name}`;
  }

  bound(target) {
    const args = this.typeArguments[target];
    if (args === undefined) return target;
    return `${target}<${args.join(', ')}>`;
  }

  toDefinition(prefix) {
    const types = this.modelTypes().filter((t) => t !== 'ClassModel').sort();
    return [
      ...['ClassModel', ...types].map((t) => `import { ${t} } from '${prefix}${t}.js';`),
      '',
      '/**',
      ` * The model source of \`${this.name}\` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's \`model/\`.`,
      " * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).",
      ' */',
      `export class ${this.name}Definition {`,
      '  constructor() {}',
      '',
      '  get model(): ClassModel {',
      `    return ${this.toLiteral('    ')};`,
      '  }',
      '}',
      '',
    ].join('\n');
  }
}
