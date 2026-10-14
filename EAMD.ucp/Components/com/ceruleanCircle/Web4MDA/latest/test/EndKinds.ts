/**
 * EndKinds — the DERIVED kind of every relationship end of ONE model class (plan 2026-10-14 l.68, oopPO: "classify every end by
 * DERIVED kind and assert it on ITS path"), read through the SAME accessors the product uses — never a hand list:
 *  - `part`      a key of the generated `partEnds` (ScenarioIndex.storeModel reads `Reflect.get(class, 'partEnds')`) → case C,
 *                asserted on the STORE path (put → the owner keeps typed IOR strings; get → the exact class);
 *  - `derived`   a key of the generated `derivedEnds` (Model.toJSON omits them) → never stored;
 *  - `reference` any other key of the live `toJSON()` → cases A / LINK / B, asserted on the toJSON path;
 *  - `unclassified` none of the above — the gates COUNT and NAME these (SKIPPED), never drop them silently.
 * Shared by ReferencesByIor and TypedReferences (RUN B): one derivation, two gates.
 */
export class EndKinds {
  private type: Function = Object;
  private stored = new Set<string>();

  constructor() {}

  init(type: new () => { toJSON(): object }): this {
    this.type = type;
    this.stored = new Set(Object.keys(new type().toJSON()));
    return this;
  }

  kindOf(end: string): 'part' | 'derived' | 'reference' | 'unclassified' {
    if (Object.hasOwn(this.ends('partEnds'), end)) return 'part';
    if (Object.hasOwn(this.ends('derivedEnds'), end)) return 'derived';
    return this.stored.has(end) ? 'reference' : 'unclassified';
  }

  /** Is `end` a key of the live toJSON — a derived end must never be (rule C amendment, ruling 3 (ii)). */
  isStored(end: string): boolean {
    return this.stored.has(end);
  }

  private ends(name: 'partEnds' | 'derivedEnds'): object {
    return Object(Reflect.get(this.type, name) ?? {});
  }
}
