import { Model } from '../layer3/Model.class.js';
import { UcpComponent } from './UcpComponent.class.js';

export abstract class M3Element<M extends Model = Model> extends UcpComponent<M> {
  constructor() {
    super();
  }

  static override get typeParameters(): string[] {
    return ['M'];
  }
}

M3Element.start();
