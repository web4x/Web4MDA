import { Mof } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/Mof.class.js';
import { Model } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { InternetProfile } from '../../../../../InternetProfile/latest/src/thinglish.ts/EAM/layer2/InternetProfile.class.js';
import { IorModel } from '../layer3/IorModel.class.js';
import { Namespace } from '../../../../../../Namespace/latest/src/thinglish.ts/EAM/layer2/Namespace.class.js';
import { ObjectKey } from '../../../../../ObjectKey/latest/src/thinglish.ts/EAM/layer2/ObjectKey.class.js';
import { RepositoryId } from '../../../../../RepositoryId/latest/src/thinglish.ts/EAM/layer2/RepositoryId.class.js';
import { SecureTransport } from '../../../../../SecureTransport/latest/src/thinglish.ts/EAM/layer2/SecureTransport.class.js';
import { TaggedComponent } from './TaggedComponent.class.js';
import { TaggedProfile } from './TaggedProfile.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';
import { UnknownTaggedComponent } from '../../../../../UnknownTaggedComponent/latest/src/thinglish.ts/EAM/layer2/UnknownTaggedComponent.class.js';
import { Version } from '../../../../../../Version/latest/src/thinglish.ts/EAM/layer2/Version.class.js';

export class Ior extends UcpComponent<IorModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [IorModel] };
  }

  get typeId(): RepositoryId | null {
    return this.model.typeId ?? null;
  }

  get profiles(): TaggedProfile[] {
    return this.model.profiles ?? [];
  }

  get objectKey(): ObjectKey | null {
    return this.profiles.find((p) => p instanceof InternetProfile)?.objectKey ?? null;
  }

  get isTyped(): boolean {
    // rule 4 (amended): every IOR CREATED carries its type; only a parsed legacy untyped instance string has none — never invented
    return this.typeId !== null; // R3: an absent 0..1 end is null (the typeId getter answers null, never undefined)
  }

  async resolve(): Promise<object> {
    const key = this.isTyped ? Mof.key(this.typeId?.namespace?.path ?? '', this.typeId?.name ?? '') : '';
    if (this.objectKey?.isInstance !== true) {
      const type = Mof.loadedClass(key);
      if (type === undefined) throw new Error(`Ior.resolve: '${key}' is not a loaded class (ior.md rule 9) — a component IOR names its class exactly`);
      return type;
    }
    if (!this.isTyped) throw new Error(`Ior.resolve: '${this}' is an untyped legacy instance IOR (ior.md rule 4) — its class is never invented`);
    const type = Mof.loadedClass(key);
    if (type === undefined) throw new Error(`Ior.resolve: '${key}' is not a loaded class (ior.md rule 9) — never a guess, never a declared-class fallback`);
    if (Model.isModelClass(type)) throw new Error(`Ior.resolve: '${key}' names a MODEL, not the component incorporating it — a legacy model-typed IOR is refused by name, never re-typed (ior.md rule 9, plan 2026-10-11 ruling 6)`);
    const store = Mof.store;
    const get = store === undefined ? undefined : Reflect.get(store, 'get');
    if (typeof get !== 'function') throw new Error(`Ior.resolve: no store with get() is open (ior.md rule 9) — '${this}' cannot be read back`);
    const unit = await get.call(store, String(this.objectKey)); // a body is copied VERBATIM into every JS target: no TypeScript annotation here
    if (unit.constructor !== type) throw new Error(`Ior.resolve: '${this}' names ${key}, but the store answers a ${unit.constructor.name} (ior.md rule 9) — exactly the named class, never another`);
    return unit;
  }

  override toString(): string {
    const internet = this.profiles.filter((p) => p instanceof InternetProfile);
    const key = internet[0]?.objectKey;
    const addresses = internet.map((p) => p.address).join(','); // rule 5: corbaloc's address list, one per profile
    const type = key?.isInstance === true && this.typeId !== null ? `${this.typeId.toString()}/` : ''; // rule 4: a typed instance names its type
    return `ior:${key?.isInstance === true ? 'instance' : 'component'}://${addresses === '' ? ':0' : addresses}/${type}${key?.toString() ?? ''}`;
  }

  static get parts(): Array<Function> {
    return [TaggedProfile, TaggedComponent, RepositoryId, ObjectKey, Namespace]; // the parts an Ior OWNS (A2) — InternetProfile, Version and the concrete components by inheritance
  }

  override toReference(): unknown {
    return this.toString(); // A1: a whole Ior is stored as its IOR string
  }

  get componentsJSON(): Array<Record<string, unknown>> {
    // rule 6: the tagged components, serialized NEXT TO the IOR string (never inside it), each naming its profile
    return this.profiles.flatMap((p, profile) => p.components.map((c) => ({ profile: profile, ...c.json })));
  }

  withComponents(json: Array<Record<string, unknown>>): this {
    for (const entry of json) {
      const { profile = 0, ...component } = entry;
      this.profiles[Number(profile)]?.components.push(Ior.taggedComponent(component));
    }
    return this;
  }

  static parse(text: string): Ior {
    const match = /^ior:([^:/]*):\/\/([^/]*)\/(.*)$/.exec(text);
    if (match === null) throw Ior.malformed('not an IOR', text);
    const scheme = match[1] ?? '';
    const address = match[2] ?? '';
    const path = match[3] ?? '';
    if (scheme !== 'component' && scheme !== 'instance') throw Ior.malformed('unknown scheme', text);
    if (path === '') throw Ior.malformed(scheme === 'instance' ? 'missing uuid' : 'missing version', text);
    const slash = path.lastIndexOf('/');
    const typed = scheme === 'component' || slash >= 0; // a legacy instance string carries NO type: it stays untyped (rule 4)
    const uuid = scheme === 'component' ? '' : path.slice(slash + 1);
    if (scheme === 'instance' && uuid === '') throw Ior.malformed('missing uuid', text);
    const type = typed ? Ior.repositoryId(scheme === 'component' ? path : path.slice(0, slash), text) : null;
    const key = new ObjectKey().init({
      name: '',
      repositoryId: scheme === 'component' ? type : null,
      instanceUuid: uuid,
    });
    return new Ior().init({
      name: '',
      typeId: type,
      profiles: address.split(',').map((a) => Ior.profile(a, key, text)),
    });
  }

  static profile(address: string, key: ObjectKey, text: string): InternetProfile {
    const colon = address.lastIndexOf(':');
    const host = colon < 0 ? address : address.slice(0, colon);
    const port = colon < 0 ? '' : address.slice(colon + 1);
    if (host === '') throw Ior.malformed('empty host', text);
    if (port === '') throw Ior.malformed('missing port', text);
    // each port defect has its OWN message, so a seed proves the specific guard (oopTester I2 finding 2)
    if (!/^[0-9]+$/.test(port)) throw Ior.malformed('port not decimal', text);
    if (/^0+$/.test(port)) throw Ior.malformed('port is zero — not in 1-65535', text);
    if (port.startsWith('0')) throw Ior.malformed('port has leading zeros', text);
    if (Number(port) > 65535) throw Ior.malformed('port out of range 1-65535', text);
    return new InternetProfile().init({
      name: '',
      tag: 0,
      host: host,
      port: Number(port),
      objectKey: key,
    });
  }

  static taggedComponent(json: Record<string, unknown>): TaggedComponent {
    const secure = new SecureTransport().init(); // a known tag is ITS class; an unknown tag is preserved, never dropped (rule 6)
    if (json['tag'] === secure.tag) {
      return new SecureTransport().init({
        name: '',
        tag: secure.tag,
        data: '',
        port: Number(json['port'] ?? 0),
        tlsRequired: json['tlsRequired'] !== false,
      });
    }
    return new UnknownTaggedComponent().init({
      name: '',
      tag: Number(json['tag'] ?? 0),
      data: JSON.stringify(json),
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
      namespace: namespace === '' ? null : new Namespace().init({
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
