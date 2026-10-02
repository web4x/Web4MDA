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
import { NodeJSFolder } from '../../../../../../../../DefaultFolder/latest/src/thinglish.ts/EAM/layer2/NodeJSFolder.class.js';
import { M3Class } from '../../../../../../../M3/M3Class/latest/src/thinglish.ts/EAM/layer2/M3Class.class.js';
import { M2ES2020Class } from '../../../../../../M2ES2020Class/latest/src/thinglish.ts/EAM/layer2/M2ES2020Class.class.js';

export class M2ThingClass extends M2ES2020Class {
  private home: M1Layout | undefined = undefined;
  private declared: Map<string, ClassModel> = new Map();
  private trails: Map<string, string[]> = new Map();
  private classes: ClassModel[] = [];
  private models: Set<string> = new Set();
  private inlined: Map<string, ClassModel> = new Map();
  private hosts: Map<string, string> = new Map();
  constructor() {
    super();
  }

  override get extension(): string {
    return 'class.thing';
  }

  override extensionOf(c: ClassModel): string {
    return this.isInterfaceLike(c) ? 'interface.thing' : 'class.thing';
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
    this.plan(classes);
    return classes.map((c) => this.create(c));
  }

  protected plan(classes: ClassModel[]): void {
    this.classes = classes;
    this.models = new Set(classes.filter((c) => c.name === 'Model' || this.descends(c, 'Model')).map((c) => c.name));
    this.inlined = new Map();
    this.hosts = new Map();
    for (const name of this.models) {
      const owners = classes.filter((c) => !this.models.has(c.name) && this.boundModels(c).includes(name));
      const owner = owners[0];
      const model = this.declared.get(name);
      if (owners.length !== 1 || owner === undefined || model === undefined) continue;
      const referred = classes.some((c) => c.name !== owner.name && c.name !== name && c.imports.some((i) => i.declaredBy === name));
      const extended = classes.some((c) => this.bare(c.superclass) === name);
      if (referred || extended) continue;
      this.inlined.set(owner.name, model);
      this.hosts.set(name, owner.name);
    }
  }

  override sourceOf(c: ClassModel): string {
    if (this.hosts.has(c.name) || this.renamed(c.name) !== c.name) return '';
    return this.unitOf(c);
  }

  override async derived(m1: M1Class, layout: M1Layout): Promise<string[]> {
    const c = m1.classModel;
    if (this.hosts.has(c.name) || this.renamed(c.name) === c.name) return [];
    const folder = new NodeJSFolder().init({
      name: layout.classFolder(c.name, this.directory).path,
    });
    await folder.create();
    const file = folder.file(`${this.renamed(c.name)}.${this.extensionOf(c)}`);
    await file.writeAtomic(this.unitOf(c));
    return [file.path];
  }

  protected unitOf(c: ClassModel): string {
    const hosted = this.inlined.get(c.name);
    const imports = this.dependenciesOf(c, hosted);
    const lines = [`namespace ${this.namespaceOf(c)}`];
    if (imports.length > 0) lines.push('');
    for (const i of imports) lines.push(`dependency ${this.dependencyOf(c, i)}`);
    lines.push('', this.headerOf(c));
    const from = hosted === undefined ? [c] : [hosted, c];
    const methods = from.flatMap((k) => k.methods);
    const ends = from.flatMap((k) => this.ends(k));
    const groups = [
      from.flatMap((k) => k.attributes).map((a) => [this.attributeLine(a)]),
      methods.filter((m) => m.isGetter).map((m) => this.methodLines(m, c)),
      ends.filter((r) => !this.end(r).isMany).map((r) => [this.endLine(r)]),
      ends.filter((r) => this.end(r).isMany).map((r) => [this.endLine(r)]),
      methods.filter((m) => !m.isGetter).map((m) => this.methodLines(m, c)),
    ];
    let previous = 0; // a multi-line member (a block) is set apart by a blank line
    for (const group of groups) {
      for (const member of group) {
        if (previous > 1 || member.length > 1) lines.push('');
        lines.push(...member);
        previous = member.length;
      }
    }
    lines.push('}');
    return lines.join('\n') + '\n';
  }

  protected dependenciesOf(c: ClassModel, hosted: ClassModel | undefined): ImportModel[] {
    const supers = this.supersOf(c);
    const own = [...c.imports, ...(hosted === undefined ? [] : hosted.imports)].filter((i) => !this.hosts.has(i.declaredBy) && i.declaredBy !== c.name);
    const shown = this.isInterfaceLike(c) ? own.filter((i) => i.declaredBy !== 'Interface' && !(this.rebased(c) && i.declaredBy === this.bare(c.superclass))) : own;
    const added = this.rebased(c)
      ? supers.map((t) =>
          new ImportModel().init({
            name: t,
            declaredBy: t,
          }),
        )
      : [];
    const all = [...shown, ...added];
    return all.filter((i, k) => all.findIndex((j) => j.name === i.name && j.declaredBy === i.declaredBy) === k);
  }

  held(c: ClassModel): string[] {
    const carried = ['TypedModel.uuid', 'ItemModel.displayName', 'ItemModel.icon', 'ItemModel.badge', 'ItemModel.description'];
    const hosted = this.inlined.get(c.name);
    const from = hosted === undefined ? [c] : [hosted, c];
    return [...carried, ...from.flatMap((k) => k.typeAliases.map((t) => `TypeAliasModel ${t.name}`)), ...from.flatMap((k) => k.imports.filter((i) => i.isTypeOnly).map((i) => `ImportModel.isTypeOnly ${i.name}`))];
  }

