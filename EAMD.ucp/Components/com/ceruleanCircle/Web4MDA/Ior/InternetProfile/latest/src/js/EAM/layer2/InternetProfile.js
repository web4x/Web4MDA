import { InternetProfileModel } from '../layer3/InternetProfileModel.js';
import { ObjectKey } from '../../../../../../ObjectKey/latest/src/js/EAM/layer2/ObjectKey.js';
import { TaggedProfile } from '../../../../../../latest/src/js/EAM/layer2/TaggedProfile.js';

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
