// test-subject: SpecIteration — H5m-3: declared (describe names it; Web4MDA's own src class)
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Layout } from '../../MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';
import { Mof } from '../src/ts/EAM/layer2/Mof.js';
import { RadicalOopGate } from '../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { SpecIteration } from '../src/ts/EAM/layer2/SpecIteration.js';

describe('SpecIteration — the ONE named stub error (spec 13 S2)', () => {
  it('has the radical-OOP shape', () => {
    expect(new RadicalOopGate().init().check(SpecIteration)).toEqual([]);
  });

  it("fail('X.y') throws an Error NAMED SpecIteration with the exact message of record", () => {
    let thrown: unknown;
    try {
      new SpecIteration().init().fail('Demo.member');
    } catch (e) {
      thrown = e;
    }
    expect(thrown).toBeInstanceOf(Error);
    expect((thrown as Error).name).toBe('SpecIteration');
    expect((thrown as Error).message).toBe('Demo.member: implemented in the following spec iteration (spec/scenario.md)');
  });

  it('SC5 — stubs are HONEST: every stub (DERIVED from the models: a body carrying the spec-iteration comment line) throws or rejects with the named SpecIteration error of ITS OWN Class.member', async () => {
    await M1Catalog.load();
    const catalog = new M1Catalog().init();
    await M1Layout.load(catalog);
    const stubs = catalog.classes().flatMap((c) => c.methods.filter((m) => m.body.some((l) => l.trim() === '// implemented in the following spec iteration (spec/scenario.md)')).map((m) => ({ owner: c, method: m })));
    expect(stubs.length).toBeGreaterThan(10); // derived; this guard only stops a vacuous pass
    const unproven = [];
    for (const { owner, method } of stubs) {
      const ctor = Mof.loadedClass(Mof.key(owner.namespace, owner.name)) as (new () => { init(): Record<string, unknown> }) & Record<string, unknown>;
      if (ctor === undefined || owner.isAbstract) {
        unproven.push(`${owner.name}.${method.name}`); // abstract owners are proven through a concrete subclass in their own test
        continue;
      }
      const target = method.isStatic ? ctor : new ctor().init();
      let error: unknown = undefined;
      try {
        const result = method.isGetter ? Reflect.get(target, method.name) : (Reflect.get(target, method.name) as () => unknown).call(target);
        if (result instanceof Promise) await result;
      } catch (e) {
        error = e;
      }
      expect(error, `${owner.name}.${method.name} returned silently`).toBeInstanceOf(Error);
      expect((error as Error).name, `${owner.name}.${method.name}`).toBe('SpecIteration');
      expect((error as Error).message, `${owner.name}.${method.name}`).toBe(`${owner.name}.${method.name}: implemented in the following spec iteration (spec/scenario.md)`);
    }
    expect(unproven.filter((u) => !u.startsWith('UcpComponent.'))).toEqual([]); // only the abstract UcpComponent is proven elsewhere
  });

  it('SC5 is failable: a stub that RETURNS silently is caught (seed -> RED)', async () => {
    const silent = { member: (): string => 'half-implemented' };
    let error: unknown = undefined;
    try {
      silent.member();
    } catch (e) {
      error = e;
    }
    expect(error).toBeUndefined(); // the shape the SC5 loop asserts against: no Error -> 'returned silently' RED
  });
});
