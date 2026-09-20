import { Model } from '../../Model.js';
import { M3Attribute } from '../M3/M3Attribute.js';
import { M2AbstractAttribute } from './M2AbstractAttribute.js';

/** M2 — the same attribute in Mermaid classDiagram: `-`/`+` visibility, `Type name` (generics as `~`), no initializer. */
export class M2MermaidAttribute extends M2AbstractAttribute {
  constructor() {
    super();
  }

  static override create(model?: Model): M2MermaidAttribute {
    return new M3Attribute().init().instantiate(M2MermaidAttribute, model);
  }

  override toSource(): string {
    const a = this.attribute;
    const type = a.type === '' ? '' : `${a.type.replace(/[<>[\]]/g, '~')} `;
    return `${a.visibility === 'private' ? '-' : a.visibility === 'protected' ? '#' : '+'}${type}${a.name}${a.isStatic ? '$' : ''}`;
  }
}
