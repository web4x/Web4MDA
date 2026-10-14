import { RelationshipModel } from '../../../../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';
import type { Init } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { M3Element } from '../../../../../../latest/src/ts/EAM/layer2/M3Element.js';

/**
 * M3 — the class of relationships between elements: `<source> <kind> <target>`, e.g. a class CONTAINS
 * attributes and methods (Tron). An M3 element is not a list of parts; the parts are held by a relationship
 * that is itself an element. Its instances are the M2 relationship concepts (a language's class contains
 * that language's attributes) — each constructed like any class, `new M2X().init(model?)` (no factory, spec/mof-self.md AC1).
 */
export class M3Relationship extends M3Element<RelationshipModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3.M3Relationship';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { M3Element: [RelationshipModel] };
  }

  get kind(): RelationshipModel['kind'] {
    return this.model.kind ?? '';
  }

  get source(): string {
    return this.model.source ?? '';
  }

  get target(): string {
    return this.model.target ?? '';
  }

  /** The OPPOSITE end of a bidirectional relationship, named `name`, DERIVED (never stored): source and target swapped. */
  opposite(name: string): RelationshipModel {
    return new RelationshipModel().init({
      name: name,
      kind: this.kind,
      source: this.target,
      target: this.source,
      multiplicity: '0..n',
      redefines: '',
      type: '',
      visibility: 'public',
      initializer: '',
    });
  }

  protected override defaults(): Init<RelationshipModel> {
    return {
      name: 'M3Relationship',
      kind: '',
      source: '',
      target: '',
      multiplicity: '',
      redefines: '',
      type: '',
      visibility: 'public',
      initializer: '',
    };
  }
}

M3Relationship.start();
