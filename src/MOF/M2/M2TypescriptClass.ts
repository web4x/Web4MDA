import { AttributeModel } from '../../AttributeModel.js';
import { ClassModel } from '../../ClassModel.js';
import type { Init } from '../../Model.js';
import { MethodModel } from '../../MethodModel.js';
import { ParameterModel } from '../../ParameterModel.js';
import { RelationshipModel } from '../../RelationshipModel.js';
import { M2AbstractRelationship } from './M2AbstractRelationship.js';
import { M2ES2020Class } from './M2ES2020Class.js';
import { M3Class } from '../M3/M3Class.js';
import { M2TypescriptAttribute } from './M2TypescriptAttribute.js';

/**
 * M2 — the TypeScript class concept: an ES2020 class plus types, visibility and `abstract`.
 * An instance of M3Class; the metaclass of this repository's concrete M1 classes.
 */
export class M2TypescriptClass extends M2ES2020Class {
  constructor() {
    super();
  }

  /** An instance of this M2 class, created by the M3 class of classes (M2 uses M3 to instantiate itself). */
  static override create(): M2TypescriptClass {
    return new M3Class().init().instantiate(M2TypescriptClass);
  }

  override get extension(): string {
    return 'ts';
  }

  /**
   * Reads ONE class declaration out of TypeScript source — the language reading its own syntax (mof.md
   * contract §5): name, abstract, type parameters, superclass (generics kept: `Container<Tree>`), interfaces.
   * Header only; bodies are the store's business. Returns an empty ClassModel (name '') when there is none.
   */
  parseDeclaration(source: string): ClassModel {
    const m = /^export (abstract )?class (\w+)(?:<([\w, =]+)>)?(?: extends ([\w<>, ]+?))?(?: implements ([\w<>, ]+))? \{$/m.exec(source);
    if (m === null) {
      return new ClassModel().init({
        name: '',
        level: '',
        language: '',
      });
    }
    const name = m[2] ?? '';
    const written = [...(m[4] === undefined ? [] : [[m[4], 'generalization'] as const]), ...(m[5] ?? '').split(',').map((x) => x.trim()).filter((x) => x !== '').map((x) => [x, 'realization'] as const)];
    const typeArguments: Record<string, string[]> = {};
    for (const [w] of written) {
      const bound = /^(\w+)<([\w, ]+)>$/.exec(w);
      if (bound !== null) typeArguments[bound[1] ?? ''] = (bound[2] ?? '').split(',').map((t) => t.trim());
    }
    return new ClassModel().init({
      name,
      level: '',
      language: 'TypeScript',
      isAbstract: m[1] !== undefined,
      typeParameters: (m[3] ?? '').split(',').map((t) => t.trim()).filter((t) => t !== ''),
      typeArguments,
      relationships: written.map(([w, kind]) => this.hierarchy(name, w.replace(/<.*>$/, ''), kind)),
    });
  }

  /** One hierarchy relationship of a read class: `extends X` or `implements X` (the binding lives in typeArguments). */
  private hierarchy(source: string, target: string, kind: 'generalization' | 'realization'): RelationshipModel {
    return new RelationshipModel().init({
      name: `${source} ${kind === 'generalization' ? 'extends' : 'implements'} ${target}`,
      kind,
      source,
      target,
      multiplicity: '1',
      redefines: '',
    });
  }

  protected override defaults(): Init<ClassModel> {
    return {
      ...super.defaults(),
      name: 'M2TypescriptClass',
      language: 'TypeScript',
    };
  }

  protected override classHeader(c: ClassModel): string {
    const abstract = c.isAbstract ? 'abstract ' : '';
    const implemented = c.interfaces.length === 0 ? '' : ` implements ${c.interfaces.join(', ')}`;
    const generic = c.typeParameters.length === 0 ? '' : `<${c.typeParameters.join(', ')}>`;
    return `export ${abstract}class ${c.name}${generic}${c.superclass === '' ? '' : ` extends ${c.superclass}`}${implemented} {`;
  }

  /** TypeScript keeps every import; a type-only one is written `import type { X } from './X.js';`. */
  protected override importLines(c: ClassModel): string[] {
    return c.imports.map((i) => (i.isTypeOnly ? this.importLine(i, c).replace(/^import \{/, 'import type {') : this.importLine(i, c)));
  }

  /** The type aliases a class owns, before its header: `export type Json<M> = …;` — TypeScript only (erased at build). */
  protected override typeAliasLines(c: ClassModel): string[] {
    const lines: string[] = [];
    for (const t of c.typeAliases) {
      const generic = t.typeParameters.length === 0 ? '' : `<${t.typeParameters.join(', ')}>`;
      lines.push(`export type ${t.name}${generic} = ${t.definition};`, '');
    }
    return lines;
  }

  /** TypeScript renders an abstract member as its signature: `abstract get a(): T;` */
  protected override renders(_m: MethodModel): boolean {
    return true;
  }

  protected override methodLines(m: MethodModel, c: ClassModel): string[] {
    if (!m.isAbstract) return super.methodLines(m, c);
    return [`  ${this.visibilityText(m)}abstract ${this.signature(m)};`];
  }

  /** `Tree | undefined` for at most one, `Tree[]` for many. */
  protected endType(end: M2AbstractRelationship): string {
    return end.isMany ? `${end.target}[]` : `${end.target} | undefined`;
  }

  /** In a class: a typed field, `parent: Tree | undefined = undefined;`. */
  protected override relationshipFieldLines(end: M2AbstractRelationship): string[] {
    return [`  ${end.redefines === '' ? '' : 'override '}${end.name}: ${this.endType(end)} = ${end.isMany ? '[]' : 'undefined'};`];
  }

  /** In an interface: `abstract get parent(): Tree | undefined;`. */
  protected override relationshipMemberLines(end: M2AbstractRelationship, _c: ClassModel): string[] {
    return ['', `  abstract get ${end.name}(): ${this.endType(end)};`];
  }

  /** TypeScript keeps a body line as written — type assertions included. */
  protected override bodyLine(line: string): string {
    return line;
  }

  protected override implementsReturnType(): string {
    return ': Array<typeof Interface>';
  }

  protected override overrideKeyword(c: ClassModel): string {
    return c.superclass === '' ? '' : 'override ';
  }

  protected override typeParametersReturnType(): string {
    return ': string[]';
  }

  protected override typeArgumentsReturnType(): string {
    return ': Record<string, Array<abstract new () => object>>';
  }

  protected override attributeLine(a: AttributeModel): string {
    return `  ${M2TypescriptAttribute.create(a).toSource()}`;
  }

  protected override parameterText(p: ParameterModel): string {
    return `${p.name}${p.isOptional ? '?' : ''}: ${p.type}${p.defaultValue === '' ? '' : ` = ${p.defaultValue}`}`;
  }

  protected override methodTypeParametersText(m: MethodModel): string {
    return m.typeParameters.length === 0 ? '' : `<${m.typeParameters.join(', ')}>`;
  }

  protected override returnTypeText(m: MethodModel): string {
    return m.returnType === '' ? '' : `: ${m.returnType}`;
  }

  protected override visibilityText(m: MethodModel): string {
    return m.visibility === 'public' ? '' : `${m.visibility} `;
  }

  protected override overrideText(m: MethodModel): string {
    return m.isOverride ? 'override ' : '';
  }
}
