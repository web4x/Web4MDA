import { InternetProfileModel } from '../layer3/InternetProfileModel.js';
import { ObjectKey } from '../../../../../../ObjectKey/latest/src/ts/EAM/layer2/ObjectKey.js';
import { TaggedProfile } from '../../../../../../latest/src/ts/EAM/layer2/TaggedProfile.js';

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
