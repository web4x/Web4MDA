import { TypedModel } from './TypedModel.js';
import { AttributeModel } from './AttributeModel.js';
import { MethodModel } from './MethodModel.js';

export class ClassModel extends TypedModel {
  level = '';
  language = '';
  isAbstract = false;
  isEntry = false;
  superclass = '';
  imports = [];
  attributes = [];
  methods = [];
  constructor() {
    super();
  }
}
