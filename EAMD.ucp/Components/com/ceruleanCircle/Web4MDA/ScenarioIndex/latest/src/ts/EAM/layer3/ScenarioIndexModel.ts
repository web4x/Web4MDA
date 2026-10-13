import { InternetProfile } from '../../../../../../Ior/InternetProfile/latest/src/ts/EAM/layer2/InternetProfile.js';
import { FileModel } from '../../../../../../latest/src/ts/EAM/layer3/FileModel.js';

export class ScenarioIndexModel extends FileModel {
  /** The store-output folder relative to a component folder — INJECTED by the layout's owner (M1Catalog.liveIndex), never written here (oopPO F2). '' = not injected: part links refused. */
  storeOutput: string = '';
  /** Each catalogued class unit's OWNER component key, by the class unit's uuid (oopPO P5 Q2=A: derived by M1Catalog.owners(), never authored) — INJECTED by the owner of the layout (M1Catalog.liveIndex), never written here: the index cannot import the catalog (cycle). A unit the map does not name projects nowhere; keyed by uuid, never by name — an import or a part is NAMED like the class it points at. */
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
