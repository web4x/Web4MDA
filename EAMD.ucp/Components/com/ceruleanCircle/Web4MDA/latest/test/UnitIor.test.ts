import { describe, expect, it } from 'vitest';
import { Ior } from '../../Ior/latest/src/ts/EAM/layer2/Ior.js';
import { Mof } from '../src/ts/EAM/layer2/Mof.js';
import { Loaded } from './Loaded.js';

/**
 * IOR8 (spec/ior.md rules 8 + 10, plan references-by-ior R2) — written RED-FIRST, before `ClassModel.version`,
 * `UcpUnit.ior` and the `<namespace>.<Name>` registry exist. Each arm is `it.fails` while R2 is open: vitest REDs an
 * `it.fails` the moment it starts passing, so the R2 step that makes an arm true MUST flip it to `it` — the gate cannot
 * silently stay "expected red" after the feature lands.
 */
describe('IOR8 — every catalogued unit yields its OWN typed instance IOR (spec/ior.md rule 8)', async () => {
  const loaded = await new Loaded().init();
  const qualified = (namespace: string, name: string): string => (namespace === '' ? name : `${namespace}.${name}`);

  it.fails('every component instance: ior = ior:instance://<store>/<ns>.<Name>.<version>/<uuid>, and Ior.parse round-trips it byte-identical', () => {
    const names = loaded.components;
    expect(names.length).toBeGreaterThan(20); // derived from the loaded prototype chains — never a hand list
    for (const name of names) {
      const unit = loaded.instance(name);
      const model = loaded.models.find((c) => c.name === name);
      if (unit === undefined || model === undefined) throw new Error(`fixture: ${name}`);
      const version = String(Reflect.get(model, 'version') ?? '');
      expect(version, `${name}: ClassModel.version (rule 10)`).toBe('latest');
      const ior = String(Reflect.get(unit, 'ior') ?? '');
      const typeId = `${qualified(model.namespace, name)}.${version}`;
      expect(ior.startsWith('ior:instance://'), `${name}: instance IOR`).toBe(true);
      expect(ior.endsWith(`/${typeId}/${unit.uuid}`), `${name}: /<ns>.<Name>.<version>/<uuid>`).toBe(true);
      expect(Ior.parse(ior).toString(), `${name}: parse round-trips byte-identical`).toBe(ior);
    }
  });

  it.fails('the class registry is keyed <namespace>.<Name> (rule 9): every catalogued class is found under its qualified name', () => {
    const namespaced = loaded.models.filter((c) => c.namespace !== '' && loaded.ctor(c.name) !== undefined);
    expect(namespaced.length).toBeGreaterThan(5); // the MOF levels, Ior, ScenarioIndex, … — derived
    for (const c of namespaced) expect(Mof.loadedClass(qualified(c.namespace, c.name)), qualified(c.namespace, c.name)).toBe(loaded.ctor(c.name));
  });
});
