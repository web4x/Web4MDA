import { TaggedComponent } from '../../../../../../latest/src/ts/EAM/layer2/TaggedComponent.js';
import { TaggedComponentModel } from '../../../../../../latest/src/ts/EAM/layer3/TaggedComponentModel.js';

export class UnknownTaggedComponent extends TaggedComponent<TaggedComponentModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior.UnknownTaggedComponent';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { TaggedComponent: [TaggedComponentModel] };
  }
}

UnknownTaggedComponent.start();
