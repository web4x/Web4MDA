import { RelationshipModel } from '../../RelationshipModel.js';
import { M3Element } from './M3Element.js';

/**
 * M3 — the class of relationships between elements: `<source> <kind> <target>`, e.g. a class CONTAINS
 * attributes and methods (Tron). An M3 element is not a list of parts; the parts are held by a relationship
 * that is itself an element. Its instances are the M2 relationship concepts (a language's class contains
 * that language's attributes), which create themselves through `instantiate`.
 */
export class M3Relationship extends M3Element {
  constructor() {
    super();
  }

  get relationship(): RelationshipModel {
    return this.model instanceof RelationshipModel ? this.model : new RelationshipModel();
  }

  get kind(): RelationshipModel['kind'] {
    return this.relationship.kind;
  }

  get source(): string {
    return this.relationship.source;
  }

  get target(): string {
    return this.relationship.target;
  }

  protected override defaultModel(): RelationshipModel {
    return new RelationshipModel().init({
      name: 'M3Relationship',
      kind: '',
      source: '',
      target: '',
      multiplicity: '',
      redefines: '',
    });
  }
}
