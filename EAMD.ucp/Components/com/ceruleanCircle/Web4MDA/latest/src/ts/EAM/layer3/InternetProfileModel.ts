import { ObjectKey } from '../../../../../Ior/ObjectKey/latest/src/ts/EAM/layer2/ObjectKey.js';
import { TaggedProfileModel } from './TaggedProfileModel.js';

export class InternetProfileModel extends TaggedProfileModel {
  host = '';
  port = 0;
  objectKey: ObjectKey | undefined = undefined;
  constructor() {
    super();
  }
}
