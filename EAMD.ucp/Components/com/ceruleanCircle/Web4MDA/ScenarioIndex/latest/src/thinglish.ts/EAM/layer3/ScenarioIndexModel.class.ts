import { InternetProfile } from '../../../../../../Ior/InternetProfile/latest/src/thinglish.ts/EAM/layer2/InternetProfile.class.js';
import { FileModel } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/FileModel.class.js';

export class ScenarioIndexModel extends FileModel {
  storeOutput: string = '';
  owners: Record<string, string> = {};
  profile: InternetProfile | undefined = new InternetProfile().init({
    name: 'default',
    tag: 0,
    host: 'localhost',
    port: 8080,
    objectKey: undefined,
  });
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.ScenarioIndex';
  }

  static get referenceEnds(): Record<string, (abstract new () => { init(json?: unknown): unknown }) | string> {
    return { profile: InternetProfile };
  }
}
