import type { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';

/** A catalogued class model, as the gates read it. */
export type ClassOf = ReturnType<M1Catalog['classes']>[number];

/** Regex-escape a name. */
export const esc = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** A type text without its type arguments (`UcpComponent<X>` -> `UcpComponent`). */
export const bare = (t: string): string => t.replace(/<.*$/, '').trim();

/**
 * PURE Thinglish's type layout, DERIVED from the MODEL (plan of record 2026-10-03, Tron in plan mode): NOTHING is inlined and
 * nothing renamed — every class shows as its own type; a MODEL (descends from `Model`) renders as an INTERFACE (its concrete,
 * instantiable entity class is the TS/JS translation), every other class keeps its own kind. ~~2026-10-02: one-owner models
 * inlined into their owner, shared/standalone models as interfaces, ItemModel shown as ItemView~~ RETIRED by that plan.
 * ONE owner of this derivation (oopTester): ThinglishTarget and the target-LISTING oracles (M1Catalog, M1Layout) all ask this class.
 */
export class PureLayout {
  private all: ClassOf[] = [];
  private byName = new Map<string, ClassOf>();
  constructor() {}
  init(classes: ClassOf[]): this {
    this.all = classes;
    this.byName = new Map(classes.map((c) => [c.name, c]));
    return this;
  }
  get classes(): ClassOf[] {
    return this.all;
  }
  named(name: string): ClassOf | undefined {
    return this.byName.get(name);
  }
  isModel(c: ClassOf | undefined, seen = new Set<string>()): boolean {
    if (c === undefined || seen.has(c.name)) return false;
    if (c.name === 'Model') return true;
    seen.add(c.name);
    return this.isModel(this.byName.get(bare(c.superclass)), seen);
  }
  /** The types pure Thinglish SHOWS (one file each, TH1): every class — nothing inlined. */
  shown(): ClassOf[] {
    return this.all;
  }
  /** An original interface, or a MODEL — every XModel is a Thinglish interface (plan 2026-10-03). */
  isInterfaceType(c: ClassOf): boolean {
    return c.isInterface || this.isModel(c);
  }
}
