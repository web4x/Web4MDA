import { ObjectKey } from '../../../../../Ior/ObjectKey/latest/src/js/EAM/layer2/ObjectKey.js';
import { TaggedProfileModel } from './TaggedProfileModel.js';

export class InternetProfileModel extends TaggedProfileModel {
  host = '';
  port = 0;
  objectKey = undefined;
  constructor() {
    super();
  }
}
