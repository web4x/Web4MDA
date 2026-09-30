import { Model } from '../layer3/Model.class.js';
import { UcpComponent } from './UcpComponent.class.js';

export class M3Element extends UcpComponent {
  constructor() {
    super();
  }

  static get typeParameters() {
    return ['M'];
  }
}

M3Element.start();
