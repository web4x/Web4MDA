import { TaggedComponent } from '../../../../../../latest/src/js/EAM/layer2/TaggedComponent.js';
import { TaggedComponentModel } from '../../../../../../latest/src/js/EAM/layer3/TaggedComponentModel.js';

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
