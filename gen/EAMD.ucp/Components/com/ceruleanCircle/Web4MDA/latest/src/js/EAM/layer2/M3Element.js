import { Model } from '../layer3/Model.js';
import { UcpComponent } from './UcpComponent.js';

export class M3Element extends UcpComponent {
  constructor() {
    super();
  }

  static get typeParameters() {
    return ['M'];
  }
}

M3Element.start();
