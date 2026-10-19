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

  /**
   * Is a relationship of modelled `kind` an END (a field the model holds) — or a LINE between classes (inheritance,
   * realization, instance-of, dependency: drawn, never stored, so never judged as an end)? Decided by the modelled
   * RelationshipModel.kind, never by the relationship's name (measured on RUN B at 4184dab10: 85 of 107 catalog relationships
   * are lines such as 'extends ItemModel' / 'uses ItemModel' - the old toJSON-key filter dropped them SILENTLY; now they are a
   * counted bucket. The earlier 86 'in no bucket' = these 85 lines + the 1 nameless FileServerModel end).
   * `nesting` (oopPO RULING 8668ce9a0, UML nestedClassifier: the implementation class nested in its owning component) is a
   * NON-FIELD kind too — never a field, drawn as a line — so the 6 former nameless containedBy ends are counted as lines.
   */
  static isEnd(kind: string): boolean {
    return !['generalization', 'realization', 'instanceOf', 'dependency', 'nesting'].includes(kind);
  }

  /**
   * The classification GAPS of a gate's loop (oopTester review of 936ad0032, F1 + F2): every unclassified end BY NAME, and a
   * count mismatch when the buckets do not account for EVERY visited end (counted independently in the loop — a sum of the
   * buckets alone is a tautology that cannot catch a lost end). [] = complete. ONE check, shared by both reference gates.
   */
  static gaps(unclassified: readonly string[], bucketed: number, visited: number): string[] {
    return [
      ...unclassified.map((n) => `${n}: no derived kind (not in partEnds, not in derivedEnds, not a toJSON key)`),
      ...(bucketed === visited ? [] : [`${visited - bucketed} visited end(s) in no bucket (bucketed ${bucketed} of ${visited})`]),
    ];
  }

  /** Is `end` a key of the live toJSON — a derived end must never be (rule C amendment, ruling 3 (ii)). */
  isStored(end: string): boolean {
    return this.stored.has(end);
  }

  private ends(name: 'partEnds' | 'derivedEnds'): object {
    return Object(Reflect.get(this.type, name) ?? {});
  }
}
