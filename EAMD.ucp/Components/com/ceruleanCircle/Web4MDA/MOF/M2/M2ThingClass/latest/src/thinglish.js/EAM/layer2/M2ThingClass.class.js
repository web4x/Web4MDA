import { AttributeModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/AttributeModel.class.js';
import { FieldModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/FieldModel.class.js';
import { ClassModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/ClassModel.class.js';
import { ImportModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/ImportModel.class.js';
import { M1Class } from '../../../../../../../M1/M1Class/latest/src/thinglish.js/EAM/layer2/M1Class.class.js';
import { MethodModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/MethodModel.class.js';
import { ParameterModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/ParameterModel.class.js';
import { RelationshipModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/RelationshipModel.class.js';
import { M3Class } from '../../../../../../../M3/M3Class/latest/src/thinglish.js/EAM/layer2/M3Class.class.js';
import { M2ES2020Class } from '../../../../../../M2ES2020Class/latest/src/thinglish.js/EAM/layer2/M2ES2020Class.class.js';

export class M2ThingClass extends M2ES2020Class {
  home = undefined;
  declared = new Map();
  trails = new Map();
  models = new Set();
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2ThingClass';
  }

  get extension() {
    return 'class.thing';
  }

  get isExecutable() {
    return false;
  }

  extensionOf(c) {
    return this.isInterfaceLike(c) ? 'interface.thing' : 'class.thing';
  }

  get directory() {
    return 'thinglish';
  }

  get rendersReferenceEnds() {
    return false;
  }

  within(layout) {
    this.home = layout;
    this.trails = new Map(); // a new layout invalidates every remembered trail
    return super.within(layout);
  }

  createExisting(catalog) {
    this.resolving(catalog);
    if (this.home === undefined) this.within(catalog.homeLayout(''));
    const classes = catalog.classes();
    this.declared = new Map();
    for (const k of [...classes, catalog.placedModel()]) this.declared.set(k.name, k);
    this.models = new Set(classes.filter((c) => c.name === 'Model' || this.descends(c, 'Model')).map((c) => c.name));
    return classes.map((c) => this.create(c));
  }

  sourceOf(c) {
    return this.unitOf(c);
  }

  unitOf(c) {
    const imports = this.dependenciesOf(c);
    const lines = [`namespace ${this.namespaceOf(c)}`];
    if (imports.length > 0) lines.push('');
    for (const i of imports) lines.push(`dependency ${this.dependencyOf(c, i)}`);
    lines.push('', this.headerOf(c));
    const ends = this.ends(c);
    const groups = [
      c.attributes.map((a) => [this.attributeLine(a)]),
      ends.filter((r) => !this.end(r).isMany).map((r) => [this.endLine(r)]),
      ends.filter((r) => this.end(r).isMany).map((r) => [this.endLine(r)]),
      c.methods.filter((m) => m.isGetter).map((m) => this.methodLines(m, c)),
      c.methods.filter((m) => !m.isGetter).map((m) => this.methodLines(m, c)),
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

  dependenciesOf(c) {
    const own = c.imports.filter((i) => i.declaredBy !== c.name);
    const shown = this.isInterfaceLike(c) ? own.filter((i) => i.declaredBy !== 'Interface') : own;
    return shown.filter((i, k) => shown.findIndex((j) => j.declaredBy === i.declaredBy) === k); // ONE dependency per declaring unit (D1: `{ Model }` + `type { Init }` are one unit)
  }

  held(c) {
    const carried = ['ModelUnit.uuid'];
    return [...carried, ...c.typeAliases.map((t) => `TypeAliasModel ${t.name}`), ...c.relationships.filter((r) => r.kind === 'dependency' && r.isTypeOnly).map((r) => `ImportModel.isTypeOnly ${r.target}`)]; // U1 S3: the stored fact is the dependency unit; its derived import carries the same isTypeOnly
  }

  translated(c) {
    const marker = this.isInterfaceLike(c) && [c.superclass, ...c.interfaces].some((t) => this.bare(t) === 'Interface') ? ['marker Interface'] : [];
    return [...(c.isEntry ? ['isEntry'] : []), ...(this.isInterfaceLike(c) && c.isAbstract ? ['isAbstract'] : []), ...marker];
  }

  defaults() {
    return {
      ...super.defaults(),
      name: 'M2ThingClass',
      language: 'Thing',
      namespace: '',
    };
  }

  namespaceOf(c) {
    const rooted = this.packageFolderNamespace(c).split('.'); // the package FOLDER's place below Components (com.ceruleanCircle.Web4MDA)
    const qualified = this.layoutOf().packageQualifiedName.split('.'); // what the MODEL's namespaces carry (P2a: asked of the catalog via the layout)
    const above = rooted.slice(0, rooted.length - qualified.length); // the system folders ABOVE what the model carries — empty once P2b roots namespaces at Components
    return [...above, ...(c.namespace === '' ? qualified : c.namespace.split('.'))].join('.');
  }

  dependencyOf(c, i) {
    const declaring = this.declaring(i.declaredBy);
    return `${this.namespaceOf(declaring)}.${i.declaredBy}.${this.versionOf(declaring)}`;
  }

  headerOf(c) {
    const params = c.typeParameters.length === 0 ? '' : `<${c.typeParameters.join(', ')}>`;
    if (this.isInterfaceLike(c)) {
      const container = this.levelTargets(c, 'containedBy'); // rule 12: a role-less containedBy is an interface header clause too (ONE type)
      if (container.length > 1) throw new Error(`M2ThingClass: interface ${c.name} is containedBy ${container.join(', ')} — the interface rule takes ONE`);
      return `interface ${c.name}${params}${this.listed(' extends ', this.supersOf(c))}${container.map((t) => ` containedBy ${t}`).join('')} {`;
    }
    const modifiers = c.isAbstract ? 'abstract ' : ''; // no `entry` (ruling 1): isEntry is a translation fact
    const extended = c.superclass === '' ? '' : ` extends ${c.superclass}`; // the owner HOLDS its model: `<XModel>` rendered (plan 4907913)
    const implemented = this.listed(' implements ', c.interfaces);
    const container = this.levelTargets(c, 'containedBy').map((t) => ` containedBy ${t}`).join('');
    const metaclasses = this.levelTargets(c, 'instanceOf');
    const instanceOf = metaclasses.length === 0 ? '' : ` instanceOf ${metaclasses.join(', ')}`;
    return `${modifiers}class ${c.name}${params}${extended}${implemented}${container}${instanceOf} {`;
  }

  levelTargets(c, kind) {
    const targets = this.classLevel(c, kind).map((r) => r.target);
    return targets.filter((t, k) => targets.indexOf(t) === k);
  }

  isInterfaceLike(c) {
    return c.isInterface || this.models.has(c.name);
  }

  supersOf(c) {
    if (!this.isInterfaceLike(c)) return [];
    return [...(c.superclass === '' ? [] : [c.superclass]), ...c.interfaces].filter((t) => this.bare(t) !== 'Interface');
  }

  listed(keyword, types) {
    return types.length === 0 ? '' : `${keyword}${types.join(', ')}`;
  }

  descends(c, ancestor) {
    let k = this.declared.get(this.bare(c.superclass));
    for (let depth = 0; k !== undefined && depth < 64; depth += 1) {
      if (k.name === ancestor) return true;
      k = this.declared.get(this.bare(k.superclass));
    }
    return false;
  }

  attributeLine(a) {
    const modifiers = `${a.isStatic ? 'static ' : ''}${a.visibility === 'public' ? '' : `${a.visibility} `}${a.isOverride ? 'override ' : ''}${a.isReadonly ? 'readonly ' : ''}`;
    return `  ${modifiers}attribute ${a.name}${this.typeText(a.type)}${a.initializer === '' ? '' : ` = ${a.initializer}`}`;
  }

  ends(c) {
    return c.relationships.filter((r) => (r.kind === 'contains' || r.kind === 'containedBy' || r.kind === 'part' || r.kind === 'references' || r.kind === 'derived') && r.name !== '');
  }

  classLevel(c, kind) {
    const odd = c.relationships.filter((r) => r.kind !== 'generalization' && r.kind !== 'realization' && r.kind !== 'dependency' && !this.ends(c).includes(r) && !(r.kind === 'instanceOf' || (r.kind === 'containedBy' && r.name === '')));
    const strange = this.ends(c).filter((r) => !/^\w+$/.test(r.name));
    if (odd.length > 0 || strange.length > 0) throw new Error(`M2ThingClass: ${c.name} has a relationship the grammar cannot express: ${[...odd, ...strange].map((r) => `${r.kind} '${r.name}'`).join(', ')}`);
    if (this.isInterfaceLike(c) && c.relationships.some((r) => r.kind === 'instanceOf')) throw new Error(`M2ThingClass: interface ${c.name} is instanceOf — the interface rule has no clause for it (rule 12 admits containedBy only)`);
    return c.relationships.filter((r) => r.kind === kind && (kind === 'instanceOf' || r.name === ''));
  }

  endLine(r) {
    const end = this.end(r);
    return `  ${end.isMany ? 'collection' : 'relationship'} ${end.name}${end.isMany && end.isOptional ? '?' : ''}: ${end.target}${end.isMany ? '' : ' | null'} ${end.kind}${end.redefines === '' ? '' : ` redefines ${end.redefines}`}${end.initializer === '' ? '' : ` = ${end.initializer.replace(/\s*\n\s*/g, ' ')}`}`;
  }

  methodLines(m, c) {
    const modifiers = `${m.isAbstract && !this.isInterfaceLike(c) ? 'abstract ' : ''}${m.isStatic ? 'static ' : ''}${m.visibility === 'public' ? '' : `${m.visibility} `}${m.isOverride ? 'override ' : ''}${m.isAsync ? 'async ' : ''}`;
    const signature = m.isGetter
      ? `${modifiers}property ${m.name}${this.typeText(m.returnType)} get`
      : `${modifiers}${m.name}${m.typeParameters.length === 0 ? '' : `<${m.typeParameters.join(', ')}>`}(${m.parameters.map((p) => this.parameterText(p)).join(', ')})${this.typeText(m.returnType)}`;
    if (m.isAbstract || (this.isInterfaceLike(c) && m.body.length === 0)) return [`  ${signature};`];
    return [`  ${signature} {`, ...m.body.map((l) => (l === '' ? '' : `    ${l}`)), '  }'];
  }

  parameterText(p) {
    return `${p.isRest ? '...' : ''}${p.name}${p.isOptional ? '?' : ''}${this.typeText(p.type)}${p.defaultValue === '' ? '' : ` = ${p.defaultValue}`}`;
  }

  typeText(type) {
    return type === '' ? '' : `: ${type}`;
  }

  declaring(name) {
    const found = this.declared.get(name);
    if (found === undefined) throw new Error(`M2ThingClass: '${name}' is declared by no catalogued class (or createExisting(catalog) was not asked) — a dependency is never guessed`);
    return found;
  }

  packageFolderNamespace(c) {
    const names = this.trail(c);
    const start = names.indexOf('Components') + 1;
    const pkgFolder = names.indexOf(this.layoutOf().packageName, start); // the package FOLDER, found by its NAME (identity) …
    return names.slice(start, pkgFolder + 1).join('.'); // … its place below Components,
  }

  versionOf(c) {
    const names = this.trail(c);
    return names[names.indexOf('src') - 1] ?? '';
  }

  trail(c) {
    const known = this.trails.get(c.name);
    if (known !== undefined) return known;
    const names = this.layoutOf().classFolder(c.name, this.directory).breadcrumb.map((f) => f.name);
    this.trails.set(c.name, names);
    return names;
  }

  layoutOf() {
    if (this.home === undefined) throw new Error('M2ThingClass: no layout — qualified names are derived from it; within(layout) first');
    return this.home;
  }
}

M2ThingClass.start();
