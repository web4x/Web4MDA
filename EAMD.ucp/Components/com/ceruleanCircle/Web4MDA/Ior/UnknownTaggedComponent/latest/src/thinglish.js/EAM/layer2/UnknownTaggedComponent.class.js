import { TaggedComponent } from '../../../../../../latest/src/thinglish.js/EAM/layer2/TaggedComponent.class.js';
import { TaggedComponentModel } from '../../../../../../latest/src/thinglish.js/EAM/layer3/TaggedComponentModel.class.js';

export class UnknownTaggedComponent extends TaggedComponent {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.Ior.UnknownTaggedComponent';
  }

  static get typeArguments() {
    return { TaggedComponent: [TaggedComponentModel] };
  }
}

UnknownTaggedComponent.start();
