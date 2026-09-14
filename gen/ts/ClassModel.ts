import { TypedModel } from './TypedModel.js';
import { AttributeModel } from './AttributeModel.js';
import { MethodModel } from './MethodModel.js';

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
