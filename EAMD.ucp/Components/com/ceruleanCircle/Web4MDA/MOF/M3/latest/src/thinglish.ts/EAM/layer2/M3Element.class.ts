import { Model } from '../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { UcpComponent } from '../../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';

export abstract class M3Element<M extends Model = Model> extends UcpComponent<M> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3';
  }

  static override get typeParameters(): string[] {
    return ['M'];
  }
}

M3Element.start();
