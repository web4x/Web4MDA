import { ItemModel } from './ItemModel.js';
import { AttributeModel } from './AttributeModel.js';
import { ImportModel } from './ImportModel.js';
import { MethodModel } from './MethodModel.js';
import { RelationshipModel } from './RelationshipModel.js';

export class ClassModel extends ItemModel {
  level: 'M1' | 'M2' | 'M3' | '' = '';
  language = '';
  isAbstract = false;
  isInterface = false;
  isEntry = false;
  superclass = '';
  interfaces: string[] = [];
  typeParameters: string[] = [];
  typeArguments: Record<string, string[]> = {};
  imports: ImportModel[] = [];
  attributes: AttributeModel[] = [];
  methods: MethodModel[] = [];
  relationships: RelationshipModel[] = [];
  constructor() {
    super();
  }
}
