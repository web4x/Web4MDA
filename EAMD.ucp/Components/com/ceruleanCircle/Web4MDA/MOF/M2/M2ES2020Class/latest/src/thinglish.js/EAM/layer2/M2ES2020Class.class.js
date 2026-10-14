import { Model } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/Model.class.js';
import { AttributeModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/AttributeModel.class.js';
import { FieldModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/FieldModel.class.js';
import { ClassModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/ClassModel.class.js';
import { ImportModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/ImportModel.class.js';
import { M1Class } from '../../../../../../../M1/M1Class/latest/src/thinglish.js/EAM/layer2/M1Class.class.js';
import { Mof } from '../../../../../../../../latest/src/thinglish.js/EAM/layer2/Mof.class.js';
import { MethodModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/MethodModel.class.js';
import { ParameterModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/ParameterModel.class.js';
import { RelationshipModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/RelationshipModel.class.js';
import { UcpComponent } from '../../../../../../../../latest/src/thinglish.js/EAM/layer2/UcpComponent.class.js';
import { M3Class } from '../../../../../../../M3/M3Class/latest/src/thinglish.js/EAM/layer2/M3Class.class.js';
import { M2AbstractCollection } from '../../../../../../M2AbstractCollection/latest/src/thinglish.js/EAM/layer2/M2AbstractCollection.class.js';
import { M2AbstractRelationship } from '../../../../../../M2AbstractRelationship/latest/src/thinglish.js/EAM/layer2/M2AbstractRelationship.class.js';
import { M2ES2020Attribute } from '../../../../../../M2ES2020Attribute/latest/src/thinglish.js/EAM/layer2/M2ES2020Attribute.class.js';
import { M2AbstractDependency } from '../../../../../../M2AbstractDependency/latest/src/thinglish.js/EAM/layer2/M2AbstractDependency.class.js';
import { M2AbstractState } from '../../../../../../M2AbstractState/latest/src/thinglish.js/EAM/layer2/M2AbstractState.class.js';

export class M2ES2020Class extends UcpComponent {
  layout = undefined;
  catalog = undefined;
  reflectedOwners = undefined;
  referenceEnds = undefined;
  referenceHeirs = undefined;
  dependencyImports = undefined;
  partEnds = undefined;
  partHeirs = undefined;
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2ES2020Class';
  }

  static get typeArguments() {
    return { UcpComponent: [ClassModel] };
  }

  get language() {
    return this.model.language ?? '';
  }

  get extension() {
    return 'js';
  }

  extensionOf(_c) {
    return this.extension;
  }

  get directory() {
    return this.extension;
  }

  within(layout) {
    this.layout = layout;
    return this;
  }

  resolving(catalog) {
    this.catalog = catalog;
    this.referenceEnds = undefined;
    this.referenceHeirs = undefined;
    this.dependencyImports = undefined;
    this.partEnds = undefined;
    this.partHeirs = undefined;
    return this;
  }

  importFileOf(i) {
    return `${i.declaredBy}.js`;
  }

  specifier(c, i) {
    const file = this.importFileOf(i);
    return this.layout === undefined ? `./${file}` : this.layout.specifier(c.name, i.declaredBy, this.directory, file);
  }

  get rendersDefaultChains() {
    return false;
  }

  get rendersReferenceEnds() {
    return true;
  }

  create(classModel) {
    const chained = classModel.attributes.filter((a) => a.fallbacks.length > 0).map((a) => a.name);
    if (!this.rendersDefaultChains && chained.length > 0) throw new Error(`${this.directory}: ${classModel.name} has attributes with a default chain (${chained.join(', ')}) this language cannot render - refused, never dropped (I6.2)`);
    const named = this.ends(classModel).filter((r) => r.kind === 'contains').map((r) => r.name);
    if (this.rendersReferenceEnds && this.catalog === undefined && !classModel.isInterface && !classModel.isAbstract && named.length > 0) throw new Error(`${this.directory}: ${classModel.name} has reference ends (${named.join(', ')}) and was not given the catalog - its static get referenceEnds() is resolved by the catalog at generation time; refused, never silently omitted (spec/model-json.md AC12)`);
    const imports = this.importsOf(classModel);
    const derived = this.rendersReferenceEnds ? Object.values(this.endsOf(classModel.name)).filter((n) => /^[A-Za-z_]\w*$/.test(n) && !imports.some((i) => i.name === n)) : [];
    const m1 = new ClassModel().init({
      ...classModel.toJSON(),
      imports: [
        ...imports,
        ...derived.map((n) =>
          new ImportModel().init({
            name: n,
            declaredBy: n,
          }),
        ),
      ],
      level: 'M1',
      language: this.language,
    });
    return new M1Class().init(m1, this);
  }

  importsOf(classModel) {
    if (this.catalog === undefined) return classModel.imports; // no catalog handed: a hand-made model carries its own import facts
    if (this.dependencyImports === undefined) this.dependencyImports = new M2AbstractDependency().init().over(this.catalog).derivedImportsOfAll(); // ONE pass, cached like the reference ends
    return this.dependencyImports.get(classModel.name) ?? classModel.imports; // a unit the catalog does not hold (a parsed OOSH script) carries its own
  }

  createExisting(catalog) {
    this.resolving(catalog);
    return catalog.classes().map((c) => this.create(c));
  }

  async derived(_m1, _layout) {
    return [];
  }

  sourceOf(c) {
    const lines = this.importLines(c);
    if (lines.length > 0) lines.push('');
    lines.push(...this.typeAliasLines(c));
    lines.push(this.classHeader(c));
    lines.push(...this.fieldLines(c));
    lines.push(...this.constructorLines(c));
    if (c.isInterface) for (const r of this.fieldEnds(c)) lines.push(...this.relationshipMemberLines(this.end(r), c));
    for (const m of c.methods.filter((m) => this.renders(m))) {
      lines.push('');
      lines.push(...this.methodLines(m, c));
    }
    lines.push('}');
    if (c.isEntry) {
      lines.push('');
      lines.push(`${c.name}.start();`);
    }
    return lines.join('\n') + '\n';
  }

  defaults() {
    return {
      name: 'M2ES2020Class',
      level: 'M2',
      language: 'ES2020',
      namespace: '',
    };
  }

  importLines(c) {
    return c.imports.filter((i) => !i.isTypeOnly).map((i) => this.importLine(i, c));
  }

  importLine(i, c) {
    return `import { ${i.name} } from '${this.specifier(c, i)}';`;
  }

  ends(c) {
    return c.relationships.filter((r) => (r.kind === 'contains' || r.kind === 'containedBy' || r.kind === 'part' || r.kind === 'derived') && r.name !== '');
  }

  fieldEnds(c) {
    return this.ends(c).filter((r) => !c.methods.some((m) => m.name === r.name));
  }

  fieldLines(c) {
    const fields = c.attributes.map((a) => [this.attributeLine(a)]);
    if (c.isInterface) return fields.flat();
    const placed = [...this.fieldEnds(c).map((r) => ({ position: r.position, lines: this.relationshipFieldLines(this.end(r)) })), ...this.states(c).map((s) => ({ position: s.position, lines: [this.attributeLine(s.state)] }))];
    for (const p of placed.filter((x) => x.position >= 0).sort((x, y) => x.position - y.position)) fields.splice(p.position, 0, p.lines);
    for (const p of placed.filter((x) => x.position < 0)) fields.push(p.lines);
    return fields.flat();
  }

  get isExecutable() {
    return true;
  }

  states(c) {
    return this.isExecutable ? c.states.map((s) => new M2AbstractState().init(s)) : [];
  }

  end(r) {
    return r.multiplicity.endsWith('n') ? new M2AbstractCollection().init(r) : new M2AbstractRelationship().init(r);
  }

  relationshipFieldLines(end) {
    return [`  ${end.name} = ${end.initializer !== '' ? end.initializer : end.isMany ? '[]' : 'null'};`];
  }

  relationshipMemberLines(_end, _c) {
    return [];
  }

  typeAliasLines(_c) {
    return [];
  }

  renders(m) {
    return !m.isAbstract;
  }

  implementsLines(c) {
    if (c.interfaces.length === 0) return [];
    const own = c.interfaces.map((i) => this.bare(i)).join(', ');
    return ['', `  static ${this.overrideKeyword(c)}get implements()${this.implementsReturnType()} {`, `    return [${own}];`, '  }'];
  }

  namespaceLines(c) {
    return ['', `  static ${this.overrideKeyword(c)}get namespace()${this.namespaceReturnType()} {`, `    return '${c.namespace}';`, '  }'];
  }

  componentLines(c) {
    const component = this.owners()[c.name] ?? '';
    if (component === '') return [];
    return ['', `  static ${this.overrideKeyword(c)}get component()${this.namespaceReturnType()} {`, `    return '${component}';`, '  }'];
  }

  owners() {
    if (this.catalog !== undefined) return this.catalog.owners();
    if (this.reflectedOwners !== undefined) return this.reflectedOwners;
    const catalog = Mof.loadedClassNamed('M1Catalog');
    if (catalog === undefined) throw new Error(`${this.directory}: no M1Catalog is loaded — every class's static get component() is its MOF reflection, DERIVED by the catalog (oopPO P5 ruling A); refused, never rendered without the line`);
    const derived = Reflect.get(catalog, 'derivedOwners');
    try {
      const owners = Object(derived.call(catalog));
      this.reflectedOwners = owners;
      return owners;
    } catch (e) {
      throw new Error(`${this.directory}: the loaded M1Catalog answers no owner keys (${String(e)}) — static get component() is DERIVED by the catalog (oopPO P5 ruling A); refused, never rendered without the line`);
    }
  }

  namespaceReturnType() {
    return '';
  }

  overrideKeyword(_c) {
    return '';
  }

  implementsReturnType() {
    return '';
  }

  classHeader(c) {
    return `export class ${c.name}${c.superclass === '' ? '' : ` extends ${this.bare(c.superclass)}`} {`;
  }

  bare(type) {
    return type.replace(/<.*>$/, '');
  }

  templateLines(c) {
    const lines = [];
    if (c.typeParameters.length > 0 && !c.methods.some((m) => m.name === 'typeParameters')) {
      // a class that declares its OWN typeParameters getter (an override the superclass spelling cannot reveal) is not synthesized
      const bare = c.typeParameters.map((t) => t.split(' ')[0] ?? t); // `M extends Model = Model` → `M`
      const genericSuper = c.superclass.includes('<'); // only a generic superclass declares typeParameters already
      lines.push('', `  static ${genericSuper ? this.overrideKeyword(c) : ''}get typeParameters()${this.typeParametersReturnType()} {`, `    return [${bare.map((t) => `'${t}'`).join(', ')}];`, '  }');
    }
    const names = c.typeParameters.map((t) => t.split(' ')[0] ?? t);
    const bindings = Object.entries(c.typeArguments).filter(([, args]) => !args.every((a) => names.includes(a))); // a FORWARD (`extends UcpUnit<M>`) is not a value binding
    if (bindings.length > 0) {
      const record = bindings.map(([template, args]) => `${template}: [${args.join(', ')}]`).join(', ');
      lines.push('', `  static ${this.overrideKeyword(c)}get typeArguments()${this.typeArgumentsReturnType()} {`, `    return { ${record} };`, '  }');
    }
    return lines;
  }

  typeParametersReturnType() {
    return '';
  }

  typeArgumentsReturnType() {
    return '';
  }

  referencesLines(c) {
    const ends = Object.entries(this.endsOf(c.name));
    if (ends.length === 0) return [];
    const record = ends.map(([end, to]) => `${end}: ${/^[A-Za-z_]\w*$/.test(to) ? to : `'${to}'`}`).join(', ');
    return ['', `  static ${this.inheritsReferences(c.name) ? this.overrideKeyword(c) : ''}get referenceEnds()${this.referencesReturnType()} {`, `    return { ${record} };`, '  }'];
  }

  referencesReturnType() {
    return '';
  }

  endsOf(name) {
    if (this.referenceEnds === undefined) this.referenceEnds = this.catalog === undefined ? new Map() : this.catalog.referenceEnds();
    return this.referenceEnds.get(name) ?? {};
  }

  inheritsReferences(name) {
    if (this.referenceHeirs === undefined) this.referenceHeirs = this.catalog === undefined ? new Set() : this.catalog.referenceHeirs();
    return this.referenceHeirs.has(name);
  }

  partsLines(c) {
    const parts = Object.entries(this.partsOf(c.name));
    if (parts.length === 0) return [];
    const record = parts.map(([end, part]) => `${end}: '${part}'`).join(', ');
    return ['', `  static ${this.inheritsParts(c.name) ? this.overrideKeyword(c) : ''}get partEnds()${this.partsReturnType()} {`, `    return { ${record} };`, '  }'];
  }

  derivedLines(c) {
    const derived = c.relationships.filter((r) => r.kind === 'derived' && r.name !== '');
    if (derived.length === 0) return [];
    const record = derived.map((r) => `${r.name}: '${r.target.replace(/<.*>$/, '')}'`).join(', ');
    return ['', `  static get derivedEnds()${this.partsReturnType()} {`, `    return { ${record} };`, '  }'];
  }

  partsReturnType() {
    return '';
  }

  partsOf(name) {
    if (this.partEnds === undefined) this.partEnds = this.catalog === undefined ? new Map() : this.catalog.partEnds();
    return this.partEnds.get(name) ?? {};
  }

  inheritsParts(name) {
    if (this.partHeirs === undefined) this.partHeirs = this.catalog === undefined ? new Set() : this.catalog.partHeirs();
    return this.partHeirs.has(name);
  }

  attributeLine(a) {
    return `  ${new M2ES2020Attribute().init(a).toSource()}`;
  }

  constructorLines(c) {
    const ctor = c.superclass === '' ? ['  constructor() {}'] : ['  constructor() {', '    super();', '  }'];
    return [...ctor, ...this.namespaceLines(c), ...this.componentLines(c), ...this.implementsLines(c), ...this.templateLines(c), ...this.referencesLines(c), ...this.partsLines(c), ...this.derivedLines(c)];
  }

  methodLines(m, _c) {
    const prefix = `${this.visibilityText(m)}${m.isStatic ? 'static ' : ''}${this.overrideText(m)}${m.isAsync ? 'async ' : ''}${m.isGetter ? 'get ' : ''}`;
    const params = m.parameters.map((p) => this.parameterText(p)).join(', ');
    return [`  ${prefix}${m.name}${this.methodTypeParametersText(m)}(${params})${this.returnTypeText(m)} {`, ...m.body.map((l) => `    ${this.bodyLine(l)}`), '  }'];
  }

  bodyLine(line) {
    return line.replace(/ as [A-Za-z_][\w<>[\]|, .]*?(?=[;),]|$)/g, '');
  }

  parameterText(p) {
    return `${p.isRest ? '...' : ''}${p.name}${p.defaultValue === '' ? '' : ` = ${p.defaultValue}`}`;
  }

  returnTypeText(_m) {
    return '';
  }

  visibilityText(_m) {
    return '';
  }

  overrideText(_m) {
    return '';
  }

  signature(m) {
    const params = m.parameters.map((p) => this.parameterText(p)).join(', ');
    return `${m.isGetter ? 'get ' : ''}${m.name}${this.methodTypeParametersText(m)}(${params})${this.returnTypeText(m)}`;
  }

  methodTypeParametersText(_m) {
    return '';
  }
}

M2ES2020Class.start();
