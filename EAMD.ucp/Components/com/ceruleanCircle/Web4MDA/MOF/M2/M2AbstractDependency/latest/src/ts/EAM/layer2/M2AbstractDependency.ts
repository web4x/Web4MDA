import { ImportModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import type { ClassModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import type { Init } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { RelationshipModel } from '../../../../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';
import type { M1Catalog } from '../../../../../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2AbstractCollection } from '../../../../../../M2AbstractCollection/latest/src/ts/EAM/layer2/M2AbstractCollection.js';
import { M3Relationship } from '../../../../../../../M3/M3Relationship/latest/src/ts/EAM/layer2/M3Relationship.js';

/**
 * M2 — a Thinglish DEPENDENCY as ONE BIDIRECTIONAL relationship (plan d729ecd I2, Tron 2026-10-05): the dependency end
 * `dependencies` (a collection: what a class depends on) is STORED once — the class's imports (`ImportModel.declaredBy`);
 * its opposite end `dependants` (who depends on it) is DERIVED from the very same facts, never stored twice.
 * An instance of M3Relationship.
 */
export class M2AbstractDependency extends M2AbstractCollection {
  private catalog: M1Catalog | undefined = undefined;

  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractDependency';
  }

  /** The model this relationship navigates — its classes and their stored dependency facts. */
  over(catalog: M1Catalog): this {
    this.catalog = catalog;
    return this;
  }

  /** The name of the derived opposite end. */
  get dependantsName(): string {
    return 'dependants';
  }

  /** The opposite END as a relationship fact, derived by M3 (source and target swapped) — never stored. */
  get dependantsEnd(): RelationshipModel {
    return new M3Relationship().init(this.relationship).opposite(this.dependantsName);
  }

  /** The dependency end of class `name`: the classes its imports are declared by, each once, never itself. */
  dependencies(name: string): string[] {
    return this.dependenciesIn(this.units(), name);
  }

  /** The opposite end, DERIVED: every unit whose dependency end holds `name` — the reverse of the stored facts. */
  dependants(name: string): string[] {
    const units = this.units();
    return units.filter((c) => c.name !== name && this.dependenciesIn(units, c.name).includes(name)).map((c) => c.name);
  }

  /** The opposite end for EVERY unit at once — one pass over the stored facts, in dependants() order (rule 6's layout asks it per class). */
  dependantsOfAll(): Map<string, string[]> {
    const units = this.units();
    const index = new Map();
    for (const c of units) {
      for (const d of this.dependenciesIn(units, c.name)) {
        const users = index.get(d) ?? [];
        users.push(c.name);
        index.set(d, users);
      }
    }
    return index;
  }

  derivedImports(name: string): ImportModel[] {
    const units = this.units();
    const c = units.find((u) => u.name === name);
    if (c === undefined) throw new Error(`M2AbstractDependency: '${name}' is not a unit of the model`);
    return c.relationships.filter((r) => r.kind === 'dependency').map((r) => this.importOf(units, r));
  }

  protected override defaults(): Init<RelationshipModel> {
    return {
      ...super.defaults(),
      name: 'dependencies',
      kind: 'dependency',
      multiplicity: '0..n',
    };
  }

  /** The dependency end of `name` read from ONE list of units (the catalog builds its models per call — read them once). */
  private dependenciesIn(units: ClassModel[], name: string): string[] {
    const declared = units.find((c) => c.name === name)?.imports.map((i) => i.declaredBy).filter((d) => d !== name) ?? [];
    return declared.filter((d, k) => declared.indexOf(d) === k);
  }

  private importOf(units: ClassModel[], r: RelationshipModel): ImportModel {
    const declarer = units.find((u) => u.name === r.target) ?? units.find((u) => u.typeAliases.some((t) => t.name === r.target));
    if (declarer === undefined) throw new Error(`M2AbstractDependency: dependency target '${r.target}' is neither a unit nor a type alias declared by one`);
    return new ImportModel().init({
      uuid: r.uuid,
      name: r.target,
      declaredBy: declarer.name,
      isInterface: declarer.isInterface,
      isTypeOnly: r.isTypeOnly,
    });
  }

  /** Every unit the relationship navigates: the catalogued classes AND the ONE placed unit (M1Catalog, Tron d2cf919) they may depend on. */
  private units(): ClassModel[] {
    if (this.catalog === undefined) throw new Error('M2AbstractDependency: over(catalog) first — a relationship navigates a model, never a guess');
    return [...this.catalog.classes(), this.catalog.placedModel()];
  }
}

M2AbstractDependency.start();
