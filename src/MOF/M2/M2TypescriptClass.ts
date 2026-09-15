import { AttributeModel } from '../../AttributeModel.js';
import { ClassModel } from '../../ClassModel.js';
import { MethodModel } from '../../MethodModel.js';
import { ParameterModel } from '../../ParameterModel.js';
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

  protected override defaultModel(): ClassModel {
    const c = super.defaultModel();
    c.name = 'M2TypescriptClass';
    c.language = 'TypeScript';
    return c;
  }

  protected override classHeader(c: ClassModel): string {
    const abstract = c.isAbstract ? 'abstract ' : '';
    const implemented = c.interfaces.length === 0 ? '' : ` implements ${c.interfaces.join(', ')}`;
    return `export ${abstract}class ${c.name}${c.superclass === '' ? '' : ` extends ${c.superclass}`}${implemented} {`;
  }

  /** `export interface X { get a(): T; b(p: P): R; }` — members are signatures, no constructor, no bodies. */
  protected override interfaceSource(c: ClassModel): string {
    const lines: string[] = this.importLines(c);
    if (lines.length > 0) lines.push('');
    lines.push(`export interface ${c.name}${c.superclass === '' ? '' : ` extends ${c.superclass}`} {`);
    for (const m of c.methods) lines.push(`  ${this.signature(m)};`);
    lines.push('}');
    return lines.join('\n') + '\n';
  }

  /** TypeScript keeps `import type` lines (verbatimModuleSyntax). */
  protected override importLines(c: ClassModel): string[] {
    return [...c.imports];
  }

  protected override attributeLine(a: AttributeModel): string {
    return `  ${M2TypescriptAttribute.create(a).toSource()}`;
  }

  protected override parameterText(p: ParameterModel): string {
    return `${p.name}: ${p.type}${p.defaultValue === '' ? '' : ` = ${p.defaultValue}`}`;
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
