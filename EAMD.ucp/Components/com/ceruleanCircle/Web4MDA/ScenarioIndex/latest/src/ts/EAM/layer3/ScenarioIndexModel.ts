import { InternetProfile } from '../../../../../../Ior/InternetProfile/latest/src/ts/EAM/layer2/InternetProfile.js';
import { FileModel } from '../../../../../../latest/src/ts/EAM/layer3/FileModel.js';

export class ScenarioIndexModel extends FileModel {
  profile: InternetProfile | undefined = undefined;
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'Web4MDA';
  }

  static get referenceEnds(): Record<string, (abstract new () => { init(json?: unknown): unknown }) | string> {
    return { profile: InternetProfile };
  }
}
