import { InternetProfile } from '../../../../../../Ior/InternetProfile/latest/src/ts/EAM/layer2/InternetProfile.js';
import { FileModel } from '../../../../../../latest/src/ts/EAM/layer3/FileModel.js';

export class ScenarioIndexModel extends FileModel {
  /** The store-output folder relative to a component folder — INJECTED by the layout's owner (M1Catalog.liveIndex), never written here (oopPO F2). '' = not injected: part links refused. */
  storeOutput: string = '';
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
