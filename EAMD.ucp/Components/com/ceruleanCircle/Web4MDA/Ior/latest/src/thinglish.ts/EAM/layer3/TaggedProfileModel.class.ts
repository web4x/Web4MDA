import { ItemModel } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/ItemModel.class.js';
import { TaggedComponent } from '../layer2/TaggedComponent.class.js';

export class TaggedProfileModel extends ItemModel {
  tag: number = 0;
  components: TaggedComponent[] = [];
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static get referenceEnds(): Record<string, (abstract new () => { init(json?: unknown): unknown }) | string> {
    return { components: TaggedComponent };
  }
}
