import { Namespace } from './Namespace.class.js';
import { UcpComponent } from './UcpComponent.class.js';

export class Version extends Namespace {
  constructor() {
    super();
  }

  static latest(component) {
    return Version.named('latest', component);
  }

  static named(tag, component) {
    return Version.child(component, tag, Version);
  }

  static start(argv = globalThis.process?.argv ?? [], entry = import.meta.url) {
    return super.start(argv, entry);
  }
}

Version.start();
