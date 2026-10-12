import { TaggedComponentModel } from '../layer3/TaggedComponentModel.js';
import { UcpComponent } from '../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

export abstract class TaggedComponent<M extends TaggedComponentModel = TaggedComponentModel> extends UcpComponent<M> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static override get typeParameters(): string[] {
    return ['M'];
  }

  get tag(): number {
    return this.model.tag ?? 0;
  }

  get json(): Record<string, unknown> {
    const data = this.model.data ?? '';
    return data === '' ? { tag: this.tag } : JSON.parse(data);
  }
}
