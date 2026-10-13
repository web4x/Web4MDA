import { describe, expect, it } from 'vitest';
import { Ior } from '../../Ior/latest/src/ts/EAM/layer2/Ior.js';
import { Mof } from '../src/ts/EAM/layer2/Mof.js';
import { InternetProfile } from '../../Ior/InternetProfile/latest/src/ts/EAM/layer2/InternetProfile.js';
import { ScenarioIndex } from '../../ScenarioIndex/latest/src/ts/EAM/layer2/ScenarioIndex.js';
import { ScenarioIndexModel } from '../../ScenarioIndex/latest/src/ts/EAM/layer3/ScenarioIndexModel.js';
import { Loaded } from './Loaded.js';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';

/**
 * IOR8 (spec/ior.md rules 8 + 10, plan references-by-ior R2) — written RED-FIRST, before `ClassModel.version`,
 * `UcpUnit.ior` and the `<namespace>.<Name>` registry exist. Each arm is `it.fails` while R2 is open: vitest REDs an
 * `it.fails` the moment it starts passing, so the R2 step that makes an arm true MUST flip it to `it` — the gate cannot
 * silently stay "expected red" after the feature lands. Arm (a) FLIPPED in R2 s2 (UcpUnit.ownIor); arm (b) FLIPPED in R2 s3 (generated static namespace).
 */
describe('IOR8 — every catalogued unit yields its OWN typed instance IOR (spec/ior.md rule 8)', async () => {
  const loaded = await new Loaded().init();
  const qualified = (namespace: string, name: string): string => (namespace === '' ? name : `${namespace}.${name}`);

  /** A store with a profile — the ONE store this test opens and closes itself (spec/ior.md rule 8, Mof.close for isolation). */
  const store = (host: string, port: number): ScenarioIndex =>
    new ScenarioIndex().init(
      new ScenarioIndexModel().init({
        name: 'ior8-store',
        storeOutput: new M1Catalog().init().storeOutputTail(), owners: new M1Catalog().init().ownersByUuid(), // F2: injected from its ONE owner (M1Layout.storeOutputFolder via the catalog), never a literal
        profile: new InternetProfile().init({ name: '', tag: 0, host: host, port: port, objectKey: undefined }),
      }),
    );

  it('(a) every component instance: ownIor = ior:instance://<the OPEN store host:port>/<ns>.<Name>.<version>/<uuid> EXACTLY, and Ior.parse round-trips it byte-identical', () => {
    const [host, port] = ['ior8.example', 4711];
    Mof.open(store(host, port));
    try {
      const names = loaded.components;
      expect(names.length).toBeGreaterThan(20); // derived from the loaded prototype chains — never a hand list
      const uuidless: string[] = [];
      for (const name of names) {
        const unit = loaded.instance(name);
        const model = loaded.models.find((c) => c.name === name);
        if (unit === undefined || model === undefined) throw new Error(`fixture: ${name}`);
        unit.init(); // a unit has its own uuid once initialized — an uninitialized one gets the named error, never an IOR
        expect(model.version, `${name}: ClassModel.version (rule 10)`).toBe('latest');
        if (unit.uuid === '') {
          // a unit whose identity is DERIVED from what it wraps (ScenarioUnit.uuid = its wrapped model's) has none yet: named error, never an IOR
          expect(() => unit.ownIor, name).toThrow(`UcpUnit.ownIor: ${name} has no uuid — not initialized (rule 8)`);
          uuidless.push(name);
          continue;
        }
        const ior = unit.ownIor;
        expect(ior, `${name}: an Ior object, never a bare string (rule 3, I2)`).toBeInstanceOf(Ior);
        const text = ior.toString();
        // authority, type and uuid in ONE exact equality: the authority IS the opened profile, never a hardcoded host
        expect(text, name).toBe(`ior:instance://${host}:${port}/${qualified(model.namespace, name)}.${model.version}/${unit.uuid}`);
        expect(Ior.parse(text).toString(), `${name}: parse round-trips byte-identical`).toBe(text);
      }
      expect(uuidless, 'EXACT allowance: only a wrapper without a wrapped unit has no uuid of its own').toEqual(['ScenarioUnit']);
    } finally {
      Mof.close();
    }
  });

  it('(a) seeds, each RED BY ITS NAME: no open store, a store without a profile, a second DIFFERENT store, another profile, a wrong version', () => {
    const name = loaded.components[0] ?? '';
    const unit = loaded.instance(name);
    const model = loaded.models.find((c) => c.name === name);
    if (unit === undefined || model === undefined) throw new Error('fixture');
    expect(() => unit.ownIor).toThrow('UcpUnit.ownIor: no store is open (rule 8)'); // no store
    Mof.open(store('u.example', 3));
    expect(() => unit.ownIor).toThrow(`UcpUnit.ownIor: ${name} has no uuid — not initialized (rule 8)`); // no uuid: never an IOR with an empty segment
    Mof.close();
    unit.init();
    Mof.open(new ScenarioIndex().init({ name: 'no-profile', storeOutput: new M1Catalog().init().storeOutputTail(), owners: new M1Catalog().init().ownersByUuid(), profile: undefined })); // R7a: the MODEL now defaults a profile, so the seed removes it EXPLICITLY
    expect(() => unit.ownIor).toThrow('UcpUnit.ownIor: the open store has no profile (rule 8)'); // a store IS open but has no profile: its own named error, never an invented authority (rule 8 at 8972bfa5)
    Mof.close();
    const first = store('a.example', 1);
    Mof.open(first);
    try {
      expect(() => Mof.open(store('b.example', 2))).toThrow('Mof.open: a store is already open — ONE store (rule 8)'); // never two
      Mof.open(first); // the SAME store again is a no-op (a throw here fails the test)
      expect(unit.ownIor.toString().startsWith('ior:instance://b.example:2/'), 'another profile is NOT the authority').toBe(false); // the authority is the OPEN store's
      expect(unit.ownIor.toString().startsWith('ior:instance://a.example:1/')).toBe(true);
      const attached = Mof.of(unit.constructor).classModel;
      if (attached === undefined) throw new Error('fixture: no attached model');
      attached.version = '1'; // seed: a wrong version
      try {
        expect(unit.ownIor.toString().endsWith(`.latest/${unit.uuid}`), 'a wrong version is SEEN').toBe(false);
      } finally {
        attached.version = 'latest';
      }
      expect(unit.ownIor.toString().endsWith(`.latest/${unit.uuid}`)).toBe(true); // reverted -> GREEN
    } finally {
      Mof.close();
    }
  });

  it('the class registry is keyed <namespace>.<Name> (rule 9): every catalogued class is found under its qualified name — and NEVER under its bare simple name', () => {
    // the classes that REGISTER: Mof.register runs in UcpUnit.start(), which every CONCRETE unit file calls at module load — interfaces,
    // models (no start()) and abstract bases (declared isAbstract; never started) are never in the registry
    const namespaced = loaded.models.filter((c) => c.namespace !== '' && !c.isAbstract && typeof Reflect.get(loaded.ctor(c.name) ?? {}, 'start') === 'function');
    expect(namespaced.length).toBeGreaterThan(5); // the MOF levels, Ior, ScenarioIndex, … — derived
    for (const c of namespaced) expect(Mof.loadedClass(qualified(c.namespace, c.name)), qualified(c.namespace, c.name)).toBe(loaded.ctor(c.name));
    for (const c of namespaced) expect(Mof.loadedClass(c.name), `${c.name}: the simple-name key is the twin-collision defect (rule 9)`).toBeUndefined();
  });
});
