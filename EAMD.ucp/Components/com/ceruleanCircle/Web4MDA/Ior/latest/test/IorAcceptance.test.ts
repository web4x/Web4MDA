import fs, { readFileSync } from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { describe, expect, it } from 'vitest';
import { TrackedTree } from '../../../latest/test/TrackedTree.js';
import { M1Catalog } from '../../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { Ior } from '../src/ts/EAM/layer2/Ior.js';
import { RepositoryId } from '../../RepositoryId/latest/src/ts/EAM/layer2/RepositoryId.js';
import { ObjectKey } from '../../ObjectKey/latest/src/ts/EAM/layer2/ObjectKey.js';
import { InternetProfile } from '../../InternetProfile/latest/src/ts/EAM/layer2/InternetProfile.js';
import { Namespace } from '../../../Namespace/latest/src/ts/EAM/layer2/Namespace.js';
import { Version } from '../../../Version/latest/src/ts/EAM/layer2/Version.js';
import { Link } from '../../../Link/latest/src/ts/EAM/layer2/Link.js';
import { ScenarioUnit } from '../../../ScenarioUnit/latest/src/ts/EAM/layer2/ScenarioUnit.js';
import { SecureTransport } from '../../SecureTransport/latest/src/ts/EAM/layer2/SecureTransport.js';
import { UnknownTaggedComponent } from '../../UnknownTaggedComponent/latest/src/ts/EAM/layer2/UnknownTaggedComponent.js';

/**
 * The canonical form of the CURRENT increment (spec 14 I3): SC4 component strings and legacy untyped instance strings (I1/I2),
 * PLUS a typed instance `ior:instance://a/<ns>.<Name>.<version>/<uuid>` (rule 4) and a corbaloc address list `h1:p1,h2:p2`
 * (rule 5). Port per the I2 rule: decimal 1-65535, NO leading zeros — the digits here, the 65535 bound in `inPortRange`.
 * Groups: 1 component addresses · 2 type path · 3 version · 4 instance addresses · 5 instance type path · 6 its version · 7 uuid.
 */
const ADDRESS = String.raw`[\w.-]+:[1-9]\d{0,4}`;
const CANONICAL = new RegExp(
  String.raw`^ior:(?:component://(${ADDRESS}(?:,${ADDRESS})*)/([\w.]+)\.([\w-]+)|instance://(${ADDRESS}(?:,${ADDRESS})*)/(?:([\w.]+)\.([\w-]+)/)?([0-9a-f-]{36}))$`,
);
const addressesOf = (text: string): string[] => {
  const g = CANONICAL.exec(text) ?? [];
  return (g[1] ?? g[4] ?? '').split(',').filter((a) => a !== '');
};
const inPortRange = (text: string): boolean => addressesOf(text).every((a) => Number(a.slice(a.lastIndexOf(':') + 1)) <= 65535);
const isTypedInstance = (text: string): boolean => text.startsWith('ior:instance://') && (CANONICAL.exec(text) ?? [])[5] !== undefined;

/**
 * Every IOR string of the repo's scenario JSON and spec examples — DERIVED, never a hand list: the tracked *.json and
 * *.md files (git ls-files), struck text (~~…~~) ignored as history, trailing sentence punctuation trimmed. Strings
 * that are not in the canonical form (placeholders, malformed examples) are OUT of IOR2's set by the spec's own rule.
 */
