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
    return `export ${abstract}class ${c.name}${c.superclass === '' ? '' : ` extends ${c.superclass}`} {`;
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
    return m.visibility === 'private' ? 'private ' : '';
  }
}
