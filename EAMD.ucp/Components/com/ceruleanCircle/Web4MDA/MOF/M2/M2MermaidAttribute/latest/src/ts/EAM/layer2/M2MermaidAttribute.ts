import { Model } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { M3Attribute } from '../../../../../../../M3/M3Attribute/latest/src/ts/EAM/layer2/M3Attribute.js';
import { M2AbstractAttribute } from '../../../../../../M2AbstractAttribute/latest/src/ts/EAM/layer2/M2AbstractAttribute.js';

/** M2 — the same attribute in Mermaid classDiagram: `-`/`+` visibility, `Type name` (generics as `~`), no initializer. */
export class M2MermaidAttribute extends M2AbstractAttribute {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2MermaidAttribute';
  }

  override toSource(): string {
    const a = this.attribute;
    const type = this.notationType === '' ? '' : `${this.notationType.replace(/[<[\]]|(?<!=)>/g, '~')} `; // spec/puml.md rule 1 parity: the declared or derived type; a function type's `=>` keeps its `>`
    return `${a.visibility === 'private' ? '-' : a.visibility === 'protected' ? '#' : '+'}${type}${a.name}${a.isStatic ? '$' : ''}`;
  }
}

M2MermaidAttribute.start();
