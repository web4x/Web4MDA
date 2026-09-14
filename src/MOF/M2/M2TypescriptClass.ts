import { AttributeModel } from '../AttributeModel.js';
import { ClassModel } from '../ClassModel.js';
import { MethodModel } from '../MethodModel.js';
import { ParameterModel } from '../ParameterModel.js';
import { M2ES2020Class } from './M2ES2020Class.js';

/**
 * M2 — the TypeScript class concept: an ES2020 class plus types, visibility and `abstract`.
 * An instance of M3Class; the metaclass of this repository's concrete M1 classes.
 */
export class M2TypescriptClass extends M2ES2020Class {
  constructor() {
    super();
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
    const visibility = a.visibility === 'public' ? '' : `${a.visibility} `;
    const override = a.isOverride ? 'override ' : '';
    const type = a.type === '' ? '' : `: ${a.type}`;
    return `  ${visibility}${override}${a.name}${type} = ${a.initializer};`;
  }

  protected override parameterText(p: ParameterModel): string {
    return `${p.name}: ${p.type}${p.defaultValue === '' ? '' : ` = ${p.defaultValue}`}`;
  }

  protected override returnTypeText(m: MethodModel): string {
    return m.returnType === '' ? '' : `: ${m.returnType}`;
  }
}
