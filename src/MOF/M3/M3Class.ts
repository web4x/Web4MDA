import { ClassModel } from '../ClassModel.js';
import { M3Element } from './M3Element.js';

/**
 * M3 — the class of classes (MOF meta-metamodel). Its instances are the M2 class concepts
 * (language-independent and per language), which create themselves through `instantiate`.
 */
export class M3Class extends M3Element {
  constructor() {
    super();
  }

  protected defaultModel(): ClassModel {
    const c = new ClassModel();
    c.name = 'M3Class';
    c.level = 'M3';
    return c;
  }
}
