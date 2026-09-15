import { ItemModel } from './ItemModel.js';
import { AttributeModel } from './AttributeModel.js';
import { ImportModel } from './ImportModel.js';
import { MethodModel } from './MethodModel.js';
import { RelationshipModel } from './RelationshipModel.js';

/**
 * The model of a class at any MOF level.
 * M3: the class of classes · M2: a language's class concept · M1: a concrete class of this repo.
 * `language` is a plain string: languages are OBJECTS (each M2<Lang>Class owns its name), never an enum here — a new target edits no shared model (mof.md, wire-in contract).
 */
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
