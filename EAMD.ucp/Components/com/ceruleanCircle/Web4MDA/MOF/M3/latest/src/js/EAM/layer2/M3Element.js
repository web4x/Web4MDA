import { Model } from '../../../../../../../latest/src/js/EAM/layer3/Model.js';
import { UcpComponent } from '../../../../../../../latest/src/js/EAM/layer2/UcpComponent.js';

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
