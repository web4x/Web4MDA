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

  private units(): ClassModel[] {
    if (this.catalog === undefined) throw new Error('M2AbstractDependency: over(catalog) first — a relationship navigates a model, never a guess');
    return [...this.catalog.classes(), this.catalog.placedModel()];
  }
}

M2AbstractDependency.start();
