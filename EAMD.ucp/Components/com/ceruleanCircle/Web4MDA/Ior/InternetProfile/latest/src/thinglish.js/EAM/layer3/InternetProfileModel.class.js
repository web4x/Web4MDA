import { ObjectKey } from '../../../../../../ObjectKey/latest/src/thinglish.js/EAM/layer2/ObjectKey.class.js';
import { TaggedProfileModel } from '../../../../../../latest/src/thinglish.js/EAM/layer3/TaggedProfileModel.class.js';

export class InternetProfileModel extends TaggedProfileModel {
  host = '';
  port = 0;
  objectKey = undefined;
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.Ior.InternetProfile';
  }

  static get referenceEnds() {
    return { objectKey: ObjectKey };
  }
}
