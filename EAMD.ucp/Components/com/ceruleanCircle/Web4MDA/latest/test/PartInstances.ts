/**
 * PartInstances — REAL instances of every part-end target (oopPO ruling 2026-10-14: discovery predates PARTS — fix discovery,
 * never exempt a type): DERIVED by walking the catalogued class models through their generated `partEnds` (attributes, methods,
 * relationships, typeAliases, states → a method's parameters …), never a hand list. A part-end target has no self-initialising
 * `init()`; the catalog already HOLDS its instances.
 *
 * ONE class for every reference gate that needs a part instance (RUN B, R1: ReferencesByIor and TypedReferences share it —
 * never two copies of the discovery).
 */
export class PartInstances {
  private found: object[] = [];

  constructor() {}

  init(roots: readonly object[]): this {
    const walk = (m: object): void => {
      for (const end of Object.keys((Reflect.get(m.constructor, 'partEnds') as Record<string, string> | undefined) ?? {})) {
        const value: unknown = Reflect.get(m, end);
        for (const v of Array.isArray(value) ? value : [value]) {
          if (v === null || typeof v !== 'object') continue;
          this.found.push(v);
          walk(v);
        }
      }
    };
    roots.forEach(walk);
    return this;
  }

  /**
   * A discovered instance OF `type` — its EXACT class FIRST (constructor equality), only then the first instance of a subclass
   * (RUN B, R2): a gate that asks for the declared class must get the declared class whenever the catalog holds one, never a
   * subclass that happens to be discovered earlier. `undefined` when the catalog holds neither.
   */
  of(type: Function): object | undefined {
    return this.found.find((v) => v.constructor === type) ?? this.found.find((v) => v instanceof type);
  }
}
