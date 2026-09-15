import { Model } from '../../Model.js';
import { AttributeModel } from '../../AttributeModel.js';
import { ClassModel } from '../../ClassModel.js';
import type { M1Catalog } from '../M1/M1Catalog.js';
import { M1Class } from '../M1/M1Class.js';
import { MethodModel } from '../../MethodModel.js';
import { ParameterModel } from '../../ParameterModel.js';
import { UcpComponent } from '../../UcpComponent.js';
import { M3Class } from '../M3/M3Class.js';
import { M2ES2020Attribute } from './M2ES2020Attribute.js';

/**
 * M2 — the ES2020 class concept: a metaclass whose instances are M1 classes rendered as
 * plain ECMAScript (no types, no visibility keywords, no `abstract`).
 * An instance of M3Class.
 */
export class M2ES2020Class extends UcpComponent {
  constructor() {
    super();
  }

  /** An instance of this M2 class, created by the M3 class of classes (M2 uses M3 to instantiate itself). */
  static create(): M2ES2020Class {
    return new M3Class().init().instantiate(M2ES2020Class);
  }

  get language(): ClassModel['language'] {
    return this.model instanceof ClassModel ? this.model.language : '';
  }

  /** The file extension of M1 classes in this language. */
  get extension(): string {
    return 'js';
  }

  /** The extension of ONE class's file; the language's extension unless a dialect distinguishes kinds. */
  extensionOf(_c: ClassModel): string {
    return this.extension;
  }

  /** The directory the language generates into (`gen/<directory>/`); the extension unless a dialect says otherwise. */
  get directory(): string {
    return this.extension;
  }

  /** Creates an M1 class (an instance of this metaclass) from its model. */
  create(classModel: ClassModel): M1Class {
    const m1 = new ClassModel();
    Object.assign(m1, classModel);
    m1.level = 'M1';
    m1.language = this.language;
    return new M1Class().init(m1, this);
  }

  /** Creates the classes that currently exist at M1 in this repository. */
  createExisting(catalog: M1Catalog): M1Class[] {
    return catalog.classes().map((c) => this.create(c));
  }

  /**
   * Files derived from an M1 class beyond its source (e.g. an SVG rendering), written under `root`.
   * Plain code languages derive nothing.
   */
  async derived(_m1: M1Class, _root: string): Promise<string[]> {
    return [];
  }

  /** Renders an M1 class model as source in this metaclass's language. */
  sourceOf(c: ClassModel): string {
    if (c.isInterface) return this.interfaceSource(c);
    const lines: string[] = this.importLines(c);
    if (lines.length > 0) lines.push('');
    lines.push(this.classHeader(c));
    for (const a of c.attributes) lines.push(this.attributeLine(a));
    lines.push(...this.constructorLines(c));
    for (const m of c.methods) {
      lines.push('');
      lines.push(...this.methodLines(m));
    }
    lines.push('}');
    if (c.isEntry) {
      lines.push('');
      lines.push(`${c.name}.start();`);
    }
    return lines.join('\n') + '\n';
  }

  protected override defaultModel(): ClassModel {
    const c = new ClassModel();
    c.name = 'M2ES2020Class';
    c.level = 'M2';
    c.language = 'ES2020';
    return c;
  }

  /** ES2020 has no interfaces: no artifact. A language with them overrides this. */
  protected interfaceSource(_c: ClassModel): string {
    return '';
  }

  /** ES2020 keeps only value imports; `import type` lines are TypeScript-only. */
  protected importLines(c: ClassModel): string[] {
    return c.imports.filter((l) => !l.startsWith('import type '));
  }

  protected classHeader(c: ClassModel): string {
    return `export class ${c.name}${c.superclass === '' ? '' : ` extends ${c.superclass}`} {`;
  }

  protected attributeLine(a: AttributeModel): string {
    return `  ${M2ES2020Attribute.create(a).toSource()}`;
  }

  protected constructorLines(c: ClassModel): string[] {
    return c.superclass === '' ? ['  constructor() {}'] : ['  constructor() {', '    super();', '  }'];
  }

  protected methodLines(m: MethodModel): string[] {
    const prefix = `${this.visibilityText(m)}${m.isStatic ? 'static ' : ''}${this.overrideText(m)}${m.isAsync ? 'async ' : ''}${m.isGetter ? 'get ' : ''}`;
    const params = m.parameters.map((p) => this.parameterText(p)).join(', ');
    return [`  ${prefix}${m.name}(${params})${this.returnTypeText(m)} {`, ...m.body.map((l) => `    ${l}`), '  }'];
  }

  protected parameterText(p: ParameterModel): string {
    return `${p.name}${p.defaultValue === '' ? '' : ` = ${p.defaultValue}`}`;
  }

  protected returnTypeText(_m: MethodModel): string {
    return '';
  }

  /** ES2020 has no visibility keywords; a language that has them overrides this. */
  protected visibilityText(_m: MethodModel): string {
    return '';
  }

  /** ES2020 has no `override`; a language that has it overrides this. */
  protected overrideText(_m: MethodModel): string {
    return '';
  }

  /** `name(params): ret` — the signature a method shows in a declaration. */
  protected signature(m: MethodModel): string {
    const params = m.parameters.map((p) => this.parameterText(p)).join(', ');
    return `${m.isGetter ? 'get ' : ''}${m.name}(${params})${this.returnTypeText(m)}`;
  }
}