  translated(c: ClassModel): string[] {
    const bindings = Object.entries(c.typeArguments).flatMap(([k, v]) => v.filter((t) => this.models.has(t)).map((t) => `binding ${k}<${t}>`));
    const marker = this.isInterfaceLike(c) && [c.superclass, ...c.interfaces].some((t) => this.bare(t) === 'Interface') ? ['marker Interface'] : [];
    return [...(c.isEntry ? ['isEntry'] : []), ...(this.isInterfaceLike(c) && c.isAbstract ? ['isAbstract'] : []), ...bindings, ...marker, ...(this.hosts.has(c.name) ? [`inlined into ${this.hosts.get(c.name) ?? ''}`] : [])];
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
    return `${this.namespaceOf(declaring)}.${this.renamed(i.declaredBy)}.${this.versionOf(declaring)}`;
  }

  protected headerOf(c: ClassModel): string {
    const params = c.typeParameters.length === 0 ? '' : `<${c.typeParameters.join(', ')}>`;
    if (this.isInterfaceLike(c)) {
      this.classLevel(c, 'instanceOf'); // the interface rule has no class-level clause: any such fact is a named error, never dropped
      return `interface ${this.renamed(c.name)}${params}${this.listed(' extends ', this.supersOf(c))} {`;
    }
    const modifiers = c.isAbstract ? 'abstract ' : ''; // no `entry` (ruling 1): isEntry is a translation fact
    const extended = c.superclass === '' ? '' : ` extends ${this.unbound(c.superclass)}`;
    const implemented = this.listed(' implements ', [...c.interfaces.map((i) => this.unbound(i)), ...this.implementedModels(c)]);
    const container = this.levelTargets(c, 'containedBy').map((t) => ` containedBy ${t}`).join('');
    const metaclasses = this.levelTargets(c, 'instanceOf');
    const instanceOf = metaclasses.length === 0 ? '' : ` instanceOf ${metaclasses.join(', ')}`;
    return `${modifiers}class ${c.name}${params}${extended}${implemented}${container}${instanceOf} {`;
  }

  protected levelTargets(c: ClassModel, kind: string): string[] {
    const hosted = this.inlined.get(c.name);
    const targets = [...this.classLevel(c, kind), ...(hosted === undefined ? [] : this.classLevel(hosted, kind))].map((r) => r.target);
    return targets.filter((t, k) => targets.indexOf(t) === k);
  }

  protected isInterfaceLike(c: ClassModel): boolean {
    return c.isInterface || (this.models.has(c.name) && !this.hosts.has(c.name));
  }

  protected renamed(name: string): string {
    return name === 'ItemModel' ? 'ItemView' : name;
  }

  protected rebased(c: ClassModel): boolean {
    return this.renamed(c.name) !== c.name;
  }

  protected supersOf(c: ClassModel): string[] {
    if (!this.isInterfaceLike(c)) return [];
    if (this.rebased(c)) return ['View', 'Displayable'];
    return [...(c.superclass === '' ? [] : [c.superclass]), ...c.interfaces].filter((t) => this.bare(t) !== 'Interface').map((t) => this.renamed(t));
  }

  protected implementedModels(c: ClassModel): string[] {
    const bound = this.boundModels(c).filter((n) => !this.hosts.has(n)).map((n) => this.renamed(n));
    const hosted = this.inlined.get(c.name);
    const base = hosted === undefined ? '' : this.bare(hosted.superclass);
    const owned = base !== '' && this.classes.some((k) => !this.models.has(k.name) && this.boundModels(k).includes(base));
    return owned ? [...bound, this.renamed(base)] : bound;
  }

  protected unbound(type: string): string {
    const m = /^(\w+)<(.+)>$/.exec(type);
    if (m === null) return type;
    const args = (m[2] ?? '').split(',').map((a) => a.trim());
    return args.every((a) => this.models.has(a)) ? (m[1] ?? type) : type;
  }

  protected boundModels(c: ClassModel): string[] {
    return Object.values(c.typeArguments).flatMap((v) => v.filter((t) => this.models.has(t)));
  }

  private listed(keyword: string, types: string[]): string {
    return types.length === 0 ? '' : `${keyword}${types.join(', ')}`;
  }

  private descends(c: ClassModel, ancestor: string): boolean {
    let k = this.declared.get(this.bare(c.superclass));
    for (let depth = 0; k !== undefined && depth < 64; depth += 1) {
      if (k.name === ancestor) return true;
      k = this.declared.get(this.bare(k.superclass));
    }
    return false;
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
    const modifiers = `${m.isAbstract && !this.isInterfaceLike(c) ? 'abstract ' : ''}${m.isStatic ? 'static ' : ''}${m.visibility === 'public' ? '' : `${m.visibility} `}${m.isOverride ? 'override ' : ''}${m.isAsync ? 'async ' : ''}`;
    const signature = m.isGetter
      ? `${modifiers}property ${m.name}${this.typeText(m.returnType)} get`
      : `${modifiers}${m.name}${m.typeParameters.length === 0 ? '' : `<${m.typeParameters.join(', ')}>`}(${m.parameters.map((p) => this.parameterText(p)).join(', ')})${this.typeText(m.returnType)}`;
    if (m.isAbstract || (this.isInterfaceLike(c) && m.body.length === 0)) return [`  ${signature};`];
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
