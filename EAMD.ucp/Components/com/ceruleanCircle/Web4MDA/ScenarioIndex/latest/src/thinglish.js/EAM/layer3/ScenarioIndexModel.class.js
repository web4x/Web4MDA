import { InternetProfile } from '../../../../../../Ior/InternetProfile/latest/src/thinglish.js/EAM/layer2/InternetProfile.class.js';
import { FileModel } from '../../../../../../latest/src/thinglish.js/EAM/layer3/FileModel.class.js';

export class ScenarioIndexModel extends FileModel {
  profile = undefined;
  constructor() {
    super();
  }

  static get referenceEnds() {
    return { profile: InternetProfile };
  }
}
