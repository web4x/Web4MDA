import { ClassModel } from '../../ClassModel.js';
import { RelationshipModel } from '../../RelationshipModel.js';
import { M3Attribute } from './M3Attribute.js';
import { M3Element } from './M3Element.js';
import { M3Method } from './M3Method.js';
import { M3Relationship } from './M3Relationship.js';

/**
 * M3 — the class of classes (MOF meta-metamodel). Its instances are the M2 class concepts
 * (language-independent and per language), which create themselves through `instantiate`.
 * A class CONTAINS attributes, methods and relationships — held as M3 relationships, not as bare arrays.
 */
export class M3Class extends M3Element {
  private relationships: M3Relationship[] = [];

  constructor() {
    super();
  }

  override init(model: ClassModel = this.defaultModel()): this {
    super.init(model);
    this.relationships = [this.contains(new M3Attribute().init()), this.contains(new M3Method().init()), this.contains(new M3Relationship().init())];
    return this;
  }

  /** The relationships this class of classes has to the other M3 elements: what a class contains. */
  get contained(): M3Relationship[] {
    return this.relationships;
  }

  private contains(target: M3Element): M3Relationship {
    const r = new RelationshipModel();
    r.kind = 'contains';
    r.source = this.name;
    r.target = target.name;
    r.name = `${r.source} ${r.kind} ${r.target}`;
    return new M3Relationship().init(r);
  }

  protected override defaultModel(): ClassModel {
    const c = new ClassModel();
    c.name = 'M3Class';
    c.level = 'M3';
    return c;
  }
}
