import { ObjectKey } from '../../../../../Ior/ObjectKey/latest/src/thinglish.ts/EAM/layer2/ObjectKey.class.js';
import { TaggedProfileModel } from './TaggedProfileModel.class.js';

export class InternetProfileModel extends TaggedProfileModel {
  host = '';
  port = 0;
  objectKey: ObjectKey | undefined = undefined;
  constructor() {
    super();
  }
}
