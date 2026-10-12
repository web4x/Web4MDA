import { AttributeModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/AttributeModel.class.js';
import { ClassModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/ClassModel.class.js';
import { MethodModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/MethodModel.class.js';
import { M2AbstractRelationship } from '../../../../../../M2AbstractRelationship/latest/src/thinglish.js/EAM/layer2/M2AbstractRelationship.class.js';
import { M2ES2020Class } from '../../../../../../M2ES2020Class/latest/src/thinglish.js/EAM/layer2/M2ES2020Class.class.js';
import { M3Class } from '../../../../../../../M3/M3Class/latest/src/thinglish.js/EAM/layer2/M3Class.class.js';
import { M2MermaidAttribute } from '../../../../../../M2MermaidAttribute/latest/src/thinglish.js/EAM/layer2/M2MermaidAttribute.class.js';

export class M2MermaidClass extends M2ES2020Class {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2MermaidClass';
  }

  get extension() {
    return 'mmd';
  }

  sourceOf(c) {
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

  interfaceSource(c) {
    const lines = ['classDiagram', `  %% ${c.name} — M1 interface ${c.uuid}`, `  class ${c.name}${c.typeParameters.length === 0 ? '' : `~${c.typeParameters.map((t) => t.split(' ')[0] ?? t).join(', ')}~`} {`, '    <<interface>>'];
    for (const r of this.ends(c)) lines.push(...this.relationshipMemberLines(this.end(r), c));
    for (const m of c.methods) lines.push(...this.methodLines(m, c));
    lines.push('  }');
    if (c.superclass !== '') lines.push(`  ${this.bare(c.superclass)} <|-- ${c.name}`);
    return lines.join('\n') + '\n';
  }

  defaults() {
    return {
      ...super.defaults(),
      name: 'M2MermaidClass',
      language: 'Mermaid',
      namespace: '',
    };
  }

  attributeLine(a) {
    return `    ${new M2MermaidAttribute().init(a).toSource()}`;
  }

  relationshipMemberLines(end, _c) {
    return [`    +${end.isMany ? `List~${end.target}~` : end.target} ${end.name}`];
  }

  methodLines(m, _c) {
    const params = m.parameters.map((p) => p.name).join(', ');
    const signature = `${m.isGetter ? `${m.name}` : `${m.name}(${params})`}${m.isStatic ? '$' : ''}${m.isAbstract ? '*' : ''}`;
    return [`    ${m.visibility === 'private' ? '-' : m.visibility === 'protected' ? '#' : '+'}${signature} ${m.returnType}`];
  }
}

M2MermaidClass.start();
