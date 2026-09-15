import { ItemModel } from './ItemModel.js';
import { AttributeModel } from './AttributeModel.js';
import { MethodModel } from './MethodModel.js';

export class ClassModel extends ItemModel {
  level: 'M1' | 'M2' | 'M3' | '' = '';
  language: 'TypeScript' | 'ES2020' | 'Thinglish' | 'PlantUML' | 'Mermaid' | '' = '';
  isAbstract = false;
  isInterface = false;
  isEntry = false;
  superclass = '';
  interfaces: string[] = [];
  imports: string[] = [];
  attributes: AttributeModel[] = [];
  methods: MethodModel[] = [];
  constructor() {
    super();
  }
}
