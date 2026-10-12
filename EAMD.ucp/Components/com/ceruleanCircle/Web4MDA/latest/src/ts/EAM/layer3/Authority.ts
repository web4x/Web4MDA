import { Interface } from '../layer2/Interface.js';
import type { InternetProfile } from '../../../../../Ior/InternetProfile/latest/src/ts/EAM/layer2/InternetProfile.js';

/**
 * Authority — what the ONE store offers the units that live in it (spec/ior.md rule 8): its InternetProfile, the host:port
 * authority every unit's own IOR names. A Thinglish interface, so Mof can hold the open store without importing ScenarioIndex
 * (named Authority, not *Store: a store TYPE in src is banned by spec 13 §4 — UnitReferencesInc2 REACH).
 */
export abstract class Authority extends Interface {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  abstract get profile(): InternetProfile | undefined;
}
