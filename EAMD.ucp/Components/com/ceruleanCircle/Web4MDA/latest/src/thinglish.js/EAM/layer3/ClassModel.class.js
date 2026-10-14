import { Defaults } from '../layer2/Defaults.class.js';
import { ItemModel } from './ItemModel.class.js';
import { AttributeModel } from './AttributeModel.class.js';
import { ImportModel } from './ImportModel.class.js';
import { MethodModel } from './MethodModel.class.js';
import { RelationshipModel } from './RelationshipModel.class.js';
import { StateModel } from './StateModel.class.js';
import { TypeAliasModel } from './TypeAliasModel.class.js';

export class ClassModel extends ItemModel {
  level = '';
  language = '';
  namespace = '';
  version = Defaults.version;
  isAbstract = false;
  isInterface = false;
  isEntry = false;
  typeParameters = [];
  typeArguments = {};
  imports = [];
  attributes = [];
  methods = [];
  relationships = [];
  typeAliases = [];
  states = [];
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get partEnds() {
    return { attributes: 'AttributeModel', methods: 'MethodModel', relationships: 'RelationshipModel', typeAliases: 'TypeAliasModel', states: 'StateModel' };
  }

  static get derivedEnds() {
    return { imports: 'ImportModel' };
  }

  get superclass() {
    const g = this.relationships.find((r) => r.kind === 'generalization');
    if (g === undefined) return '';
    return this.bound(g.target);
  }

  get interfaces() {
    return this.relationships.filter((r) => r.kind === 'realization').map((r) => this.bound(r.target));
  }

  sourceUnit(packageQualifiedName) {
    const root = packageQualifiedName.split('.'); // the package QUALIFIED name (M1Catalog.packageQualifiedName) — ALL its segments are dropped, never one by assumption (P2a)
    const segments = this.namespace.split('.');
    if (`${this.namespace}.${this.name}` === packageQualifiedName) return this.name; // the PACKAGE sits AT the root it defines (rule 7a: its namespace is one level above its qualified name) — its unit is the root's own
    if (segments.slice(0, root.length).join('.') !== packageQualifiedName) throw new Error(`ClassModel.sourceUnit: ${this.name}'s namespace '${this.namespace}' is not rooted at the package '${packageQualifiedName}'`);
    return [...segments.slice(root.length), this.name].join('/');
  }

  bound(target) {
    const args = this.typeArguments[target];
    if (args === undefined) return target;
    return `${target}<${args.join(', ')}>`;
  }

  instanceIor(address, uuid) {
    const type = this.namespace === '' ? this.name : `${this.namespace}.${this.name}`;
    return `ior:instance://${address}/${type}.${this.version}/${uuid}`;
  }
}
