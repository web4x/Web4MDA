import { InternetProfileModel } from '../../../../../../../latest/src/js/EAM/layer3/InternetProfileModel.js';
import { ObjectKey } from '../../../../../../ObjectKey/latest/src/js/EAM/layer2/ObjectKey.js';
import { TaggedProfile } from '../../../../../../latest/src/js/EAM/layer2/TaggedProfile.js';

export class InternetProfile extends TaggedProfile {
  constructor() {
    super();
  }

  static get typeArguments() {
    return { TaggedProfile: [InternetProfileModel] };
  }

  get address() {
    return `${this.model.host ?? ''}:${this.model.port ?? 0}`;
  }

  get objectKey() {
    return this.model.objectKey;
  }
}

InternetProfile.start();
