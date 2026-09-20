import { ClassModel } from '../../ClassModel.js';
import { RelationshipModel } from '../../RelationshipModel.js';
import { M3Attribute } from './M3Attribute.js';
import type { Init } from '../../Model.js';
import { M3Element } from './M3Element.js';
import { M3Method } from './M3Method.js';
import { M3Relationship } from './M3Relationship.js';

/**
 * M3 — the class of classes (MOF meta-metamodel). Its instances are the M2 class concepts
 * (language-independent and per language), which create themselves through `instantiate`.
 * A class CONTAINS attributes, methods and relationships — held as M3 relationships, not as bare arrays.
 */
export class M3Class extends M3Element<ClassModel> {
  private relationships: M3Relationship[] = [];

  constructor() {
    super();
  }

  override init(json: Init<ClassModel> | ClassModel = this.defaults()): this {
    super.init(json);
    this.relationships = [this.contains(new M3Attribute().init()), this.contains(new M3Method().init()), this.contains(new M3Relationship().init())];
    return this;
  }

  /** The relationships this class of classes has to the other M3 elements: what a class contains. */
  get contained(): M3Relationship[] {
    return this.relationships;
  }

  private contains(target: M3Element): M3Relationship {
    return new M3Relationship().init(
      new RelationshipModel().init({
        name: `${this.name} contains ${target.name}`,
        kind: 'contains',
        source: this.name,
        target: target.name,
        multiplicity: '0..n',
        redefines: '',
      }),
    );
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { M3Element: [ClassModel] };
  }

  protected override defaults(): Init<ClassModel> {
    return {
      name: 'M3Class',
      level: 'M3',
      language: '',
    };
  }
}
