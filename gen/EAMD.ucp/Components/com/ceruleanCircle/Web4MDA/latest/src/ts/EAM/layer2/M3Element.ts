import { Model } from '../layer3/Model.js';
import { UcpComponent } from './UcpComponent.js';

export abstract class M3Element<M extends Model = Model> extends UcpComponent<M> {
  constructor() {
    super();
  }

  static override get typeParameters(): string[] {
    return ['M'];
  }
}

M3Element.start();
