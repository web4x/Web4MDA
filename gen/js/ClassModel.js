import { ItemModel } from './ItemModel.js';
import { AttributeModel } from './AttributeModel.js';
import { ImportModel } from './ImportModel.js';
import { MethodModel } from './MethodModel.js';
import { RelationshipModel } from './RelationshipModel.js';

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
