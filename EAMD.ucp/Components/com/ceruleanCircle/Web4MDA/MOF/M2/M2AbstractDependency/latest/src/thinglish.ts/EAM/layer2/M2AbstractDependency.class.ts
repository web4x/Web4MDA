import { ImportModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ImportModel.class.js';
import type { ClassModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ClassModel.class.js';
import type { Init } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { RelationshipModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/RelationshipModel.class.js';
import type { M1Catalog } from '../../../../../../../M1/M1Catalog/latest/src/thinglish.ts/EAM/layer2/M1Catalog.class.js';
import { M2AbstractCollection } from '../../../../../../M2AbstractCollection/latest/src/thinglish.ts/EAM/layer2/M2AbstractCollection.class.js';
import { M3Relationship } from '../../../../../../../M3/M3Relationship/latest/src/thinglish.ts/EAM/layer2/M3Relationship.class.js';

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

  over(catalog: M1Catalog): this {
    this.catalog = catalog;
    return this;
  }

  get dependantsName(): string {
    return 'dependants';
  }

  get dependantsEnd(): RelationshipModel {
    return new M3Relationship().init(this.relationship).opposite(this.dependantsName);
  }

  dependencies(name: string): string[] {
    return this.dependenciesIn(this.units(), name);
  }

  dependants(name: string): string[] {
    const units = this.units();
    return units.filter((c) => c.name !== name && this.dependenciesIn(units, c.name).includes(name)).map((c) => c.name);
  }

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

  private units(): ClassModel[] {
    if (this.catalog === undefined) throw new Error('M2AbstractDependency: over(catalog) first — a relationship navigates a model, never a guess');
    return [...this.catalog.classes(), this.catalog.placedModel()];
  }
}

M2AbstractDependency.start();
