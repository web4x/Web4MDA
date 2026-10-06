import { InternetProfile } from '../../../../../../Ior/InternetProfile/latest/src/ts/EAM/layer2/InternetProfile.js';
import { FileModel } from '../../../../../../latest/src/ts/EAM/layer3/FileModel.js';

export class ScenarioIndexModel extends FileModel {
  profile: InternetProfile | undefined = undefined;
  constructor() {
    super();
  }

  static override get references(): Record<string, (new () => { init(json?: unknown): unknown }) | string> {
    return { profile: InternetProfile };
  }
}
