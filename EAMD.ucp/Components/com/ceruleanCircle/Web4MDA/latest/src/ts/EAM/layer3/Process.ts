import { Interface } from '../layer2/Interface.js';

/**
 * Process — the contract of a class that ORCHESTRATES interfaces (EAM layer 4, spec/eamd-ucp.md): the layer-4
 * derivation marker, as View is layer 5's. `BrowserFile`/`BrowserFolder` are the first Processes
 * (spec/component-model.md rule 3): they orchestrate the file-unit contract across HTTP to a FileServer.
 * A Thinglish interface: an abstract class extending Interface; a marker, like View.
 */
export abstract class Process extends Interface {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }
}
