import { describe, expect, it } from 'vitest';
import { AttributeModel } from '../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { M1Catalog } from '../../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2AbstractAttribute } from '../src/ts/EAM/layer2/M2AbstractAttribute.js';
import { TypeAliasModel } from '../../../../../latest/src/ts/EAM/layer3/TypeAliasModel.js';
import { TrackedTree } from '../../../../../latest/test/TrackedTree.js';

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
  /** The same judge with modelled type aliases in scope (oopPO ruling 1, R4 STATE (B)). */
  isPrimitiveWithin(type: string, aliases: TypeAliasModel[]): boolean {
    const model = new AttributeModel().init({ name: 'a', type: type, visibility: 'public', initializer: '' });
    return new M2AbstractAttribute().init(model).isPrimitiveWithin(aliases);
  }
  /** The ONE untyped-detection path, used by the real gate AND its seed. */
  untyped(classes: Array<{ name: string; attributes: Array<{ name: string; type: string }> }>): string[] {
    return classes.flatMap((c) => c.attributes.filter((a) => a.type.trim() === '').map((a) => `${c.name}.${a.name}`));
  }
}

describe('Convention 10 (R4 commit 1): attributes are explicitly typed; M2AbstractAttribute.isPrimitive owns the primitive set', () => {
  it('isPrimitive is FAILABLE both ways: primitives, their unions and JSON arrays/records of them (recursively) are GREEN; untyped, class-typed elements, Map/Set, null-unions are RED', () => {
    const probe = new Probe().init();
    for (const t of ['string', 'number', 'boolean', 'bigint', "'public' | 'private'", "string | 'x'", ' number ']) expect(probe.isPrimitive(t), t).toBe(true);
    // oopPO ruling 3: JSON arrays/records built ONLY from primitives are primitive, recursively — seeded both ways
    // oopPO RULED (R4 STATE (B)): null is a primitive (ECMAScript Null; JSON values include null) — 'string | null' GREEN; measured 0 catalog verdict changes
    for (const t of ['null', 'string | null']) expect(probe.isPrimitive(t), t).toBe(true);
    for (const t of ['string[]', 'readonly string[]', "('a' | 'b')[]", 'Record<string, string>', 'Record<string, string[]>', 'Record<string, Record<string, number>>', 'boolean[][]'])
      expect(probe.isPrimitive(t), t).toBe(true);
    for (const t of ['', 'ClassModel', 'ClassModel | undefined', 'string | Foo[]', 'Promise<boolean>', '"double"', 'Map<string, string>', 'Set<string>', 'ClassModel[]', 'Record<string, ClassModel>', 'Record<string, ClassModel[]>', 'Record<number, string>'])
      expect(probe.isPrimitive(t), t).toBe(false); // any class-typed element, any Map/Set, a non-string record key stays NON-primitive
  });

  it('ruling 1: a MODELLED type alias is judged by its own definition — no special case; recursion holds only where every other member is primitive (seed -> RED)', () => {
    const probe = new Probe().init();
    const json = new TypeAliasModel().init({ name: 'JsonValue', definition: 'string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue }' });
    for (const t of ['JsonValue', 'Record<string, JsonValue>', '{ [key: string]: JsonValue }', 'JsonValue[]']) expect(probe.isPrimitiveWithin(t, [json]), t).toBe(true);
    expect(probe.isPrimitive('Record<string, JsonValue>')).toBe(false); // no alias in scope: an unknown name is NOT primitive
    const bad = new TypeAliasModel().init({ name: 'BadJson', definition: 'string | BadJson[] | ClassModel' }); // the seed: one class-typed member
    expect(probe.isPrimitiveWithin('BadJson', [bad])).toBe(false);
    expect(probe.isPrimitiveWithin('Record<string, JsonValue | ClassModel>', [json])).toBe(false);
    const generic = new TypeAliasModel().init({ name: 'Box', typeParameters: ['T'], definition: 'string' }); // a generic alias is never resolved by bare name
    expect(probe.isPrimitiveWithin('Box', [generic])).toBe(false);
  });

  it('oopPO GUARD: a union is primitive only if EVERY member is primitive-valued — null never launders a class (seed -> RED by class.attr)', () => {
    const probe = new Probe().init();
    const owners = [
      { name: 'Seed', attributes: [{ name: 'ref', type: 'ClassModel | null' }, { name: 'label', type: 'string | null' }, { name: 'refs', type: '(ClassModel | null)[]' }] },
    ];
    const red = owners.flatMap((c) => c.attributes.filter((a) => !probe.isPrimitiveWithin(a.type, [])).map((a) => `${c.name}.${a.name}`));
    expect(red).toEqual(['Seed.ref', 'Seed.refs']); // the class-or-null members are RED by name; the string-or-null one is GREEN
  });

  it('the real catalog: ScenarioUnitModel.model IS the recursive JSON value, primitive with the catalog\'s aliases in scope and not without', () => {
    const classes = new M1Catalog().init().classes();
    const aliases = classes.flatMap((c) => c.typeAliases);
    const model = classes.find((c) => c.name === 'ScenarioUnitModel')?.attributes.find((a) => a.name === 'model');
    expect(model?.type).toBe('Record<string, JsonValue>');
    expect(aliases.some((a) => a.name === 'JsonValue')).toBe(true);
    if (model === undefined) throw new Error('fixture: no ScenarioUnitModel.model');
    expect(new M2AbstractAttribute().init(model).isPrimitiveWithin(aliases)).toBe(true);
    expect(new M2AbstractAttribute().init(model).isPrimitive).toBe(false);
  });

  it('EVERY catalogued attribute is explicitly typed (derived over the catalog, CHECKED/TOTAL reported) — 0 untyped', () => {
    const classes = new M1Catalog().init().classes();
    const total = classes.reduce((n, c) => n + c.attributes.length, 0);
    // non-vacuous, DERIVED (oopPO ruling 2026-10-14; was a hand floor "> 100"): the catalog checked here IS the real one —
    // its classes EQUAL git's tracked model Definitions (two independent derivations of one set, as ModelSource F3/I4b)
    const tracked = new TrackedTree()
      .init()
      .list('EAMD.ucp/Components/**/latest/model/*Definition.ts')
      .map((p) => (p.split('/').pop() ?? '').replace(/Definition\.ts$/, ''))
      .sort();
    expect(tracked.length, 'git sees the model sources').toBeGreaterThan(0);
    expect(classes.map((c) => c.name).sort()).toEqual(tracked);
    expect(total, 'the real catalog carries attributes').toBeGreaterThan(0);
    const untyped = new Probe().init().untyped(classes);
    expect(untyped, `CHECKED ${total - untyped.length} / TOTAL ${total}`).toEqual([]);
  });

  it('the typed-gate is failable: the SAME path sees a seeded untyped attribute in the real catalog, by name (seed -> RED)', () => {
    const classes = new M1Catalog().init().classes();
    const seed = { name: 'Seed', attributes: [{ name: 'untyped', type: '' }, { name: 'typed', type: 'string' }] };
    expect(new Probe().init().untyped([...classes, seed])).toEqual(['Seed.untyped']);
  });
});
