import { Namespace } from './Namespace.class.js';
import { UcpComponent } from './UcpComponent.class.js';

export class Version extends Namespace {
  constructor() {
    super();
  }

  static latest(component: UcpComponent): Version {
    return Version.named('latest', component);
  }

  static named(tag: string, component: UcpComponent): Version {
    return Version.child(component, tag, Version) as Version;
  }

  static override start(argv: readonly string[] = globalThis.process?.argv ?? [], entry: string = import.meta.url): boolean {
    return super.start(argv, entry);
  }
}

Version.start();
