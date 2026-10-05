import { ItemModel } from './ItemModel.class.js';
import { AttributeModel } from './AttributeModel.class.js';
import { ImportModel } from './ImportModel.class.js';
import { MethodModel } from './MethodModel.class.js';
import { RelationshipModel } from './RelationshipModel.class.js';
import { TypeAliasModel } from './TypeAliasModel.class.js';

export class ClassModel extends ItemModel {
  level: 'M1' | 'M2' | 'M3' | '' = '';
  language = '';
  namespace = '';
  isAbstract = false;
  isInterface = false;
  isEntry = false;
  typeParameters: string[] = [];
  typeArguments: Record<string, string[]> = {};
  imports: ImportModel[] = [];
  attributes: AttributeModel[] = [];
  methods: MethodModel[] = [];
  relationships: RelationshipModel[] = [];
  typeAliases: TypeAliasModel[] = [];
  constructor() {
    super();
  }

  get superclass(): string {
    const g = this.relationships.find((r) => r.kind === 'generalization');
    if (g === undefined) return '';
    return this.bound(g.target);
  }

  get interfaces(): string[] {
    return this.relationships.filter((r) => r.kind === 'realization').map((r) => this.bound(r.target));
  }

  get sourceUnit(): string {
    return `${this.namespace === '' ? '' : `${this.namespace.replace(/\./g, '/')}/`}${this.name}`;
  }

  private bound(target: string): string {
    const args = this.typeArguments[target];
    if (args === undefined) return target;
    return `${target}<${args.join(', ')}>`;
  }

  toDefinition(prefix: string): string {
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
