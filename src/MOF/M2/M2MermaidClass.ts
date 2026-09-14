import { AttributeModel } from '../AttributeModel.js';
import { ClassModel } from '../ClassModel.js';
import { MethodModel } from '../MethodModel.js';
import { M2ES2020Class } from './M2ES2020Class.js';
import { M3Class } from '../M3/M3Class.js';

/**
 * M2 — the class as a Mermaid `classDiagram`: one `.mmd` per M1 class (GitHub renders it natively).
 * An instance of M3Class.
 */
export class M2MermaidClass extends M2ES2020Class {
  constructor() {
    super();
  }

  /** An instance of this M2 class, created by the M3 class of classes (M2 uses M3 to instantiate itself). */
  static override create(): M2MermaidClass {
    return new M3Class().init().instantiate(M2MermaidClass);
  }

  override get extension(): string {
    return 'mmd';
  }

  override sourceOf(c: ClassModel): string {
    const lines = ['classDiagram', `  %% ${c.name} — M1 class ${c.uuid}`, `  class ${c.name} {`];
    if (c.isAbstract) lines.push('    <<abstract>>');
    for (const a of c.attributes) lines.push(this.attributeLine(a));
    lines.push('    +constructor()');
    for (const m of c.methods) lines.push(...this.methodLines(m));
    lines.push('  }');
    if (c.superclass !== '') lines.push(`  ${c.superclass} <|-- ${c.name}`);
    return lines.join('\n') + '\n';
  }

  protected override defaultModel(): ClassModel {
    const c = super.defaultModel();
    c.name = 'M2MermaidClass';
    c.language = 'Mermaid';
    return c;
  }

  protected override attributeLine(a: AttributeModel): string {
    const type = a.type === '' ? '' : `${a.type.replace(/[<>[\]]/g, '~')} `;
    return `    ${this.visibility(a.visibility)}${type}${a.name}`;
  }

  protected override methodLines(m: MethodModel): string[] {
    const params = m.parameters.map((p) => p.name).join(', ');
    const signature = m.isGetter ? `${m.name}` : `${m.name}(${params})${m.isStatic ? '$' : ''}`;
    return [`    +${signature} ${m.returnType}`];
  }

  private visibility(v: 'public' | 'private'): string {
    return v === 'private' ? '-' : '+';
  }
}
