import { ObjectKey } from '../../../../../../ObjectKey/latest/src/ts/EAM/layer2/ObjectKey.js';
import { TaggedProfileModel } from '../../../../../../latest/src/ts/EAM/layer3/TaggedProfileModel.js';

export class InternetProfileModel extends TaggedProfileModel {
  host = '';
  port = 0;
  objectKey: ObjectKey | undefined = undefined;
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior.InternetProfile';
  }

  static override get referenceEnds(): Record<string, (abstract new () => { init(json?: unknown): unknown }) | string> {
    return { objectKey: ObjectKey };
  }
}
