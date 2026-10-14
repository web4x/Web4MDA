import { InternetProfileModel } from '../layer3/InternetProfileModel.class.js';
import { ObjectKey } from '../../../../../../ObjectKey/latest/src/thinglish.js/EAM/layer2/ObjectKey.class.js';
import { TaggedProfile } from '../../../../../../latest/src/thinglish.js/EAM/layer2/TaggedProfile.class.js';

export class InternetProfile extends TaggedProfile {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.Ior.InternetProfile';
  }

  static get typeArguments() {
    return { TaggedProfile: [InternetProfileModel] };
  }

  get address() {
    return `${this.model.host ?? ''}:${this.model.port ?? 0}`;
  }

  get objectKey() {
    return this.model.objectKey ?? null;
  }
}

InternetProfile.start();
