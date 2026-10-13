import { InternetProfile } from '../../../../../../Ior/InternetProfile/latest/src/js/EAM/layer2/InternetProfile.js';
import { FileModel } from '../../../../../../latest/src/js/EAM/layer3/FileModel.js';

export class ScenarioIndexModel extends FileModel {
  storeOutput = '';
  owners = {};
  profile = new InternetProfile().init({
    name: 'default',
    tag: 0,
    host: 'localhost',
    port: 8080,
    objectKey: undefined,
  });
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.ScenarioIndex';
  }

  static get referenceEnds() {
    return { profile: InternetProfile };
  }
}
