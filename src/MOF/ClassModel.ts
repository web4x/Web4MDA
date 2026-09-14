import { TypedModel } from '../TypedModel.js';
import { AttributeModel } from './AttributeModel.js';
import { MethodModel } from './MethodModel.js';

/**
 * The model of a class at any MOF level.
 * M3: the class of classes · M2: a language's class concept · M1: a concrete class of this repo.
 */
export class ClassModel extends TypedModel {
  level: 'M1' | 'M2' | 'M3' | '' = '';
  language: 'TypeScript' | 'ES2020' | 'PlantUML' | 'Mermaid' | '' = '';
  isAbstract = false;
  isEntry = false;
  superclass = '';
  imports: string[] = [];
  attributes: AttributeModel[] = [];
  methods: MethodModel[] = [];

  constructor() {
    super();
  }
}
