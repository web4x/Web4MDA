import { RelationshipModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/RelationshipModel.class.js';
import type { Init } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { M3Element } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/M3Element.class.js';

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
