import { AttributeModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/AttributeModel.class.js';
import { ClassModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ClassModel.class.js';
import { NodeJSFolder } from '../../../../../../../../DefaultFolder/latest/src/thinglish.ts/EAM/layer2/NodeJSFolder.class.js';
import type { Init } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { M1Class } from '../../../../../../../M1/M1Class/latest/src/thinglish.ts/EAM/layer2/M1Class.class.js';
import type { M1Layout } from '../../../../../../../M1/M1Layout/latest/src/thinglish.ts/EAM/layer2/M1Layout.class.js';
import { MethodModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/MethodModel.class.js';
import { RelationshipModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/RelationshipModel.class.js';
import { ModelUnit } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ModelUnit.class.js';
import { UcpUnit } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpUnit.class.js';
import { PlantUmlServer } from '../../../../../../../../PlantUmlServer/latest/src/thinglish.ts/EAM/layer2/PlantUmlServer.class.js';
import { M2AbstractRelationship } from '../../../../../../M2AbstractRelationship/latest/src/thinglish.ts/EAM/layer2/M2AbstractRelationship.class.js';
import { M2ES2020Class } from '../../../../../../M2ES2020Class/latest/src/thinglish.ts/EAM/layer2/M2ES2020Class.class.js';
import { M3Class } from '../../../../../../../M3/M3Class/latest/src/thinglish.ts/EAM/layer2/M3Class.class.js';
import { M2PlantUmlAttribute } from '../../../../../../M2PlantUmlAttribute/latest/src/thinglish.ts/EAM/layer2/M2PlantUmlAttribute.class.js';

export class M2PlantUmlClass extends M2ES2020Class {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2PlantUmlClass';
  }

  override get extension(): string {
    return 'puml';
  }

  override sourceOf(c: ClassModel): string {
    if (c.isInterface) return this.interfaceSource(c);
    const lines = ['@startuml', `' ${c.name} — M1 class ${c.uuid}`, `${this.classHeader(c)} {`];
    for (const a of c.attributes) lines.push(this.attributeLine(a));
    lines.push('  +constructor()');
    for (const r of this.ends(c)) lines.push(...this.relationshipMemberLines(this.end(r), c));
    for (const m of c.methods) lines.push(...this.methodLines(m, c));
    lines.push('}', '@enduml');
    return lines.join('\n') + '\n';
  }

  graphSource(title: string, nodes: ClassModel[], edges: RelationshipModel[], placed: string[] = []): string {
    const lines = ['@startuml', `' ${title} — the class graph of the MODEL (M1Catalog), generated top-down, never from source`, `title ${title}: ${nodes.length} modelled classes, ${edges.length} edges`];
    for (const n of nodes) lines.push(`${this.nodeHeader(n)}${placed.includes(n.name) ? ' <<placed>>' : ''}`); // a PLACED unit: modelled, not catalogued
    for (const e of edges) lines.push(this.edgeLine(e, nodes));
    lines.push('@enduml');
    return lines.join('\n') + '\n';
  }

  private edgeLine(e: RelationshipModel, nodes: ClassModel[]): string {
    const args = nodes.find((n) => n.name === e.source)?.typeArguments[this.bare(e.target)];
    const label = args === undefined || args.length === 0 ? '' : ` : <${args.join(', ')}>`;
    if (e.kind === 'instanceOf') return `${e.source} ..> ${this.bare(e.target)} : <<instanceOf>>`;
    return `${this.bare(e.target)} ${e.kind === 'realization' ? '<|..' : '<|--'} ${e.source}${label}`;
  }

  private alias(units: UcpUnit[], uuid: string): string {
    return `o${units.findIndex((u) => u.uuid === uuid) + 1}`;
  }

  objectSource(title: string, units: UcpUnit[], links: RelationshipModel[]): string {
    const lines = ['@startuml', `' ${title} — M0 instances created by Web4MDA, rendered from their units`, `title ${title}: ${units.length} objects, ${links.length} links`];
    for (const u of units) {
      lines.push(`object "${u.unit instanceof ModelUnit ? u.unit.name : ''} : ${u.constructor.name}" as ${this.alias(units, u.uuid)} {`);
      for (const [key, value] of Object.entries(u.unit)) if (typeof value === 'string' && value !== '') lines.push(`  ${key} = ${value}`);
      lines.push('}');
    }
    for (const l of links) lines.push(`${this.alias(units, l.source)} *-- ${this.alias(units, l.target)} : ${l.name}`);
    lines.push('@enduml');
    return lines.join('\n') + '\n';
  }

  override async derived(m1: M1Class, layout: M1Layout): Promise<string[]> {
    const folder = new NodeJSFolder().init({
      name: layout.classFolder(m1.name, 'svg').path,
    });
    await folder.create();
    const file = folder.file(`${m1.name}.svg`);
    await file.writeAtomic(await new PlantUmlServer().init().svg(m1.toSource()));
    return [file.path];
  }

  protected override defaults(): Init<ClassModel> {
    return {
      ...super.defaults(),
      name: 'M2PlantUmlClass',
      language: 'PlantUML',
      namespace: '',
    };
  }

  protected override classHeader(c: ClassModel): string {
    const kind = c.isInterface ? 'interface' : c.isAbstract ? 'abstract class' : 'class';
    const generic = c.typeParameters.length === 0 ? '' : `<${c.typeParameters.join(', ')}>`;
    const implemented = c.interfaces.length === 0 ? '' : ` implements ${c.interfaces.map((i) => this.bare(i)).join(', ')}`;
    return `${kind} ${c.name}${generic}${c.superclass === '' ? '' : ` extends ${this.bare(c.superclass)}`}${implemented}`;
  }

  private nodeHeader(c: ClassModel): string {
    const kind = c.isInterface ? 'interface' : c.isAbstract ? 'abstract class' : 'class';
    const bare = c.typeParameters.map((t) => t.split(' ')[0] ?? t);
    return `${kind} ${c.name}${bare.length === 0 ? '' : `<${bare.join(', ')}>`}`;
  }

  protected interfaceSource(c: ClassModel): string {
    const lines = ['@startuml', `' ${c.name} — M1 interface ${c.uuid}`, `${this.classHeader(c)} {`];
    for (const r of this.ends(c)) lines.push(...this.relationshipMemberLines(this.end(r), c));
    for (const m of c.methods) lines.push(...this.methodLines(m, c));
    lines.push('}', '@enduml');
    return lines.join('\n') + '\n';
  }

  protected override attributeLine(a: AttributeModel): string {
    return `  ${new M2PlantUmlAttribute().init(a).toSource()}`;
  }

  protected override relationshipMemberLines(end: M2AbstractRelationship, _c: ClassModel): string[] {
    return [`  +${end.name}: ${end.target} [${end.multiplicity}]${end.initializer === '' ? '' : ` = ${end.initializer.replace(/\s*\n\s*/g, ' ')}`}`];
  }

  protected override methodLines(m: MethodModel, _c: ClassModel): string[] {
    const modifier = `${m.isStatic ? '{static} ' : ''}${m.isAbstract ? '{abstract} ' : ''}`;
    const params = m.parameters.map((p) => (p.type === '' ? p.name : `${p.name}: ${p.type}`)).join(', ');
    const generic = m.typeParameters.length === 0 ? '' : `<${m.typeParameters.join(', ')}>`;
    const signature = m.isGetter ? `${m.name}` : `${m.name}${generic}(${params})`;
    return [`  ${m.visibility === 'private' ? '-' : m.visibility === 'protected' ? '#' : '+'}${modifier}${signature}: ${m.returnType}`];
  }
}

M2PlantUmlClass.start();
