import { Model } from '../../Model.js';
import type { Init } from '../../Model.js';
import { RelationshipModel } from '../../RelationshipModel.js';
import { UcpComponent } from '../../UcpComponent.js';
import { M3Relationship } from '../M3/M3Relationship.js';

/**
 * M2 — a relationship end, language-independent (the PIM of a relationship): `name: target multiplicity`,
 * e.g. `parent: Tree 0..1`. Multiplicity `0..1` by default — ONE other thing, or none. An instance of
 * M3Relationship; the per-language relationship classes will extend THIS and render it in their syntax.
 */
export class M2AbstractRelationship extends UcpComponent<RelationshipModel> {
  constructor() {
    super();
  }

  /** An instance of this M2 relationship, created by M3Relationship (M2 uses M3 to instantiate itself). */
  static create(model?: Model): M2AbstractRelationship {
    return new M3Relationship().init().instantiate(M2AbstractRelationship, model);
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

  /** The inherited end this one narrows, or '' (UML redefinition). */
  get redefines(): string {
    return this.relationship.redefines;
  }

  get multiplicity(): RelationshipModel['multiplicity'] {
    return this.relationship.multiplicity === '' ? '0..1' : this.relationship.multiplicity;
  }

  /** Many targets (`0..n`, `1..n`) or at most one (`0..1`, `1`)? A collection answers true. */
  get isMany(): boolean {
    return this.multiplicity.endsWith('n');
  }

  /** May the end be empty (`0..1`, `0..n`)? */
  get isOptional(): boolean {
    return this.multiplicity.startsWith('0');
  }

  /** The relationship end as a language-independent fact: `name: Target multiplicity`. */
  toSource(): string {
    return `${this.name}: ${this.target} ${this.multiplicity}`;
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [RelationshipModel] };
  }

  protected override defaults(): Init<RelationshipModel> {
    return {
      name: '',
      kind: '',
      source: '',
      target: '',
      multiplicity: '0..1',
      redefines: '',
    };
  }
}
