import { Namespace } from '../../../../../../Namespace/latest/src/thinglish.ts/EAM/layer2/Namespace.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';

export class Version extends Namespace {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.Version';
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
