import { InternetProfileModel } from '../layer3/InternetProfileModel.class.js';
import { ObjectKey } from '../../../../../../ObjectKey/latest/src/thinglish.ts/EAM/layer2/ObjectKey.class.js';
import { TaggedProfile } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/TaggedProfile.class.js';

export class InternetProfile extends TaggedProfile<InternetProfileModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior.InternetProfile';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { TaggedProfile: [InternetProfileModel] };
  }

  get address(): string {
    return `${this.model.host ?? ''}:${this.model.port ?? 0}`;
  }

  get objectKey(): ObjectKey | null {
    return this.model.objectKey ?? null;
  }
}

InternetProfile.start();
