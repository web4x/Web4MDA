import { Defaults } from '../layer2/Defaults.js';
import { ItemModel } from './ItemModel.js';
import { AttributeModel } from './AttributeModel.js';
import { ImportModel } from './ImportModel.js';
import { MethodModel } from './MethodModel.js';
import { RelationshipModel } from './RelationshipModel.js';
import { StateModel } from './StateModel.js';
import { TypeAliasModel } from './TypeAliasModel.js';

/**
 * The model of a class at any MOF level.
 * M3: the class of classes · M2: a language's class concept · M1: a concrete class of this repo.
 * `superclass` and `interfaces` are DERIVED from `relationships` (generalization / realization) — the hierarchy is
 * modelled, never a string. `language` is a plain string: languages are OBJECTS (each M2<Lang>Class owns its name), never an enum here — a new target edits no shared model (mof.md, wire-in contract).
 */
export class ClassModel extends ItemModel {
  level: 'M1' | 'M2' | 'M3' | '' = '';
  language: string = '';
  namespace: string = '';
  version: string = Defaults.version;
  isAbstract: boolean = false;
  isInterface: boolean = false;
  isEntry: boolean = false;
  typeParameters: string[] = [];
  typeArguments: Record<string, string[]> = {};
  imports: ImportModel[] = [];
  attributes: AttributeModel[] = [];
  methods: MethodModel[] = [];
  relationships: RelationshipModel[] = [];
  typeAliases: TypeAliasModel[] = [];
  states: StateModel[] = [];

  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  /** The class this one extends — derived from its `generalization` relationship, bound (`Container<Unit>`); '' for a root. */
  /** S2 (spec/model-json.md storage rule C): this model's PART members → part class name, generated from M1Catalog.partEnds. */
  static override get partEnds(): Record<string, string> {
    return { attributes: 'AttributeModel', methods: 'MethodModel', relationships: 'RelationshipModel', typeAliases: 'TypeAliasModel', states: 'StateModel' };
  }

  static get derivedEnds(): Record<string, string> {
    return { imports: 'ImportModel' };
  }

  get superclass(): string {
    const g = this.relationships.find((r) => r.kind === 'generalization');
    if (g === undefined) return '';
    return this.bound(g.target);
  }

  /** The interfaces this class implements — derived from its `realization` relationships, bound (`Container<File>`). */
  get interfaces(): string[] {
    return this.relationships.filter((r) => r.kind === 'realization').map((r) => this.bound(r.target));
  }

  /** Where this class's source unit is below `src/`, DERIVED from its namespace (`MOF.M3` → `MOF/M3/M3Class`) — never stored. */
  sourceUnit(packageQualifiedName: string): string {
    const root = packageQualifiedName.split('.'); // the package QUALIFIED name (M1Catalog.packageQualifiedName) — ALL its segments are dropped, never one by assumption (P2a)
    const segments = this.namespace.split('.');
    if (`${this.namespace}.${this.name}` === packageQualifiedName) return this.name; // the PACKAGE sits AT the root it defines (rule 7a: its namespace is one level above its qualified name) — its unit is the root's own
    if (segments.slice(0, root.length).join('.') !== packageQualifiedName) throw new Error(`ClassModel.sourceUnit: ${this.name}'s namespace '${this.namespace}' is not rooted at the package '${packageQualifiedName}'`);
    return [...segments.slice(root.length), this.name].join('/');
  }

  /** A target with the type arguments this class binds it to, as TypeScript writes it. */
  private bound(target: string): string {
    const args = this.typeArguments[target];
    if (args === undefined) return target;
    return `${target}<${args.join(', ')}>`;
  }

  /** The instance IOR of a unit of THIS class (spec/ior.md rule 8): the ONE place the form is spelled — UcpUnit.ownIor asks its own class here; the store asks the class of the component INCORPORATING a stored model (plan 2026-10-11 rulings 3 + 4, P4; ruling D STRUCK). */
  instanceIor(address: string, uuid: string): string {
    const type = this.namespace === '' ? this.name : `${this.namespace}.${this.name}`;
    return `ior:instance://${address}/${type}.${this.version}/${uuid}`;
  }
}
