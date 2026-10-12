import { Namespace } from '../../../../../../Namespace/latest/src/ts/EAM/layer2/Namespace.js';
import { UcpComponent } from '../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

/**
 * Version — a Namespace inside a UcpComponent folder (spec/eamd-ucp.md rule 3). Its default is `latest`, a synonym
 * for git HEAD; the model admits siblings named after a semver tag, a branch or a commit hash. Only `latest` is
 * generated now.
 */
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

  /** The component's `latest` Version, declared idempotently: a component folder holds exactly ONE (AC4). */
  static latest(component: UcpComponent): Version {
    return Version.named('latest', component);
  }

  /** The component's Version called `tag` — ONE segment, never split on `.` (a semver tag `1.0.0` is one folder), idempotent. */
  static named(tag: string, component: UcpComponent): Version {
    return Version.child(component, tag, Version) as Version;
  }

  static override start(argv: readonly string[] = globalThis.process?.argv ?? [], entry: string = import.meta.url): boolean {
    return super.start(argv, entry);
  }
}

Version.start();
