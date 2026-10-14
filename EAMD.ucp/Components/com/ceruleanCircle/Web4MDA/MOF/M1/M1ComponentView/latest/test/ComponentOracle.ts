import type { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import type { M1Catalog } from '../../../M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { DefinitionHomes } from './DefinitionHomes.js';

/**
 * The five node sets recomputed from the RAW model + the disk homes — never through M1ComponentView (gate rule: independent oracle).
 * EDGES come from the RAW STORED dependency relationships (`kind === 'dependency'`) — since U1 S3 the only place a dependency
 * lives; the authored imports this oracle once read no longer exist (oopPO ruling 2026-10-14). A target is resolved by THIS
 * class itself: the unit of that name, else the unit declaring it as a type alias. Ownership comes from the disk homes.
 * Its own file so its INDEPENDENCE is provable by its import lines: none of M2AbstractDependency, M1Layout, M1ComponentView.
 */
export class ComponentOracle {
  private classes: ClassModel[] = [];
  private homes = new DefinitionHomes();
  constructor() {}
  init(catalog: M1Catalog, homes: DefinitionHomes): this {
    this.classes = [...catalog.classes(), catalog.placedModel()];
    this.homes = homes;
    return this;
  }
  units(centre: string): string[] {
    return this.classes.filter((c) => this.homes.ownerOf(c.name) === centre).map((c) => c.name).sort();
  }
  above(centre: string): string[] {
    const found = new Set<string>();
    const todo = [centre];
    for (let n = todo.pop(); n !== undefined; n = todo.pop()) {
      const c = this.named(n);
      if (c === undefined) continue;
      for (const up of [c.superclass, ...c.interfaces].map((t) => this.bare(t)).filter((t) => t !== '')) {
        if (up === centre || found.has(up) || this.named(up) === undefined) continue;
        found.add(up);
        todo.push(up);
      }
    }
    return [...found].sort();
  }
  left(centre: string): string[] {
    const units = new Set(this.units(centre));
    const used = this.classes.filter((c) => units.has(c.name)).flatMap((c) => this.dependenciesOf(c));
    return this.lifted(used, centre);
  }
  right(centre: string): string[] {
    const units = new Set(this.units(centre));
    const users = this.classes.filter((c) => this.dependenciesOf(c).some((d) => units.has(d))).map((c) => c.name);
    return this.lifted(users, centre);
  }
  below(centre: string): string[] {
    return this.classes.filter((c) => this.bare(c.superclass) === centre).map((c) => c.name).sort();
  }
  /** The units a class depends on: its RAW stored dependency relationships, each target resolved to its declaring unit; never itself. */
  private dependenciesOf(c: ClassModel): string[] {
    return c.relationships
      .filter((r) => r.kind === 'dependency')
      .map((r) => this.declarerOf(r.target))
      .filter((d): d is string => d !== undefined && d !== c.name);
  }
  private declarerOf(target: string): string | undefined {
    return this.named(target)?.name ?? this.classes.find((u) => u.typeAliases.some((t) => t.name === target))?.name;
  }
  private lifted(names: string[], centre: string): string[] {
    const owners = names.filter((n) => this.named(n) !== undefined).map((n) => this.homes.ownerOf(n) ?? `<no home: ${n}>`);
    return [...new Set(owners)].filter((o) => o !== centre).sort();
  }
  private named(name: string): ClassModel | undefined {
    return this.classes.find((c) => c.name === name);
  }
  private bare(type: string): string {
    return type.replace(/<.*>$/, '');
  }
}
