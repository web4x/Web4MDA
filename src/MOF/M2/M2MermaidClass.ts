import { AttributeModel } from '../../AttributeModel.js';
import { ClassModel } from '../../ClassModel.js';
import type { Init } from '../../Model.js';
import { MethodModel } from '../../MethodModel.js';
import { M2AbstractRelationship } from './M2AbstractRelationship.js';
import { M2ES2020Class } from './M2ES2020Class.js';
import { M3Class } from '../M3/M3Class.js';
import { M2MermaidAttribute } from './M2MermaidAttribute.js';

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
    if (c.isInterface) return this.interfaceSource(c);
    const lines = ['classDiagram', `  %% ${c.name} — M1 class ${c.uuid}`, `  class ${c.name}${c.typeParameters.length === 0 ? '' : `~${c.typeParameters.map((t) => t.split(' ')[0] ?? t).join(', ')}~`} {`];
    if (c.isAbstract) lines.push('    <<abstract>>');
    for (const a of c.attributes) lines.push(this.attributeLine(a));
    lines.push('    +constructor()');
    for (const r of this.ends(c)) lines.push(...this.relationshipMemberLines(this.end(r), c));
    for (const m of c.methods) lines.push(...this.methodLines(m, c));
    lines.push('  }');
    if (c.superclass !== '') lines.push(`  ${this.bare(c.superclass)} <|-- ${c.name}`);
    for (const i of c.interfaces) lines.push(`  ${this.bare(i)} <|.. ${c.name}`);
    return lines.join('\n') + '\n';
  }

  /** `<<interface>>` stereotype, no constructor. */
  protected interfaceSource(c: ClassModel): string {
    const lines = ['classDiagram', `  %% ${c.name} — M1 interface ${c.uuid}`, `  class ${c.name}${c.typeParameters.length === 0 ? '' : `~${c.typeParameters.join(', ')}~`} {`, '    <<interface>>'];
    for (const r of this.ends(c)) lines.push(...this.relationshipMemberLines(this.end(r), c));
    for (const m of c.methods) lines.push(...this.methodLines(m, c));
    lines.push('  }');
    if (c.superclass !== '') lines.push(`  ${this.bare(c.superclass)} <|-- ${c.name}`);
    return lines.join('\n') + '\n';
  }

  protected override defaults(): Init<ClassModel> {
    return {
      ...super.defaults(),
      name: 'M2MermaidClass',
      language: 'Mermaid',
    };
  }

  protected override attributeLine(a: AttributeModel): string {
    return `    ${M2MermaidAttribute.create(a).toSource()}`;
  }

  protected override relationshipMemberLines(end: M2AbstractRelationship, _c: ClassModel): string[] {
    return [`    +${end.isMany ? `List~${end.target}~` : end.target} ${end.name}`];
  }

  protected override methodLines(m: MethodModel, _c: ClassModel): string[] {
    const params = m.parameters.map((p) => p.name).join(', ');
    const signature = `${m.isGetter ? `${m.name}` : `${m.name}(${params})`}${m.isStatic ? '$' : ''}${m.isAbstract ? '*' : ''}`;
    return [`    ${m.visibility === 'private' ? '-' : m.visibility === 'protected' ? '#' : '+'}${signature} ${m.returnType}`];
  }
}
