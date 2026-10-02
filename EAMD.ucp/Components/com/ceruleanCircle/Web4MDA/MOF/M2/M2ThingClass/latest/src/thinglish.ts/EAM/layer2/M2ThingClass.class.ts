import { AttributeModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/AttributeModel.class.js';
import { ClassModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ClassModel.class.js';
import { ImportModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ImportModel.class.js';
import type { Init } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import type { M1Catalog } from '../../../../../../../M1/M1Catalog/latest/src/thinglish.ts/EAM/layer2/M1Catalog.class.js';
import { M1Class } from '../../../../../../../M1/M1Class/latest/src/thinglish.ts/EAM/layer2/M1Class.class.js';
import type { M1Layout } from '../../../../../../../M1/M1Layout/latest/src/thinglish.ts/EAM/layer2/M1Layout.class.js';
import { MethodModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/MethodModel.class.js';
import { ParameterModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ParameterModel.class.js';
import { RelationshipModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/RelationshipModel.class.js';
import { M3Class } from '../../../../../../../M3/M3Class/latest/src/thinglish.ts/EAM/layer2/M3Class.class.js';
import { M2ES2020Class } from '../../../../../../M2ES2020Class/latest/src/thinglish.ts/EAM/layer2/M2ES2020Class.class.js';

export class M2ThingClass extends M2ES2020Class {
  private home: M1Layout | undefined = undefined;
  private declared: Map<string, ClassModel> = new Map();
  private trails: Map<string, string[]> = new Map();
  constructor() {
    super();
  }

  override get extension(): string {
    return 'class.thing';
  }

  override extensionOf(c: ClassModel): string {
    return c.isInterface ? 'interface.thing' : 'class.thing';
  }

  override get directory(): string {
    return 'thinglish';
  }

  override within(layout: M1Layout): this {
    this.home = layout;
    this.trails = new Map(); // a new layout invalidates every remembered trail
    return super.within(layout);
  }

  override createExisting(catalog: M1Catalog): M1Class[] {
    if (this.home === undefined) this.within(catalog.homeLayout(''));
    const classes = catalog.classes();
    this.declared = new Map();
    for (const k of [...classes, catalog.placedModel()]) this.declared.set(k.name, k);
    return classes.map((c) => this.create(c));
  }

  override sourceOf(c: ClassModel): string {
    const lines = [`namespace ${this.namespaceOf(c)}`];
    if (c.imports.length > 0) lines.push('');
    for (const i of c.imports) lines.push(`dependency ${this.dependencyOf(c, i)}`);
    lines.push('');
    lines.push(this.headerOf(c));
    for (const a of c.attributes) lines.push(this.attributeLine(a));
    for (const r of this.ends(c)) lines.push(this.endLine(r));
    for (const m of c.methods) {
      lines.push('');
      lines.push(...this.methodLines(m, c));
    }
    lines.push('}');
    return lines.join('\n') + '\n';
  }

  held(c: ClassModel): string[] {
    const carried = ['TypedModel.uuid', 'ItemModel.displayName', 'ItemModel.icon', 'ItemModel.badge', 'ItemModel.description'];
    return [...carried, ...c.typeAliases.map((t) => `TypeAliasModel ${t.name}`), ...c.imports.filter((i) => i.isTypeOnly).map((i) => `ImportModel.isTypeOnly ${i.name}`)];
  }

  protected override defaults(): Init<ClassModel> {
    return {
      ...super.defaults(),
      name: 'M2ThingClass',
      language: 'Thing',
      namespace: '',
    };
  }

  protected namespaceOf(c: ClassModel): string {
    return c.namespace === '' ? this.packageName(c) : `${this.packageName(c)}.${c.namespace}`;
  }

  protected dependencyOf(c: ClassModel, i: ImportModel): string {
    const declaring = this.declaring(i.declaredBy);
    return `${this.namespaceOf(declaring)}.${i.declaredBy}.${this.versionOf(declaring)}`;
  }

  protected headerOf(c: ClassModel): string {
    const params = c.typeParameters.length === 0 ? '' : `<${c.typeParameters.join(', ')}>`;
    if (c.isInterface) {
      this.classLevel(c, 'instanceOf'); // the interface rule has no class-level clause: any such fact is a named error, never dropped
      const supers = [...(c.superclass === '' ? [] : [c.superclass]), ...c.interfaces];
      return `interface ${c.name}${params}${supers.length === 0 ? '' : ` extends ${supers.join(', ')}`} {`;
    }
    const modifiers = `${c.isAbstract ? 'abstract ' : ''}${c.isEntry ? 'entry ' : ''}`;
    const extended = c.superclass === '' ? '' : ` extends ${c.superclass}`;
    const implemented = c.interfaces.length === 0 ? '' : ` implements ${c.interfaces.join(', ')}`;
    const container = this.classLevel(c, 'containedBy').map((r) => ` containedBy ${r.target}`).join('');
    const metaclasses = this.classLevel(c, 'instanceOf').map((r) => r.target);
    const instanceOf = metaclasses.length === 0 ? '' : ` instanceOf ${metaclasses.join(', ')}`;
    return `${modifiers}class ${c.name}${params}${extended}${implemented}${container}${instanceOf} {`;
  }

  protected override attributeLine(a: AttributeModel): string {
    const modifiers = `${a.isStatic ? 'static ' : ''}${a.visibility === 'public' ? '' : `${a.visibility} `}${a.isOverride ? 'override ' : ''}${a.isReadonly ? 'readonly ' : ''}`;
    return `  ${modifiers}attribute ${a.name}${this.typeText(a.type)}${a.initializer === '' ? '' : ` = ${a.initializer}`}`;
  }

  protected override ends(c: ClassModel): RelationshipModel[] {
    return c.relationships.filter((r) => (r.kind === 'contains' || r.kind === 'containedBy' || r.kind === 'references') && r.name !== '');
  }

  protected classLevel(c: ClassModel, kind: string): RelationshipModel[] {
    const odd = c.relationships.filter((r) => r.kind !== 'generalization' && r.kind !== 'realization' && !this.ends(c).includes(r) && !(r.kind === 'instanceOf' || (r.kind === 'containedBy' && r.name === '')));
    const strange = this.ends(c).filter((r) => !/^\w+$/.test(r.name));
    if (odd.length > 0 || strange.length > 0) throw new Error(`M2ThingClass: ${c.name} has a relationship the grammar cannot express: ${[...odd, ...strange].map((r) => `${r.kind} '${r.name}'`).join(', ')}`);
    if (c.isInterface && c.relationships.some((r) => r.kind === 'instanceOf' || (r.kind === 'containedBy' && r.name === ''))) throw new Error(`M2ThingClass: interface ${c.name} has a class-level relationship — the interface rule has no clause for it`);
    return c.relationships.filter((r) => r.kind === kind && (kind === 'instanceOf' || r.name === ''));
  }

  protected endLine(r: RelationshipModel): string {
    const end = this.end(r);
    return `  ${end.isMany ? 'collection' : 'relationship'} ${end.name}${end.isOptional ? '?' : ''}: ${end.target} ${end.kind}${end.redefines === '' ? '' : ` redefines ${end.redefines}`}`;
  }

  protected override methodLines(m: MethodModel, c: ClassModel): string[] {
    const modifiers = `${m.isAbstract || c.isInterface ? 'abstract ' : ''}${m.isStatic ? 'static ' : ''}${m.visibility === 'public' ? '' : `${m.visibility} `}${m.isOverride ? 'override ' : ''}${m.isAsync ? 'async ' : ''}`;
    const signature = m.isGetter
      ? `${modifiers}property ${m.name}${this.typeText(m.returnType)} get`
      : `${modifiers}${m.name}${m.typeParameters.length === 0 ? '' : `<${m.typeParameters.join(', ')}>`}(${m.parameters.map((p) => this.parameterText(p)).join(', ')})${this.typeText(m.returnType)}`;
    if (m.isAbstract || c.isInterface) return [`  ${signature};`];
    return [`  ${signature} {`, ...m.body.map((l) => (l === '' ? '' : `    ${l}`)), '  }'];
  }

  protected override parameterText(p: ParameterModel): string {
    return `${p.isRest ? '...' : ''}${p.name}${p.isOptional ? '?' : ''}${this.typeText(p.type)}${p.defaultValue === '' ? '' : ` = ${p.defaultValue}`}`;
  }

  protected typeText(type: string): string {
    return type === '' ? '' : `: ${type}`;
  }

  private declaring(name: string): ClassModel {
    const found = this.declared.get(name);
    if (found === undefined) throw new Error(`M2ThingClass: '${name}' is declared by no catalogued class (or createExisting(catalog) was not asked) — a dependency is never guessed`);
    return found;
  }

  private packageName(c: ClassModel): string {
    const names = this.trail(c);
    const start = names.indexOf('Components') + 1;
    return names.slice(start, names.indexOf(this.layoutOf().packageName, start) + 1).join('.');
  }

  private versionOf(c: ClassModel): string {
    const names = this.trail(c);
    return names[names.indexOf('src') - 1] ?? '';
  }

  private trail(c: ClassModel): string[] {
    const known = this.trails.get(c.name);
    if (known !== undefined) return known;
    const names = this.layoutOf().classFolder(c.name, this.directory).breadcrumb.map((f) => f.name);
    this.trails.set(c.name, names);
    return names;
  }

  private layoutOf(): M1Layout {
    if (this.home === undefined) throw new Error('M2ThingClass: no layout — qualified names are derived from it; within(layout) first');
    return this.home;
  }
}

M2ThingClass.start();
