import { Model } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import type { Init } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { AttributeModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/AttributeModel.class.js';
import { FieldModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/FieldModel.class.js';
import { ClassModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ClassModel.class.js';
import { ImportModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ImportModel.class.js';
import type { M1Catalog } from '../../../../../../../M1/M1Catalog/latest/src/thinglish.ts/EAM/layer2/M1Catalog.class.js';
import type { M1Layout } from '../../../../../../../M1/M1Layout/latest/src/thinglish.ts/EAM/layer2/M1Layout.class.js';
import { M1Class } from '../../../../../../../M1/M1Class/latest/src/thinglish.ts/EAM/layer2/M1Class.class.js';
import { Mof } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer2/Mof.class.js';
import { MethodModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/MethodModel.class.js';
import { ParameterModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ParameterModel.class.js';
import { RelationshipModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/RelationshipModel.class.js';
import { UcpComponent } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';
import { M3Class } from '../../../../../../../M3/M3Class/latest/src/thinglish.ts/EAM/layer2/M3Class.class.js';
import { M2AbstractCollection } from '../../../../../../M2AbstractCollection/latest/src/thinglish.ts/EAM/layer2/M2AbstractCollection.class.js';
import { M2AbstractRelationship } from '../../../../../../M2AbstractRelationship/latest/src/thinglish.ts/EAM/layer2/M2AbstractRelationship.class.js';
import { M2ES2020Attribute } from '../../../../../../M2ES2020Attribute/latest/src/thinglish.ts/EAM/layer2/M2ES2020Attribute.class.js';
import { M2AbstractDependency } from '../../../../../../M2AbstractDependency/latest/src/thinglish.ts/EAM/layer2/M2AbstractDependency.class.js';
import { M2AbstractState } from '../../../../../../M2AbstractState/latest/src/thinglish.ts/EAM/layer2/M2AbstractState.class.js';

export class M2ES2020Class extends UcpComponent<ClassModel> {
  private layout: M1Layout | undefined = undefined;
  private catalog: M1Catalog | undefined = undefined;
  private reflectedOwners: Record<string, string> | undefined = undefined;
  private referenceEnds: Map<string, Record<string, string>> | undefined = undefined;
  private referenceHeirs: Set<string> | undefined = undefined;
  private dependencyImports: Map<string, ImportModel[]> | undefined = undefined;
  private partEnds: Map<string, Record<string, string>> | undefined = undefined;
  private partHeirs: Set<string> | undefined = undefined;
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2ES2020Class';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [ClassModel] };
  }

  get language(): string {
    return this.model.language ?? '';
  }

  get extension(): string {
    return 'js';
  }

  extensionOf(_c: ClassModel): string {
    return this.extension;
  }

  get directory(): string {
    return this.extension;
  }

  within(layout: M1Layout): this {
    this.layout = layout;
    return this;
  }

  resolving(catalog: M1Catalog): this {
    this.catalog = catalog;
    this.referenceEnds = undefined;
    this.referenceHeirs = undefined;
    this.dependencyImports = undefined;
    this.partEnds = undefined;
    this.partHeirs = undefined;
    return this;
  }

  importFileOf(i: ImportModel): string {
    return `${i.declaredBy}.js`;
  }

  specifier(c: ClassModel, i: ImportModel): string {
    const file = this.importFileOf(i);
    return this.layout === undefined ? `./${file}` : this.layout.specifier(c.name, i.declaredBy, this.directory, file);
  }

  get rendersDefaultChains(): boolean {
    return false;
  }

  get rendersReferenceEnds(): boolean {
    return true;
  }

  create(classModel: ClassModel): M1Class {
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

  private importsOf(classModel: ClassModel): ImportModel[] {
    if (this.catalog === undefined) return classModel.imports; // no catalog handed: a hand-made model carries its own import facts
    if (this.dependencyImports === undefined) this.dependencyImports = new M2AbstractDependency().init().over(this.catalog).derivedImportsOfAll(); // ONE pass, cached like the reference ends
    return this.dependencyImports.get(classModel.name) ?? classModel.imports; // a unit the catalog does not hold (a parsed OOSH script) carries its own
  }

  createExisting(catalog: M1Catalog): M1Class[] {
    this.resolving(catalog);
    return catalog.classes().map((c) => this.create(c));
  }

  async derived(_m1: M1Class, _layout: M1Layout): Promise<string[]> {
    return [];
  }

  sourceOf(c: ClassModel): string {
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

  protected override defaults(): Init<ClassModel> {
    return {
      name: 'M2ES2020Class',
      level: 'M2',
      language: 'ES2020',
      namespace: '',
    };
  }

  protected importLines(c: ClassModel): string[] {
    return c.imports.filter((i) => !i.isTypeOnly).map((i) => this.importLine(i, c));
  }

  importLine(i: ImportModel, c: ClassModel): string {
    return `import { ${i.name} } from '${this.specifier(c, i)}';`;
  }

  protected ends(c: ClassModel): RelationshipModel[] {
    return c.relationships.filter((r) => (r.kind === 'contains' || r.kind === 'containedBy' || r.kind === 'part' || r.kind === 'derived') && r.name !== '');
  }

  protected fieldEnds(c: ClassModel): RelationshipModel[] {
    return this.ends(c).filter((r) => !c.methods.some((m) => m.name === r.name));
  }

  protected fieldLines(c: ClassModel): string[] {
    const fields = c.attributes.map((a) => [this.attributeLine(a)]);
    if (c.isInterface) return fields.flat();
    const placed = [...this.fieldEnds(c).map((r) => ({ position: r.position, lines: this.relationshipFieldLines(this.end(r)) })), ...this.states(c).map((s) => ({ position: s.position, lines: [this.attributeLine(s.state)] }))];
    for (const p of placed.filter((x) => x.position >= 0).sort((x, y) => x.position - y.position)) fields.splice(p.position, 0, p.lines);
    for (const p of placed.filter((x) => x.position < 0)) fields.push(p.lines);
    return fields.flat();
  }

  get isExecutable(): boolean {
    return true;
  }

  protected states(c: ClassModel): M2AbstractState[] {
    return this.isExecutable ? c.states.map((s) => new M2AbstractState().init(s)) : [];
  }

  protected end(r: RelationshipModel): M2AbstractRelationship {
    return r.multiplicity.endsWith('n') ? new M2AbstractCollection().init(r) : new M2AbstractRelationship().init(r);
  }

  protected relationshipFieldLines(end: M2AbstractRelationship): string[] {
    return [`  ${end.name} = ${end.initializer !== '' ? end.initializer : end.isMany ? '[]' : 'null'};`];
  }

  protected relationshipMemberLines(_end: M2AbstractRelationship, _c: ClassModel): string[] {
    return [];
  }

  protected typeAliasLines(_c: ClassModel): string[] {
    return [];
  }

  protected renders(m: MethodModel): boolean {
    return !m.isAbstract;
  }

  protected implementsLines(c: ClassModel): string[] {
    if (c.interfaces.length === 0) return [];
    const own = c.interfaces.map((i) => this.bare(i)).join(', ');
    return ['', `  static ${this.overrideKeyword(c)}get implements()${this.implementsReturnType()} {`, `    return [${own}];`, '  }'];
  }

  protected namespaceLines(c: ClassModel): string[] {
    return ['', `  static ${this.overrideKeyword(c)}get namespace()${this.namespaceReturnType()} {`, `    return '${c.namespace}';`, '  }'];
  }

  protected componentLines(c: ClassModel): string[] {
    const component = this.owners()[c.name] ?? '';
    if (component === '') return [];
    return ['', `  static ${this.overrideKeyword(c)}get component()${this.namespaceReturnType()} {`, `    return '${component}';`, '  }'];
  }

  protected owners(): Record<string, string> {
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

  protected namespaceReturnType(): string {
    return '';
  }

  protected overrideKeyword(_c: ClassModel): string {
    return '';
  }

  protected implementsReturnType(): string {
    return '';
  }

  protected classHeader(c: ClassModel): string {
    return `export class ${c.name}${c.superclass === '' ? '' : ` extends ${this.bare(c.superclass)}`} {`;
  }

  protected bare(type: string): string {
    return type.replace(/<.*>$/, '');
  }

  protected templateLines(c: ClassModel): string[] {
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

  protected typeParametersReturnType(): string {
    return '';
  }

  protected typeArgumentsReturnType(): string {
    return '';
  }

  protected referencesLines(c: ClassModel): string[] {
    const ends = Object.entries(this.endsOf(c.name));
    if (ends.length === 0) return [];
    const record = ends.map(([end, to]) => `${end}: ${/^[A-Za-z_]\w*$/.test(to) ? to : `'${to}'`}`).join(', ');
    return ['', `  static ${this.inheritsReferences(c.name) ? this.overrideKeyword(c) : ''}get referenceEnds()${this.referencesReturnType()} {`, `    return { ${record} };`, '  }'];
  }

  protected referencesReturnType(): string {
    return '';
  }

  private endsOf(name: string): Record<string, string> {
    if (this.referenceEnds === undefined) this.referenceEnds = this.catalog === undefined ? new Map() : this.catalog.referenceEnds();
    return this.referenceEnds.get(name) ?? {};
  }

  private inheritsReferences(name: string): boolean {
    if (this.referenceHeirs === undefined) this.referenceHeirs = this.catalog === undefined ? new Set() : this.catalog.referenceHeirs();
    return this.referenceHeirs.has(name);
  }

  protected partsLines(c: ClassModel): string[] {
    const parts = Object.entries(this.partsOf(c.name));
    if (parts.length === 0) return [];
    const record = parts.map(([end, part]) => `${end}: '${part}'`).join(', ');
    return ['', `  static ${this.inheritsParts(c.name) ? this.overrideKeyword(c) : ''}get partEnds()${this.partsReturnType()} {`, `    return { ${record} };`, '  }'];
  }

  protected derivedLines(c: ClassModel): string[] {
    const derived = c.relationships.filter((r) => r.kind === 'derived' && r.name !== '');
    if (derived.length === 0) return [];
    const record = derived.map((r) => `${r.name}: '${r.target.replace(/<.*>$/, '')}'`).join(', ');
    return ['', `  static get derivedEnds()${this.partsReturnType()} {`, `    return { ${record} };`, '  }'];
  }

  protected partsReturnType(): string {
    return '';
  }

  private partsOf(name: string): Record<string, string> {
    if (this.partEnds === undefined) this.partEnds = this.catalog === undefined ? new Map() : this.catalog.partEnds();
    return this.partEnds.get(name) ?? {};
  }

  private inheritsParts(name: string): boolean {
    if (this.partHeirs === undefined) this.partHeirs = this.catalog === undefined ? new Set() : this.catalog.partHeirs();
    return this.partHeirs.has(name);
  }

  protected attributeLine(a: FieldModel): string {
    return `  ${new M2ES2020Attribute().init(a).toSource()}`;
  }

  protected constructorLines(c: ClassModel): string[] {
    const ctor = c.superclass === '' ? ['  constructor() {}'] : ['  constructor() {', '    super();', '  }'];
    return [...ctor, ...this.namespaceLines(c), ...this.componentLines(c), ...this.implementsLines(c), ...this.templateLines(c), ...this.referencesLines(c), ...this.partsLines(c), ...this.derivedLines(c)];
  }

  protected methodLines(m: MethodModel, _c: ClassModel): string[] {
    const prefix = `${this.visibilityText(m)}${m.isStatic ? 'static ' : ''}${this.overrideText(m)}${m.isAsync ? 'async ' : ''}${m.isGetter ? 'get ' : ''}`;
    const params = m.parameters.map((p) => this.parameterText(p)).join(', ');
    return [`  ${prefix}${m.name}${this.methodTypeParametersText(m)}(${params})${this.returnTypeText(m)} {`, ...m.body.map((l) => `    ${this.bodyLine(l)}`), '  }'];
  }

  protected bodyLine(line: string): string {
    return line.replace(/ as [A-Za-z_][\w<>[\]|, .]*?(?=[;),]|$)/g, '');
  }

  protected parameterText(p: ParameterModel): string {
    return `${p.isRest ? '...' : ''}${p.name}${p.defaultValue === '' ? '' : ` = ${p.defaultValue}`}`;
  }

  protected returnTypeText(_m: MethodModel): string {
    return '';
  }

  protected visibilityText(_m: MethodModel): string {
    return '';
  }

  protected overrideText(_m: MethodModel): string {
    return '';
  }

  protected signature(m: MethodModel): string {
    const params = m.parameters.map((p) => this.parameterText(p)).join(', ');
    return `${m.isGetter ? 'get ' : ''}${m.name}${this.methodTypeParametersText(m)}(${params})${this.returnTypeText(m)}`;
  }

  protected methodTypeParametersText(_m: MethodModel): string {
    return '';
  }
}

M2ES2020Class.start();
