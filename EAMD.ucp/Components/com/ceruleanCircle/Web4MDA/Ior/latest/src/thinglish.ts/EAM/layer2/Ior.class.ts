import { InternetProfile } from '../../../../../../InternetProfile/latest/src/thinglish.ts/EAM/layer2/InternetProfile.class.js';
import { IorModel } from '../layer3/IorModel.class.js';
import { Namespace } from '../../../../../../Namespace/latest/src/thinglish.ts/EAM/layer2/Namespace.class.js';
import { ObjectKey } from '../../../../../../ObjectKey/latest/src/thinglish.ts/EAM/layer2/ObjectKey.class.js';
import { RepositoryId } from '../../../../../../RepositoryId/latest/src/thinglish.ts/EAM/layer2/RepositoryId.class.js';
import { TaggedProfile } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/TaggedProfile.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';
import { Version } from '../../../../../../Version/latest/src/thinglish.ts/EAM/layer2/Version.class.js';

export class Ior extends UcpComponent<IorModel> {
  constructor() {
    super();
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [IorModel] };
  }

  get typeId(): RepositoryId | undefined {
    return this.model.typeId;
  }

  get profiles(): TaggedProfile[] {
    return this.model.profiles ?? [];
  }

  get objectKey(): ObjectKey | undefined {
    return this.profiles.find((p) => p instanceof InternetProfile)?.objectKey;
  }

  override toString(): string {
    const profile = this.profiles.find((p) => p instanceof InternetProfile);
    const key = profile?.objectKey;
    return `ior:${key?.isInstance === true ? 'instance' : 'component'}://${profile?.address ?? ':0'}/${key?.toString() ?? ''}`;
  }

  static parse(text: string): Ior {
    const match = /^ior:([^:/]*):\/\/([^/]*)\/(.*)$/.exec(text);
    if (match === null) throw Ior.malformed('not an IOR', text);
    const scheme = match[1] ?? '';
    const address = match[2] ?? '';
    const path = match[3] ?? '';
    if (scheme !== 'component' && scheme !== 'instance') throw Ior.malformed('unknown scheme', text);
    const colon = address.lastIndexOf(':');
    const host = colon < 0 ? address : address.slice(0, colon);
    const port = colon < 0 ? '' : address.slice(colon + 1);
    if (host === '') throw Ior.malformed('empty host', text);
    if (port === '') throw Ior.malformed('missing port', text);
    if (!/^[1-9][0-9]{0,4}$/.test(port) || Number(port) > 65535) throw Ior.malformed('port not decimal 1-65535 without leading zeros', text);
    if (path === '') throw Ior.malformed(scheme === 'instance' ? 'missing uuid' : 'missing version', text);
    const type = scheme === 'component' ? Ior.repositoryId(path, text) : undefined;
    const key = new ObjectKey().init({
      name: '',
      repositoryId: type,
      instanceUuid: scheme === 'instance' ? path : '',
    });
    const profile = new InternetProfile().init({
      name: '',
      tag: 0,
      host: host,
      port: Number(port),
      objectKey: key,
    });
    return new Ior().init({
      name: '',
      typeId: type,
      profiles: [profile],
    });
  }

  static repositoryId(dotted: string, text: string): RepositoryId {
    const segments = dotted.split('.');
    if (segments.length < 2 || segments.some((s) => s === '')) throw Ior.malformed('missing version', text);
    const version = segments.pop() ?? '';
    const name = segments.pop() ?? '';
    const namespace = segments.join('.');
    return new RepositoryId().init({
      name: name,
      namespace: namespace === '' ? undefined : new Namespace().init({
        name: namespace,
      }),
      version: new Version().init({
        name: version,
      }),
    });
  }

  static malformed(defect: string, text: string): Error {
    const error = new Error(`Ior.parse: ${defect} — '${text}'`);
    error.name = 'IorParseError';
    return error;
  }
}

Ior.start();
