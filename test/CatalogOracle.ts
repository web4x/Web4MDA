import { M1Catalog } from '../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';

/**
 * CatalogOracle — the GROUND TRUTH a test compares generated output against: the catalog, never a hand list
 * (oopPO INC-1b, 2026-09-29). A pinned list of class names rots the moment a class is catalogued; this oracle
 * cannot. It stays FAILABLE because it is only ever given what a GENERATOR produced — never the catalog's own
 * list back — so a generator that drops, adds or reorders a class is named, not silently agreed with.
 */
export class CatalogOracle {
  private catalog: M1Catalog = new M1Catalog().init();

  constructor() {}

  init(catalog: M1Catalog = new M1Catalog().init()): this {
    this.catalog = catalog;
    return this;
  }

  /** The catalogued class names, in catalog order. */
  get names(): string[] {
    return this.catalog.classes().map((c) => c.name);
  }

  /** Every way `produced` differs from the catalog — `missing X`, `extra X`, or `order differs`. Empty = agrees. */
  differences(produced: readonly string[]): string[] {
    const set = this.setDifferences(produced);
    if (set.length > 0) return set;
    return produced.join('\n') === this.names.join('\n') ? [] : ['order differs'];
  }

  /** Like `differences`, for a producer that owns its own order (a sorted graph): membership only. */
  setDifferences(produced: readonly string[]): string[] {
    const expected = this.names;
    return [
      ...expected.filter((n) => !produced.includes(n)).map((n) => `missing ${n}`),
      ...produced.filter((n) => !expected.includes(n)).map((n) => `extra ${n}`),
    ];
  }
}
