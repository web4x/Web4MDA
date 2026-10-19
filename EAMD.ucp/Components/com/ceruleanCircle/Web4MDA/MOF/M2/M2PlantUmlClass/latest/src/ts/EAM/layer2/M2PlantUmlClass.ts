import { AttributeModel } from '../../../../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { FieldModel } from '../../../../../../../../latest/src/ts/EAM/layer3/FieldModel.js';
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

  /** A MODEL VIEW (no execution gate runs it): it shows the model and does not carry STATE (oopPO ruling 3). */
  override get isExecutable(): boolean {
    return false;
  }

  override sourceOf(c: ClassModel): string {
    const lines = ['@startuml', `' ${c.name} — M1 ${c.isInterface ? 'interface' : 'class'} ${c.uuid}`, `${this.classHeader(c)} {`, ...this.bodyLines(c), '}', ...this.relationshipLines([c]), '@enduml'];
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
    lines.push(...this.relationshipLines(nodes)); // spec/puml.md rule 3
    lines.push('@enduml');
    return lines.join('\n') + '\n';
  }

  /**
   * ONE component diagram (plan 2026-10-13 rulings 4-5, U3) from node sets computed by M1ComponentView: CENTRE = the component
   * boundary with its units grouped by layer; ABOVE = its inheritance tree (`-up-|>` / `.up.|>`); LEFT = the components it
   * depends on (`-left->`); RIGHT = the components depending on it (`<-right-`, from them to us); BELOW = its direct subclasses.
   * Every box is ONE renderer (boxLines → the U2 sections body); a node is declared once, its edges as many times as it is placed.
   */
  componentSource(centre: ClassModel, layers: Record<string, ClassModel[]>, above: ClassModel[], left: ClassModel[], right: ClassModel[], below: ClassModel[]): string {
    const units = Object.values(layers).flat();
    const lines = ['@startuml', `' ${centre.name}.component — the component diagram of the MODEL (M1ComponentView), generated, never parsed from source`, `title ${centre.name} component: ${units.length} units, ${above.length} above, ${left.length} left, ${right.length} right, ${below.length} below`];
    const declared = new Set(units.map((u) => u.name));
    lines.push(`package "${centre.name} component" {`); // CENTRE: the component boundary, its units grouped by layer (ruling 4)
    const stack = Object.entries(layers).sort(([a], [b]) => Number(b.replace(/\D/g, '')) - Number(a.replace(/\D/g, ''))); // spec/puml.md rule 5: layer 5 at the TOP, layer 1 at the BOTTOM
    for (const [layer, members] of stack) lines.push(`package "${layer}" as ${layer} {`, ...members.flatMap((u) => this.boxLines(u, '')), '}');
    lines.push('}');
    for (let i = 1; i < stack.length; i++) lines.push(`${stack[i - 1]?.[0] ?? ''} -[hidden]down- ${stack[i]?.[0] ?? ''}`); // rule 5: ONE layout-only link to the NEXT LOWER present layer (absent layers skipped, the chain unbroken)
    const depth = new Map(); // rule 5 (oopPO ruling 2026-10-14): the MODEL's layer of every boundary unit; a subclass in a HIGHER layer than its base gets a layout-neutral [norank] edge, so the stack wins and the arrow is still drawn
    for (const [layer, members] of stack) for (const u of members) depth.set(u.name, Number(layer.replace(/\D/g, '')));
    for (const n of above) if (!declared.has(n.name)) lines.push(...this.boxLines(n, ''));
    for (const n of above) declared.add(n.name);
    for (const n of [...left, ...right]) if (!declared.has(n.name)) lines.push(...this.boxLines(n, ' <<component>>'));
    for (const n of [...left, ...right]) declared.add(n.name);
    for (const n of below) if (!declared.has(n.name)) lines.push(...this.boxLines(n, ''));
    const tree = [centre, ...above]; // ABOVE: the modelled generalization / realization edges of the inheritance tree, pointing up
    for (const n of tree) for (const r of n.relationships) if ((r.kind === 'generalization' || r.kind === 'realization') && tree.some((t) => t.name === this.bare(r.target))) lines.push(`${n.name} ${depth.get(n.name) > depth.get(this.bare(r.target)) ? (r.kind === 'realization' ? '.[norank].|>' : '-[norank]-|>') : (r.kind === 'realization' ? '.up.|>' : '-up-|>')} ${this.bare(r.target)}`);
    for (const n of left) lines.push(`${centre.name} -left-> ${n.name} : uses`); // LEFT: the components we depend on (spec/puml.md rule 4)
    for (const n of right) lines.push(`${centre.name} <-right- ${n.name} : usedBy`); // RIGHT: the components depending on us (edge from them to us; rule 4)
    for (const n of below) lines.push(`${n.name} ${depth.get(n.name) > depth.get(centre.name) ? '-[norank]-|>' : '-up-|>'} ${centre.name}`); // BELOW: the direct subclasses, exactly one level
    lines.push(...this.relationshipLines([...new Map([...units, ...above, ...left, ...right, ...below].map((n) => [n.name, n])).values()])); // spec/puml.md rule 3: every box once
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
   * spec/puml.md rule 3: every relationship END of a shown node whose TARGET box is also shown, as a LINE — the role name and
   * multiplicity at the FAR end (`Source --> "parent 0..1" Target`); a containment (`contains`) or a `part` end (composition by value, spec/thinglish.md §6) as composition (`*--`).
   */
  private relationshipLines(nodes: ClassModel[]): string[] {
    const shown = new Set(nodes.map((n) => n.name));
    return nodes.flatMap((n) => [...this.ends(n).filter((r) => shown.has(this.bare(r.target))).map((r) => `${n.name} ${r.kind === 'contains' || r.kind === 'part' ? '*--' : '-->'} "${r.name} ${r.multiplicity}" ${this.bare(r.target)}`), ...n.relationships.filter((r) => r.kind === 'nesting' && shown.has(this.bare(r.target))).map((r) => `${this.bare(r.target)} +-[norank]- ${n.name}`)]);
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

  /** ONE box of a diagram node: the bare node header (+ a stereotype) and the U2 sections body (ruling 3). */
  private boxLines(c: ClassModel, stereotype: string): string[] {
    return [`${this.nodeHeader(c)}${stereotype} {`, ...this.bodyLines(c), '}']; // ONE box: the bare node header + the U2 sections body (ruling 3)
  }

  /**
   * The box BODY — ONE renderer for every class AND interface box (spec/puml.md rule 2: all five headers, in order, always):
   * `== Attributes ==` fields, `== Properties ==` getters, `== Relationships ==` 0..1 ends, `== Collections ==` 0..n ends, `== Methods ==` the constructor (a class only) + methods.
   */
  private bodyLines(c: ClassModel): string[] {
    const ends = this.ends(c).map((r) => this.end(r));
    const lines = ['  == Attributes =='];
    for (const a of c.attributes) lines.push(this.attributeLine(a));
    lines.push('  == Properties ==');
    for (const g of c.methods.filter((m) => m.isGetter)) lines.push(...this.methodLines(g, c));
    lines.push('  == Relationships ==');
    for (const e of ends.filter((x) => !x.isMany)) lines.push(...this.relationshipMemberLines(e, c));
    lines.push('  == Collections ==');
    for (const e of ends.filter((x) => x.isMany)) lines.push(...this.relationshipMemberLines(e, c));
    lines.push('  == Methods ==');
    if (!c.isInterface) lines.push('  +constructor()');
    for (const m of c.methods.filter((x) => !x.isGetter)) lines.push(...this.methodLines(m, c));
    return lines;
  }

  /** ONE box line per attribute: `name: Type` only (spec/puml.md rule 1). */
  protected override attributeLine(a: FieldModel): string {
    return `  ${new M2PlantUmlAttribute().init(a).toSource()}`; // spec/puml.md rule 1: no initializer, so nothing to fold
  }

  protected override relationshipMemberLines(end: M2AbstractRelationship, _c: ClassModel): string[] {
    return [`  ${end.visibility === 'private' ? '-' : end.visibility === 'protected' ? '#' : '+'}${end.name}: ${end.declaredType !== '' ? end.declaredType : end.target} [${end.multiplicity}]`]; // spec/puml.md rule 1: type notation only, never = initializer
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
