import { InternetProfile } from '../../../../../../Ior/InternetProfile/latest/src/thinglish.ts/EAM/layer2/InternetProfile.class.js';
import { FileModel } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/FileModel.class.js';

export class ScenarioIndexModel extends FileModel {
  profile: InternetProfile | undefined = undefined;
  constructor() {
    super();
  }

  static override get references(): Record<string, (new () => { init(json?: unknown): unknown }) | string> {
    return { profile: InternetProfile };
  }
}
