import { M1Catalog } from '../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Layout } from '../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';

/**
 * LayoutSetup — the suite's ONE explicit load of the real component classes (vitest `setupFiles`), so every test
 * may lay out the EAMD.ucp tree synchronously. Production writers await `M1Layout.load` themselves.
 */
export class LayoutSetup {
  constructor() {}

  static async start(): Promise<void> {
    await M1Layout.load(new M1Catalog().init());
  }
}

await LayoutSetup.start();