class RepoIorStrings {
  private found: Array<{ file: string; text: string }> = [];
  private files: string[] = [];
  constructor() {}
  init(): this {
    const files = new TrackedTree().init().list('*.json', '*.md'); // TrackedTree owns the buffer policy (no ceiling): every scenario unit is a .json, the list grows with the model
    for (const file of files) {
      const body = readFileSync(file, 'utf8').replace(/~~[\s\S]*?~~/g, '');
      for (const m of body.matchAll(/ior:(?:component|instance):\/\/[^\s`"'()<>|*\]]+/g)) this.found.push({ file, text: m[0].replace(/[.,;:]+$/, '') });
    }
    this.files = files;
    return this;
  }
  /**
   * A PLACEHOLDER by a structural rule written BEFORE the scan (scoping, not rationalising): an ellipsis, a `<name>`, no path
   * after the address, or any address whose port is not digits (`h:p`, `host:port`, `h1:p1,h2:p2`). Everything else is CONCRETE.
   */
  static placeholder(text: string): boolean {
    const m = /^ior:[a-z]+:\/\/([^/]*)\/?(.*)$/.exec(text);
    return text.includes('…') || text.includes('<') || (m?.[2] ?? '') === '' || (m?.[1] ?? '').split(',').some((a) => !/:\d+$/.test(a));
  }
  get concrete(): Array<{ file: string; text: string }> {
    return this.found.filter((s) => !RepoIorStrings.placeholder(s.text));
  }
  get placeholders(): number {
    return this.found.length - this.concrete.length;
  }
  get canonical(): Array<{ file: string; text: string }> {
    return this.concrete.filter((s) => CANONICAL.test(s.text) && inPortRange(s.text));
  }
  /** CONCRETE strings the gate cannot read as the current increment's canonical form — IOR2 demands 0, so this CAN go red. */
  get skipped(): Array<{ file: string; text: string }> {
    return this.concrete.filter((s) => !(CANONICAL.test(s.text) && inPortRange(s.text)));
  }
  /**
   * Local scenario-unit link paths in the specs: every relative `….scenario.json` token, backticked OR JSON-quoted, kept only
   * when CONCRETE (no `…`, no `<placeholder>`) — the local Link variant. Measured at dfdde9c: 0 concrete; since a390e14 the
   * specs carry one (my I2 finding 1), so the hand-labeled FIXTURE_LOCAL is RETIRED — every local input is derived.
   */
  get localLinks(): string[] {
    const out = new Set<string>();
    for (const file of this.files) {
      const body = readFileSync(file, 'utf8').replace(/~~[\s\S]*?~~/g, '');
      for (const m of body.matchAll(/[`"]([^`"\s]+\.scenario\.json)[`"]/g)) out.add(m[1] ?? '');
    }
    return [...out].filter((x) => x !== '' && !x.startsWith('/') && !x.includes('…') && !x.includes('<') && !x.includes('${')); // R7a: a `${…}` template (a stored method body in the Index) is a placeholder too, never a concrete link
  }
  get jsonFiles(): number {
    return new Set(this.found.filter((s) => s.file.endsWith('.json')).map((s) => s.file)).size;
  }
}

/** An Ior built from its TYPED parts out of the canonical regex groups — independent of Ior.parse(). */
class TypedIor {
  constructor() {}
  init(): this {
    return this;
  }
  of(text: string): Ior {
    const g = CANONICAL.exec(text) ?? [];
    const instance = g[4] !== undefined;
    const path = instance ? g[5] : g[2];
    const type = path === undefined ? null : this.type(path, (instance ? g[6] : g[3]) ?? '');
    const key = new ObjectKey().init({ name: '', repositoryId: instance ? null : type, instanceUuid: instance ? (g[7] ?? '') : '' });
    const profiles = addressesOf(text).map((a) =>
      new InternetProfile().init({ name: '', tag: 0, host: a.slice(0, a.lastIndexOf(':')), port: Number(a.slice(a.lastIndexOf(':') + 1)), objectKey: key }),
    );
    return new Ior().init({ name: '', typeId: type, profiles: profiles });
  }
  private type(path: string, version: string): RepositoryId {
    const cut = path.lastIndexOf('.');
    return new RepositoryId().init({ name: path.slice(cut + 1), namespace: new Namespace().init({ name: path.slice(0, cut) }), version: new Version().init({ name: version }) });
  }
}

/**
 * Every node:fs call that can change the disk, spied while a block runs — sync AND promise APIs, synced into ESM named
 * imports (syncBuiltinESMExports), so an `import { writeFileSync } from 'node:fs'` in the code under test is caught too.
 * Measured why not `git status`: an ignored path (.gitignore *.log) is invisible to it — a fail-open.
 */
class DiskWrites {
  private calls: string[] = [];
  constructor() {}
  init(): this {
    return this;
  }
  during(block: () => void): string[] {
    const sync = ['writeFileSync', 'appendFileSync', 'mkdirSync', 'rmSync', 'rmdirSync', 'unlinkSync', 'renameSync', 'copyFileSync', 'cpSync', 'writeSync', 'truncateSync', 'symlinkSync', 'linkSync', 'createWriteStream', 'writeFile', 'appendFile', 'mkdir', 'rm', 'unlink', 'rename', 'copyFile'];
    const promised = ['writeFile', 'appendFile', 'mkdir', 'rm', 'unlink', 'rename', 'copyFile'];
    const saved: Array<[object, string, unknown]> = [];
    const spy = (owner: object, name: string, label: string): void => {
      const original = Reflect.get(owner, name) as ((...a: unknown[]) => unknown) | undefined;
      if (typeof original !== 'function') return;
      saved.push([owner, name, original]);
      Reflect.set(owner, name, (...a: unknown[]): unknown => {
        this.calls.push(label);
        return original.apply(owner, a);
      });
    };
    for (const n of sync) spy(fs, n, `fs.${n}`);
    for (const n of promised) spy(fs.promises, n, `fs.promises.${n}`);
    syncBuiltinESMExports();
    try {
      block();
    } finally {
      for (const [owner, name, original] of saved) Reflect.set(owner, name, original);
      syncBuiltinESMExports();
    }
    return this.calls;
  }
}

/** The typed graph as data, identity removed: every part mints a uuid at birth, so a literal deep-equal can never hold (measured). */
function structure(ior: Ior): unknown {
  return JSON.parse(JSON.stringify(Reflect.get(ior, 'model')), (k, v: unknown) => (k === 'uuid' ? undefined : v));
}

describe('Ior — spec 14 I1+I2+I3 acceptance (IOR1-IOR7, IOR3b, port rule, Link, UnrepresentableIorError) — oopTester gate', () => {
  const strings = new RepoIorStrings().init();
  /** Derived inputs for the scenario-JSON arms: an SC4 component, an SC4 (legacy) instance, a concrete local link — no fixture. */
  const sc4Inputs = (): { component: string; instance: string; local: string } => {
    const sc4 = strings.canonical.filter((s) => addressesOf(s.text).length === 1).map((s) => s.text);
    return {
      component: sc4.find((t) => t.startsWith('ior:component://')) ?? '',
      instance: sc4.find((t) => t.startsWith('ior:instance://') && !isTypedInstance(t)) ?? '',
      local: strings.localLinks[0] ?? '',
    };
  };
  const unitJson = (extra: Record<string, unknown> = {}): Record<string, unknown> => {
    const { component, instance, local } = sc4Inputs();
    return { ior: component, ...extra, model: { uuid: '276e4981-4415-4e31-af3f-c19217322725', name: 'name', links: [local, instance], copies: [instance] }, ownerIor: instance };
  };
  const TLS = (): number => new SecureTransport().init().tag;


  it('IOR1 typed: the catalog IorModel holds NO attribute for host / port / namespace / version — they are relationship ends to the typed parts', () => {
    const catalog = new M1Catalog().init();
    const model = catalog.classes().find((c) => c.name === 'IorModel');
    expect(model, 'IOR1: no IorModel in the catalog — a check over nothing proves nothing').toBeDefined();
    const flat = (model?.attributes ?? []).map((a) => a.name).filter((n) => ['host', 'port', 'namespace', 'version'].includes(n));
    expect(flat, 'IOR1: IorModel still holds a flat IOR field as an attribute').toEqual([]);
    const ends = Object.fromEntries((model?.relationships ?? []).map((r) => [r.name, r.target]));
    expect([ends['typeId'], ends['profiles']], 'IOR1: IorModel lost its typed ends').toEqual(['RepositoryId', 'TaggedProfile']);
    const repo = catalog.classes().find((c) => c.name === 'RepositoryIdModel');
    const repoEnds = Object.fromEntries((repo?.relationships ?? []).map((r) => [r.name, r.target]));
    expect([repoEnds['namespace'], repoEnds['version']], 'IOR1: namespace / version are not typed ends of RepositoryId').toEqual(['Namespace', 'Version']);
  });

  it('IOR2 round-trip BOTH ways over EVERY concrete IOR string of the repo (derived scan, I3 canonical: typed instance + address list) — CHECKED / SKIPPED / TOTAL, SKIPPED 0', () => {
    const set = strings.canonical;
    expect(set.length, `IOR2: no canonical IOR string found (scenario-JSON files carrying one: ${strings.jsonFiles})`).toBeGreaterThan(0);
    let checked = 0;
    for (const { file, text } of set) {
      expect(Ior.parse(text).toString(), `IOR2: parse(s).toString() !== s for ${text} (${file})`).toBe(text);
      const i = new TypedIor().init().of(text);
      expect(structure(Ior.parse(i.toString())), `IOR2: parse(i.toString()) is not structurally i for ${text} (${file})`).toEqual(structure(i));
      checked++;
    }
    const skipped = strings.skipped.map((s) => `${s.text} (${s.file})`);
    const total = strings.concrete.length;
    console.log(`IOR2 CHECKED ${checked} / SKIPPED ${skipped.length} / TOTAL ${total} (+${strings.placeholders} placeholders) · typed instances ${set.filter((s) => isTypedInstance(s.text)).length} · address lists ${set.filter((s) => addressesOf(s.text).length > 1).length}`); // the derived scan REPORTS (spec 14 IOR2)
    expect({ checked, skipped, total }, `IOR2 CHECKED ${checked} / SKIPPED ${skipped.length} / TOTAL ${total} (+${strings.placeholders} placeholders)`).toEqual({ checked: total, skipped: [], total });
    expect([set.some((s) => isTypedInstance(s.text)), set.some((s) => addressesOf(s.text).length > 1)], 'IOR2 (I3): the CHECKED set holds no typed instance or no address list — the matcher stops short').toEqual([true, true]);
  }, 25000);

  it('IOR3 backward compatible: every SC4 COMPONENT and every SC4 INSTANCE string round-trips byte-identical (I1 < I3) — both kinds present', () => {
    const sc4 = strings.canonical.filter((s) => addressesOf(s.text).length === 1);
    const components = sc4.filter((s) => s.text.startsWith('ior:component://'));
    const instances = sc4.filter((s) => s.text.startsWith('ior:instance://') && !isTypedInstance(s.text));
    expect([components.length > 0, instances.length > 0], 'IOR3: the scan holds no SC4 component or no SC4 instance string — the arm would be vacuous').toEqual([true, true]);
    for (const { file, text } of [...components, ...instances]) expect(Ior.parse(text).toString(), `IOR3: ${text} (${file}) is not byte-identical after parse`).toBe(text);
  });

  it('IOR3b legacy instance IORs are NEVER typed by invention (I3, rule 4 amended): every legacy untyped instance string parses UNTYPED and round-trips byte-identical; an Ior BUILT with a type emits the typed form', () => {
    const instances = strings.canonical.filter((s) => s.text.startsWith('ior:instance://'));
    const legacy = instances.filter((s) => !isTypedInstance(s.text));
    const typed = instances.filter((s) => isTypedInstance(s.text));
    expect([legacy.length > 0, typed.length > 0], 'IOR3b: the scan holds no legacy or no typed instance string — the arm would be vacuous').toEqual([true, true]);
    for (const { file, text } of legacy) {
      const i = Ior.parse(text);
      expect([i.typeId, i.isTyped, i.toString()], `IOR3b: legacy ${text} (${file}) was typed by invention, or changed on re-emit`).toEqual([null, false, text]); // plan 2026-10-14 R3 rule 5 (Tron-approved): an absent 0..1 end is null
    }
    for (const { file, text } of typed) {
      const built = new TypedIor().init().of(text); // built from its parts WITH its type, independent of parse()
      expect([built.isTyped, built.toString(), Ior.parse(text).isTyped], `IOR3b: an Ior BUILT with a type does not emit the typed form ${text} (${file})`).toEqual([true, text, true]);
    }
  });

  it('IOR4 the typed parts are the real classes: RepositoryId.namespace is EXACTLY a Namespace and .version EXACTLY a Version — for every canonical string that carries a type (components AND typed instances)', () => {
    const typed = strings.canonical.filter((s) => s.text.startsWith('ior:component://') || isTypedInstance(s.text));
    expect([typed.some((s) => s.text.startsWith('ior:component://')), typed.some((s) => isTypedInstance(s.text))], 'IOR4: no component or no typed instance to check').toEqual([true, true]);
    for (const { text } of typed) {
      const type = Ior.parse(text).typeId;
      expect(Object.getPrototypeOf(type?.namespace ?? {}), `IOR4: ${text} namespace is a ${type?.namespace?.constructor.name}, not exactly a Namespace`).toBe(Namespace.prototype);
      expect(Object.getPrototypeOf(type?.version ?? {}), `IOR4: ${text} version is a ${type?.version?.constructor.name}, not exactly a Version`).toBe(Version.prototype);
    }
  });

  it('IOR5 parse rejects malformed text (missing port, missing version, empty host, unknown scheme) with a NAMED error, and writes NOTHING to disk', () => {
    const cases: Array<[string, string]> = [
      ['ior:component://h/a.B.latest', 'missing port'],
      ['ior:component://h:1/B', 'missing version'],
      ['ior:component://:1/a.B.latest', 'empty host'],
      ['ior:corba://h:1/a.B.latest', 'unknown scheme'],
      ['ior:component://h:01234/a.B.latest', 'port has leading zeros'], // spec 14 I2 port rule — each defect its OWN message (I3)
      ['ior:component://h:65536/a.B.latest', 'port out of range 1-65535'],
      ['ior:instance://h:0/276e4981-4415-4e31-af3f-c19217322725', 'port is zero'],
      ['ior:component://h:12a/a.B.latest', 'port not decimal'],
    ];
    const errors: Array<Error | undefined> = [];
    const writes = new DiskWrites().init().during(() => {
      for (const [text] of cases) {
        let caught: Error | undefined = undefined;
        try {
          Ior.parse(text);
        } catch (e) {
          caught = e as Error;
        }
        errors.push(caught);
      }
    });
    cases.forEach(([text, defect], n) => {
      expect(errors[n]?.name, `IOR5: ${text} did not throw an IorParseError`).toBe('IorParseError');
      expect(errors[n]?.message, `IOR5: ${text} error does not name '${defect}'`).toContain(defect);
    });
    const portDefects = cases.map(([, d]) => d).filter((d) => d.startsWith('port'));
    cases.forEach(([text, defect], n) => {
      if (!defect.startsWith('port')) return;
      const also = portDefects.filter((d) => d !== defect && (errors[n]?.message ?? '').includes(d));
      expect(also, `IOR5: ${text} error ALSO names another port defect — the port errors are not distinguished`).toEqual([]);
    });
    expect(writes, 'IOR5: parse of malformed text called a disk-writing node:fs API').toEqual([]);
  });
  it('IOR6 no bare IOR string in code (I2): NO catalogued ClassModel has an attribute named like an IOR, and ScenarioUnit ior / ownerIor / links / copies are relationship ends to Ior / Link', () => {
    const catalog = new M1Catalog().init();
    const named = catalog.classes().flatMap((c) => c.attributes.filter((a) => /ior/i.test(a.name)).map((a) => `${c.name}.${a.name}`));
    expect(named, 'IOR6: a catalogued ClassModel holds an IOR-valued member as an attribute').toEqual([]);
    const unit = catalog.classes().find((c) => c.name === 'ScenarioUnitModel');
    expect(unit, 'IOR6: no ScenarioUnitModel in the catalog').toBeDefined();
    const ends = Object.fromEntries((unit?.relationships ?? []).map((r) => [r.name, r.target]));
    expect([ends['ior'], ends['ownerIor'], ends['links'], ends['copies']], 'IOR6: ScenarioUnit ior/ownerIor/links/copies are not ends to Ior/Link').toEqual(['Ior', 'Ior', 'Link', 'Ior']);
  });

  it('IOR6 at RUNTIME + JSON unchanged: a ScenarioUnit read from scenario JSON (built from the derived canonical + local strings) holds NO raw ior: string anywhere in its model, and toJSON() is byte-identical', () => {
    const { component, instance, local } = sc4Inputs();
    expect([component !== '', instance !== '', local !== ''], 'IOR6: the derived scan holds no component / instance / local-link example').toEqual([true, true, true]);
    const json = { ior: component, model: { uuid: '276e4981-4415-4e31-af3f-c19217322725', name: 'name', links: [local, instance], copies: [instance] }, ownerIor: instance };
    const unit = ScenarioUnit.from(json);
    const raw: string[] = [];
    const walk = (v: unknown, path: string, seen: Set<unknown>): void => {
      if (typeof v === 'string') {
        if (v.startsWith('ior:')) raw.push(path);
        return;
      }
      if (v === null || typeof v !== 'object' || seen.has(v)) return;
      seen.add(v);
      for (const [k, x] of Object.entries(v as object)) walk(x, `${path}.${k}`, seen);
    };
    walk(Reflect.get(unit, 'model'), 'model', new Set());
    expect(raw, 'IOR6: a raw ior: STRING is held in the unit after from(json)').toEqual([]);
    expect(JSON.stringify(unit.toJSON()), 'IOR6 / I2: from(json).toJSON() is not byte-identical to the scenario JSON').toBe(JSON.stringify(json));
  });

  it('Link (I2): BOTH variants round-trip byte-identical over the derived strings — remote = every canonical IOR, local = every spec .scenario.json path — and each is exactly one variant', () => {
    const remote = [...new Set(strings.canonical.map((s) => s.text))];
    const local = [...new Set(strings.localLinks)];
    expect([remote.length > 0, local.length > 0], 'Link: no remote or no local example derived').toEqual([true, true]);
    for (const text of remote) {
      const link = Link.parse(text);
      expect([link.toString(), link.ior instanceof Ior, link.folder], `Link remote ${text}`).toEqual([text, true, null]); // Link.folder is a 0..1 END: absent = null (plan R3 rule 5, Tron-approved; oopPO ruling 1 class, ruling 5 diagnosis 2026-10-14)
    }
    for (const text of local) {
      const link = Link.parse(text);
      expect([link.toString(), link.ior, link.relativePath], `Link local ${text}`).toEqual([text, null, text]); // Link.ior is a 0..1 END: absent = null (plan R3 rule 5, Tron-approved; oopPO ruling 1 class, ruling 5 diagnosis 2026-10-14)
    }
  });

  it('Link (I2, eamd-ucp AC2): a local link\'s path is DERIVED from its folder and name, never stored — renaming the folder changes it, observed BEFORE and AFTER', () => {
    const text = strings.localLinks[0] ?? '';
    expect(text, 'Link AC2: no derived local link').not.toBe('');
    const link = Link.parse(text);
    expect(link.relativePath).toBe(text);
    const parts = text.split('/');
    Reflect.set(Reflect.get(link.folder ?? {}, 'model') as object, 'name', 'renamed');
    expect(link.relativePath, 'Link: relativePath did not follow its folder (a stored / memoized path)').toBe([...parts.slice(0, -2), 'renamed', parts[parts.length - 1]].join('/'));
  });

  it('IOR7 CORBA extensions (I3): every derived address-list IOR keeps ALL its profiles; a SecureTransport survives the scenario-JSON round-trip as EXACTLY a SecureTransport; an UNKNOWN tag is preserved as EXACTLY an UnknownTaggedComponent — stable over two round-trips', () => {
    const multi = strings.canonical.filter((s) => addressesOf(s.text).length > 1);
    expect(multi.length, 'IOR7: no address-list IOR in the derived scan — the arm would be vacuous').toBeGreaterThan(0);
    for (const { file, text } of multi) {
      const i = Ior.parse(text);
      expect([i.profiles.length, i.toString()], `IOR7: ${text} (${file}) lost a profile`).toEqual([addressesOf(text).length, text]);
    }
    const components = [{ profile: 0, tag: TLS(), port: 443, tlsRequired: true }, { profile: 0, tag: 4242, opaque: 'kept as-is' }];
    const json = unitJson({ iorComponents: components });
    const unit = ScenarioUnit.from(json as Parameters<typeof ScenarioUnit.from>[0]);
    const parts = unit.ior?.profiles[0]?.components ?? [];
    expect(parts.map((c) => Object.getPrototypeOf(c)), 'IOR7: the known tag is not EXACTLY a SecureTransport, or the unknown tag is not EXACTLY an UnknownTaggedComponent').toEqual([SecureTransport.prototype, UnknownTaggedComponent.prototype]);
    expect([(parts[0] as SecureTransport).port, (parts[0] as SecureTransport).isTlsRequired], 'IOR7: SecureTransport lost its data').toEqual([443, true]);
    const once = JSON.stringify(unit.toJSON());
    expect(once, 'IOR7: the scenario JSON is not byte-identical after the round-trip (a tagged component lost or altered)').toBe(JSON.stringify(json));
    const twice = JSON.stringify(ScenarioUnit.from(JSON.parse(once) as Parameters<typeof ScenarioUnit.from>[0]).toJSON());
    expect(twice, 'IOR7: a SECOND round-trip drifts (the unknown tag is re-wrapped)').toBe(once);
  });

  it('UnrepresentableIorError (I3 follow-up): tagged components on a NON-own Ior — ownerIor, a copy, a remote link — are REFUSED by toJSON with a named error naming that IOR, never silently dropped', () => {
    const where = { ownerIor: (u: ScenarioUnit) => u.ownerIor, copy: (u: ScenarioUnit) => u.copies[0], 'remote link': (u: ScenarioUnit) => u.links.find((l) => l.ior !== null)?.ior }; // plan 2026-10-14 R3 rule 5: an absent 0..1 end is null — a local link's ior is null, not undefined
    for (const [name, pick] of Object.entries(where)) {
      const unit = ScenarioUnit.from(unitJson() as Parameters<typeof ScenarioUnit.from>[0]);
      const target = pick(unit);
      expect(target ?? null, `UnrepresentableIorError: the unit has no ${name}`).not.toBeNull(); // R3: toBeDefined() let a null target pass silently
      target?.withComponents([{ profile: 0, tag: TLS(), port: 443, tlsRequired: true }]);
      let caught: Error | undefined = undefined;
      try {
        unit.toJSON();
      } catch (e) {
        caught = e as Error;
      }
      expect([caught?.name, (caught?.message ?? '').includes(target?.toString() ?? '\u0000')], `UnrepresentableIorError: components on the ${name} were not REFUSED by name (silently dropped?)`).toEqual(['UnrepresentableIorError', true]);
    }
  });
});
