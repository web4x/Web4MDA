import { AttributeModel } from '../../../../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ClassModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import type { Init } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { MethodModel } from '../../../../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { M2AbstractRelationship } from '../../../../../../M2AbstractRelationship/latest/src/ts/EAM/layer2/M2AbstractRelationship.js';
import { M2ES2020Class } from '../../../../../../M2ES2020Class/latest/src/ts/EAM/layer2/M2ES2020Class.js';
import { M3Class } from '../../../../../../../M3/M3Class/latest/src/ts/EAM/layer2/M3Class.js';
import { M2MermaidAttribute } from '../../../../../../M2MermaidAttribute/latest/src/ts/EAM/layer2/M2MermaidAttribute.js';

/**
 * M2 — the class as a Mermaid `classDiagram`: one `.mmd` per M1 class (GitHub renders it natively).
 * An instance of M3Class.
 */
export class M2MermaidClass extends M2ES2020Class {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2MermaidClass';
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
    const lines = ['classDiagram', `  %% ${c.name} — M1 interface ${c.uuid}`, `  class ${c.name}${c.typeParameters.length === 0 ? '' : `~${c.typeParameters.map((t) => t.split(' ')[0] ?? t).join(', ')}~`} {`, '    <<interface>>'];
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
      namespace: '',
    };
  }

  protected override attributeLine(a: AttributeModel): string {
    return `    ${new M2MermaidAttribute().init(a).toSource()}`;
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

M2MermaidClass.start();
