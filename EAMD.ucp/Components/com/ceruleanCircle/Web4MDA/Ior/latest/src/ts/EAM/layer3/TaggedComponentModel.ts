import { ItemModel } from '../../../../../../latest/src/ts/EAM/layer3/ItemModel.js';

export class TaggedComponentModel extends ItemModel {
  tag: number = 0;
  data: string = '';
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }
}
