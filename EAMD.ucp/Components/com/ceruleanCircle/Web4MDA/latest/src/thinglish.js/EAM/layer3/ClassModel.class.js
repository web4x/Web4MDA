import { Defaults } from '../layer2/Defaults.class.js';
import { ItemModel } from './ItemModel.class.js';
import { AttributeModel } from './AttributeModel.class.js';
import { ImportModel } from './ImportModel.class.js';
import { MethodModel } from './MethodModel.class.js';
import { RelationshipModel } from './RelationshipModel.class.js';
import { TypeAliasModel } from './TypeAliasModel.class.js';

export class ClassModel extends ItemModel {
  level = '';
  language = '';
  namespace = '';
  component = '';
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
  constructor() {
    super();
  }

  static get namespace() {
    return 'Web4MDA';
  }

  static get component() {
    return 'Web4MDA';
  }

  static get partEnds() {
    return { imports: 'ImportModel', attributes: 'AttributeModel', methods: 'MethodModel', relationships: 'RelationshipModel', typeAliases: 'TypeAliasModel' };
  }

  get superclass() {
    const g = this.relationships.find((r) => r.kind === 'generalization');
    if (g === undefined) return '';
    return this.bound(g.target);
  }

  get interfaces() {
    return this.relationships.filter((r) => r.kind === 'realization').map((r) => this.bound(r.target));
  }

  get sourceUnit() {
    return [...this.namespace.split('.').slice(1), this.name].join('/'); // the namespace is RELATIVE: its root segment IS the package (I4c)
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
