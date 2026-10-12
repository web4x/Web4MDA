import { Model } from '../../../../../../../latest/src/thinglish.js/EAM/layer3/Model.class.js';
import { UcpComponent } from '../../../../../../../latest/src/thinglish.js/EAM/layer2/UcpComponent.class.js';

export class M3Element extends UcpComponent {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3';
  }

  static get typeParameters() {
    return ['M'];
  }
}

M3Element.start();
