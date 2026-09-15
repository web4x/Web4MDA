import { ItemModel } from './ItemModel.class.js';
import { AttributeModel } from './AttributeModel.class.js';
import { ImportModel } from './ImportModel.class.js';
import { MethodModel } from './MethodModel.class.js';
import { RelationshipModel } from './RelationshipModel.class.js';

export class ClassModel extends ItemModel {
  level = '';
  language = '';
  isAbstract = false;
  isInterface = false;
  isEntry = false;
  superclass = '';
  interfaces = [];
  typeParameters = [];
  typeArguments = {};
  imports = [];
  attributes = [];
  methods = [];
  relationships = [];
  constructor() {
    super();
  }
}
