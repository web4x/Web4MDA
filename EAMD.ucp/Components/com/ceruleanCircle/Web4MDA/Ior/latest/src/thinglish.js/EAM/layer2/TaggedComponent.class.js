import { TaggedComponentModel } from '../layer3/TaggedComponentModel.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.js/EAM/layer2/UcpComponent.class.js';

export class TaggedComponent extends UcpComponent {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static get typeParameters() {
    return ['M'];
  }

  get tag() {
    return this.model.tag ?? 0;
  }

  get json() {
    const data = this.model.data ?? '';
    return data === '' ? { tag: this.tag } : JSON.parse(data);
  }
}
