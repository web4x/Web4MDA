import { AttributeModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/AttributeModel.class.js';
import { FieldModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/FieldModel.class.js';
import { ClassModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ClassModel.class.js';
import type { Init } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { MethodModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/MethodModel.class.js';
import { M2AbstractRelationship } from '../../../../../../M2AbstractRelationship/latest/src/thinglish.ts/EAM/layer2/M2AbstractRelationship.class.js';
import { M2ES2020Class } from '../../../../../../M2ES2020Class/latest/src/thinglish.ts/EAM/layer2/M2ES2020Class.class.js';
import { M3Class } from '../../../../../../../M3/M3Class/latest/src/thinglish.ts/EAM/layer2/M3Class.class.js';
import { M2MermaidAttribute } from '../../../../../../M2MermaidAttribute/latest/src/thinglish.ts/EAM/layer2/M2MermaidAttribute.class.js';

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

  override get isExecutable(): boolean {
    return false;
  }

  override sourceOf(c: ClassModel): string {
    if (c.isInterface) return this.interfaceSource(c);
    const lines = ['classDiagram', `  %% ${c.name} — M1 class ${c.uuid}`, `  class ${c.name}${c.typeParameters.length === 0 ? '' : `~${c.typeParameters.map((t) => t.split(' ')[0] ?? t).join(', ')}~`} {`];
    if (c.isAbstract) lines.push('    <<abstract>>');
    lines.push(...this.memberLines(c));
    lines.push('  }');
    if (c.superclass !== '') lines.push(`  ${this.bare(c.superclass)} <|-- ${c.name}`);
    for (const r of c.relationships.filter((x) => x.kind === 'nesting')) lines.push(`  ${this.bare(r.target)} .. ${c.name} : nested`);
    for (const i of c.interfaces) lines.push(`  ${this.bare(i)} <|.. ${c.name}`);
    return lines.join('\n') + '\n';
  }

  protected interfaceSource(c: ClassModel): string {
    const lines = ['classDiagram', `  %% ${c.name} — M1 interface ${c.uuid}`, `  class ${c.name}${c.typeParameters.length === 0 ? '' : `~${c.typeParameters.map((t) => t.split(' ')[0] ?? t).join(', ')}~`} {`, '    <<interface>>'];
    lines.push(...this.memberLines(c));
    lines.push('  }');
    if (c.superclass !== '') lines.push(`  ${this.bare(c.superclass)} <|-- ${c.name}`);
    for (const r of c.relationships.filter((x) => x.kind === 'nesting')) lines.push(`  ${this.bare(r.target)} .. ${c.name} : nested`);
    return lines.join('\n') + '\n';
  }

  private memberLines(c: ClassModel): string[] {
    const ends = this.ends(c).map((r) => this.end(r));
    const lines = [];
    for (const a of c.attributes) lines.push(this.attributeLine(a));
    for (const g of c.methods.filter((m) => m.isGetter)) lines.push(...this.methodLines(g, c));
    for (const e of ends.filter((x) => !x.isMany)) lines.push(...this.relationshipMemberLines(e, c));
    for (const e of ends.filter((x) => x.isMany)) lines.push(...this.relationshipMemberLines(e, c));
    if (!c.isInterface) lines.push('    +constructor()');
    for (const m of c.methods.filter((x) => !x.isGetter)) lines.push(...this.methodLines(m, c));
    return lines;
  }

  protected override defaults(): Init<ClassModel> {
    return {
      ...super.defaults(),
      name: 'M2MermaidClass',
      language: 'Mermaid',
      namespace: '',
    };
  }

  protected override attributeLine(a: FieldModel): string {
    return `    ${new M2MermaidAttribute().init(a).toSource()}`;
  }

  protected override relationshipMemberLines(end: M2AbstractRelationship, _c: ClassModel): string[] {
    return [`    ${end.visibility === 'private' ? '-' : end.visibility === 'protected' ? '#' : '+'}${end.declaredType !== '' ? end.declaredType.replace(/[<>]/g, '~') : end.isMany ? `List~${end.target}~` : end.target} ${end.name}`];
  }

  protected override methodLines(m: MethodModel, _c: ClassModel): string[] {
    const params = m.parameters.map((p) => p.name).join(', ');
    const signature = `${m.isGetter ? `${m.name}` : `${m.name}(${params})`}${m.isStatic ? '$' : ''}${m.isAbstract ? '*' : ''}`;
    return [`    ${m.visibility === 'private' ? '-' : m.visibility === 'protected' ? '#' : '+'}${signature} ${m.returnType}`];
  }
}

M2MermaidClass.start();
