import { Defaults } from '../layer2/Defaults.class.js';
import { ItemModel } from './ItemModel.class.js';
import { AttributeModel } from './AttributeModel.class.js';
import { ImportModel } from './ImportModel.class.js';
import { MethodModel } from './MethodModel.class.js';
import { RelationshipModel } from './RelationshipModel.class.js';
import { StateModel } from './StateModel.class.js';
import { TypeAliasModel } from './TypeAliasModel.class.js';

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

  get interfaces(): string[] {
    return this.relationships.filter((r) => r.kind === 'realization').map((r) => this.bound(r.target));
  }

  sourceUnit(packageQualifiedName: string): string {
    const root = packageQualifiedName.split('.'); // the package QUALIFIED name (M1Catalog.packageQualifiedName) — ALL its segments are dropped, never one by assumption (P2a)
    const segments = this.namespace.split('.');
    if (`${this.namespace}.${this.name}` === packageQualifiedName) return this.name; // the PACKAGE sits AT the root it defines (rule 7a: its namespace is one level above its qualified name) — its unit is the root's own
    if (segments.slice(0, root.length).join('.') !== packageQualifiedName) throw new Error(`ClassModel.sourceUnit: ${this.name}'s namespace '${this.namespace}' is not rooted at the package '${packageQualifiedName}'`);
    return [...segments.slice(root.length), this.name].join('/');
  }

  private bound(target: string): string {
    const args = this.typeArguments[target];
    if (args === undefined) return target;
    return `${target}<${args.join(', ')}>`;
  }

  instanceIor(address: string, uuid: string): string {
    const type = this.namespace === '' ? this.name : `${this.namespace}.${this.name}`;
    return `ior:instance://${address}/${type}.${this.version}/${uuid}`;
  }
}
