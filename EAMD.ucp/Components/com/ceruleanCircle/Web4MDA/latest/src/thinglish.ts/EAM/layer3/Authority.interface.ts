import { Interface } from '../layer2/Interface.class.js';
import type { InternetProfile } from '../../../../../Ior/InternetProfile/latest/src/thinglish.ts/EAM/layer2/InternetProfile.class.js';

export abstract class Authority extends Interface {
  constructor() {
    super();
  }

  abstract get profile(): InternetProfile | undefined;
}
