import { InternetProfile } from '../../../../../../Ior/InternetProfile/latest/src/js/EAM/layer2/InternetProfile.js';
import { FileModel } from '../../../../../../latest/src/js/EAM/layer3/FileModel.js';

export class ScenarioIndexModel extends FileModel {
  profile = undefined;
  constructor() {
    super();
  }

  static get referenceEnds() {
    return { profile: InternetProfile };
  }
}
