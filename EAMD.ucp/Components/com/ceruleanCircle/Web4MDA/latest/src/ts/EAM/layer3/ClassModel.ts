import { ItemModel } from './ItemModel.js';
import { AttributeModel } from './AttributeModel.js';
import { ImportModel } from './ImportModel.js';
import { MethodModel } from './MethodModel.js';
import { RelationshipModel } from './RelationshipModel.js';
import { TypeAliasModel } from './TypeAliasModel.js';

/**
 * The model of a class at any MOF level.
 * M3: the class of classes · M2: a language's class concept · M1: a concrete class of this repo.
 * `superclass` and `interfaces` are DERIVED from `relationships` (generalization / realization) — the hierarchy is
 * modelled, never a string. `language` is a plain string: languages are OBJECTS (each M2<Lang>Class owns its name), never an enum here — a new target edits no shared model (mof.md, wire-in contract).
 */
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

  /** The class this one extends — derived from its `generalization` relationship, bound (`Container<Unit>`); '' for a root. */
  get superclass(): string {
    const g = this.relationships.find((r) => r.kind === 'generalization');
    if (g === undefined) return '';
    return this.bound(g.target);
  }

  /** The interfaces this class implements — derived from its `realization` relationships, bound (`Container<File>`). */
  get interfaces(): string[] {
    return this.relationships.filter((r) => r.kind === 'realization').map((r) => this.bound(r.target));
  }

  /** Where this class's source unit is below `src/`, DERIVED from its namespace (`MOF.M3` → `MOF/M3/M3Class`) — never stored. */
  get sourceUnit(): string {
    return `${this.namespace === '' ? '' : `${this.namespace.replace(/\./g, '/')}/`}${this.name}`;
  }

  /** A target with the type arguments this class binds it to, as TypeScript writes it. */
  private bound(target: string): string {
    const args = this.typeArguments[target];
    if (args === undefined) return target;
    return `${target}<${args.join(', ')}>`;
  }

  /**
   * This class's model source, `model/<Name>Definition.ts` (spec 12 rule 4), as a PURE FUNCTION of the JSON state (plan
   * d729ecd I4, oopPO C1+C2): the header imports exactly the model types the literal constructs, ClassModel first; `prefix`
   * is the layout's walk from the Definition's folder to those types (M1Layout.definitionPrefix).
   */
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
