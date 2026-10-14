import { describe, expect, it } from 'vitest';
import { AttributeModel } from '../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { M1Catalog } from '../../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2AbstractAttribute } from '../src/ts/EAM/layer2/M2AbstractAttribute.js';

/** An attribute of a given type, asked through its OWNER (M2AbstractAttribute) — never re-derived here. */
class Probe {
  constructor() {}
  init(): this {
    return this;
  }
  isPrimitive(type: string): boolean {
    const model = new AttributeModel().init({ name: 'a', type: type, visibility: 'public', initializer: '' });
    return new M2AbstractAttribute().init(model).isPrimitive;
  }
  /** The ONE untyped-detection path, used by the real gate AND its seed. */
  untyped(classes: Array<{ name: string; attributes: Array<{ name: string; type: string }> }>): string[] {
    return classes.flatMap((c) => c.attributes.filter((a) => a.type.trim() === '').map((a) => `${c.name}.${a.name}`));
  }
}

describe('Convention 10 (R4 commit 1): attributes are explicitly typed; M2AbstractAttribute.isPrimitive owns the primitive set', () => {
  it('isPrimitive is FAILABLE both ways: the primitive set and its unions are GREEN; untyped, arrays, maps, classes, null-unions are RED', () => {
    const probe = new Probe().init();
    for (const t of ['string', 'number', 'boolean', 'bigint', "'public' | 'private'", "string | 'x'", ' number ']) expect(probe.isPrimitive(t), t).toBe(true);
    for (const t of ['', 'string[]', 'Map<string, string>', 'Record<string, string>', 'ClassModel', 'ClassModel | undefined', 'string | null', 'Promise<boolean>', '"double"'])
      expect(probe.isPrimitive(t), t).toBe(false);
  });

  it('EVERY catalogued attribute is explicitly typed (derived over the catalog, CHECKED/TOTAL reported) — 0 untyped', () => {
    const classes = new M1Catalog().init().classes();
    const total = classes.reduce((n, c) => n + c.attributes.length, 0);
    expect(total).toBeGreaterThan(100); // non-vacuous: the real catalog, not an empty load
    const untyped = new Probe().init().untyped(classes);
    expect(untyped, `CHECKED ${total - untyped.length} / TOTAL ${total}`).toEqual([]);
  });

  it('the typed-gate is failable: the SAME path sees a seeded untyped attribute in the real catalog, by name (seed -> RED)', () => {
    const classes = new M1Catalog().init().classes();
    const seed = { name: 'Seed', attributes: [{ name: 'untyped', type: '' }, { name: 'typed', type: 'string' }] };
    expect(new Probe().init().untyped([...classes, seed])).toEqual(['Seed.untyped']);
  });
});
