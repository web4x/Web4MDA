import { ClassModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { M3Attribute } from '../../../../../../M3Attribute/latest/src/ts/EAM/layer2/M3Attribute.js';
import type { Init } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { M3Element } from '../../../../../../../../latest/src/ts/EAM/layer2/M3Element.js';
import { M3Method } from '../../../../../../M3Method/latest/src/ts/EAM/layer2/M3Method.js';
import { M3Relationship } from '../../../../../../M3Relationship/latest/src/ts/EAM/layer2/M3Relationship.js';

export class M3Class extends M3Element<ClassModel> {
  private relationships: M3Relationship[] = [];
  constructor() {
    super();
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { M3Element: [ClassModel] };
  }

  override init(json: Init<ClassModel> | ClassModel = this.defaults()): this {
    super.init(json);
    this.relationships = [this.contains(new M3Attribute().init()), this.contains(new M3Method().init()), this.contains(new M3Relationship().init())];
    return this;
  }

  get contained(): M3Relationship[] {
    return this.relationships;
  }

  private contains(target: M3Element): M3Relationship {
    return new M3Relationship().init({
      name: `${this.name} contains ${target.name}`,
      kind: 'contains',
      source: this.name,
      target: target.name,
      multiplicity: '0..n',
      redefines: '',
    });
  }

  protected override defaults(): Init<ClassModel> {
    return {
      name: 'M3Class',
      level: 'M3',
      language: '',
      namespace: '',
    };
  }
}

M3Class.start();
