import { AttributeModel } from '../../../../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ClassModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { NodeJSFolder } from '../../../../../../../../DefaultFolder/latest/src/ts/EAM/layer2/NodeJSFolder.js';
import type { Init } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { M1Class } from '../../../../../../../M1/M1Class/latest/src/ts/EAM/layer2/M1Class.js';
import type { M1Layout } from '../../../../../../../M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';
import { MethodModel } from '../../../../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';
import { ModelUnit } from '../../../../../../../../latest/src/ts/EAM/layer3/ModelUnit.js';
import { UcpUnit } from '../../../../../../../../latest/src/ts/EAM/layer2/UcpUnit.js';
import { PlantUmlServer } from '../../../../../../../../PlantUmlServer/latest/src/ts/EAM/layer2/PlantUmlServer.js';
import { M2AbstractRelationship } from '../../../../../../M2AbstractRelationship/latest/src/ts/EAM/layer2/M2AbstractRelationship.js';
import { M2ES2020Class } from '../../../../../../M2ES2020Class/latest/src/ts/EAM/layer2/M2ES2020Class.js';
import { M3Class } from '../../../../../../../M3/M3Class/latest/src/ts/EAM/layer2/M3Class.js';
import { M2PlantUmlAttribute } from '../../../../../../M2PlantUmlAttribute/latest/src/ts/EAM/layer2/M2PlantUmlAttribute.js';

/**
 * M2 — the class as a PlantUML class diagram: one `.puml` per M1 class, and — derived through a
 * PlantUML server — its `.svg`. An instance of M3Class.
 */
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
    const lines = ['@startuml', `' ${c.name} — M1 ${c.isInterface ? 'interface' : 'class'} ${c.uuid}`, `${this.classHeader(c)} {`, ...this.bodyLines(c), '}', '@enduml'];
    return lines.join('\n') + '\n';
  }

  /**
   * ONE diagram of a whole class graph: every node (interface / abstract class / class, generics kept) and every
   * `extends` (`<|--`) and `implements` (`<|..`) edge — generated from the nodes, never drawn by hand.
   */
  graphSource(title: string, nodes: ClassModel[], edges: RelationshipModel[], placed: string[] = []): string {
    const lines = ['@startuml', `' ${title} — the class graph of the MODEL (M1Catalog), generated top-down, never from source`, `title ${title}: ${nodes.length} modelled classes, ${edges.length} edges`];
    for (const n of nodes) lines.push(`${this.nodeHeader(n)}${placed.includes(n.name) ? ' <<placed>>' : ''}`); // a PLACED unit: modelled, not catalogued
    for (const e of edges) lines.push(this.edgeLine(e, nodes));
    lines.push('@enduml');
    return lines.join('\n') + '\n';
  }

  /** One graph edge: `<|--` extends, `<|..` implements, `..>` «instanceOf»; a target the source BINDS shows its type arguments. */
  private edgeLine(e: RelationshipModel, nodes: ClassModel[]): string {
    const args = nodes.find((n) => n.name === e.source)?.typeArguments[this.bare(e.target)];
    const label = args === undefined || args.length === 0 ? '' : ` : <${args.join(', ')}>`;
    if (e.kind === 'instanceOf') return `${e.source} ..> ${this.bare(e.target)} : <<instanceOf>>`;
    return `${this.bare(e.target)} ${e.kind === 'realization' ? '<|..' : '<|--'} ${e.source}${label}`;
  }

  /**
   * ONE object diagram of M0 instances: each unit as `object "<name> : <Class>"` with its model's fields, each
   * containment link (an M0 relationship instance: source uuid → target uuid, named by the end) as `*--`.
   */
  /** The object-diagram alias of a unit: `o<1-based position>`. */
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

  /** The SVG rendering of an M1 class, in its layout Folder for `svg` (spec/eamd-ucp.md AC5 — the tree is the address). */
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

  /** A graph node: kind + name + bare type parameters (`abstract class UcpUnit<M>`), no extends/implements — those are the edges. */
  private nodeHeader(c: ClassModel): string {
    const kind = c.isInterface ? 'interface' : c.isAbstract ? 'abstract class' : 'class';
    const bare = c.typeParameters.map((t) => t.split(' ')[0] ?? t);
    return `${kind} ${c.name}${bare.length === 0 ? '' : `<${bare.join(', ')}>`}`;
  }

  /**
   * The box BODY — ONE renderer for every class AND interface box (plan 2026-10-13 ruling 3; Q2: all three headers, always):
   * `== Attributes ==` fields + containment ends, `== Properties ==` getters, `== Methods ==` the constructor (a class only) + methods.
   */
  private bodyLines(c: ClassModel): string[] {
    const lines = ['  == Attributes =='];
    for (const a of c.attributes) lines.push(this.attributeLine(a));
    for (const r of this.ends(c)) lines.push(...this.relationshipMemberLines(this.end(r), c));
    lines.push('  == Properties ==');
    for (const g of c.methods.filter((m) => m.isGetter)) lines.push(...this.methodLines(g, c));
    lines.push('  == Methods ==');
    if (!c.isInterface) lines.push('  +constructor()');
    for (const m of c.methods.filter((x) => !x.isGetter)) lines.push(...this.methodLines(m, c));
    return lines;
  }

  /** ONE box line per attribute: a multi-line initializer is folded (as the ends are) — never spilled as fake members (U2). */
  protected override attributeLine(a: AttributeModel): string {
    return `  ${new M2PlantUmlAttribute().init(a).toSource().replace(/\s*\n\s*/g, ' ')}`;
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
