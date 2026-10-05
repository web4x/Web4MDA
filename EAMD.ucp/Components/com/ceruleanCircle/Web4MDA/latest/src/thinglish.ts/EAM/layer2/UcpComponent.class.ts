import type { ScenarioUnit } from '../../../../../ScenarioUnit/latest/src/thinglish.ts/EAM/layer2/ScenarioUnit.class.js';
import type { M1Catalog } from '../../../../../MOF/M1/M1Catalog/latest/src/thinglish.ts/EAM/layer2/M1Catalog.class.js';
import { RelationshipModel } from '../layer3/RelationshipModel.class.js';
import { SpecIteration } from './SpecIteration.class.js';
import { ClassModel } from '../layer3/ClassModel.class.js';
import { Component } from '../layer3/Component.interface.js';
import { Displayable } from '../layer3/Displayable.interface.js';
import { Folder } from '../layer3/Folder.interface.js';
import { Interface } from './Interface.class.js';
import { ItemModel } from '../layer3/ItemModel.class.js';
import { Mof } from './Mof.class.js';
import { Model } from '../layer3/Model.class.js';
import { UcpUnit } from './UcpUnit.class.js';
import { NameUuid } from './NameUuid.class.js';

export abstract class UcpComponent<M extends Model = Model> extends UcpUnit<M> implements Displayable, Component, Folder {
  protected heldUnits: UcpUnit[] = [];
  constructor() {
    super();
  }

  static override get implements(): Array<typeof Interface> {
    return [Displayable, Component, Folder];
  }

  static override get typeParameters(): string[] {
    return ['M'];
  }

  get type(): ClassModel | undefined {
    return Mof.of(this.constructor).classModel;
  }

  get displayName(): string {
    const displayName = this.display('displayName');
    return displayName === '' ? this.name : displayName;
  }

  get icon(): string {
    return this.display('icon');
  }

  get badge(): string {
    return this.display('badge');
  }

  get description(): string {
    return this.display('description');
  }

  protected defaultModel(): M {
    const modelClass = Mof.of(this.constructor).modelClass;
    if (modelClass === undefined) throw new Error(`${this.constructor.name}: no model class declared (typeArguments { UcpComponent: [XModel] })`);
    return new modelClass() as M;
  }

  override get children(): readonly UcpUnit[] {
    return Object.freeze([...this.heldUnits]);
  }

  add(child: UcpUnit): this {
    if (!(child instanceof UcpUnit)) throw new Error(`${this.name}: a UcpComponent holds UcpUnits only — ${String(child)} is not one`);
    child.parent = this;
    this.heldUnits.push(child);
    return this;
  }

  private display(field: 'displayName' | 'icon' | 'badge' | 'description'): string {
    return this.model instanceof ItemModel ? this.model[field] : '';
  }

  get scenario(): ScenarioUnit {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('UcpComponent.scenario');
  }

  async move(target: string, catalog: M1Catalog): Promise<string[]> {
    const name = this.constructor.name;
    const model = catalog.storedModel(name); // the STORED state — classNamed() carries the derived namespace
    if (target === name) throw new Error(`${name}.move: a component is never packaged in itself`);
    if (target !== '') {
      const layout = catalog.homeLayout('');
      if (layout.ownerOf(catalog.classNamed(target)) !== target) throw new Error(`${name}.move: '${target}' is not a component`);
      for (let c = target; c !== ''; c = layout.containerOf(catalog.classNamed(c))) if (c === name) throw new Error(`${name}.move: '${target}' is packaged in ${name} — a cycle`);
    }
    for (const d of catalog.dependants(name)) {
      const located = catalog.classNamed(d).imports.filter((i) => /[/.]/.test(i.declaredBy));
      if (located.length > 0) throw new Error(`${name}.move: ${d} names a location in a dependency fact (${located.map((i) => i.declaredBy).join(', ')}) — rule 8`);
    }
    model.relationships = model.relationships.filter((r) => r.kind !== 'packagedIn');
    if (target !== '') {
      model.relationships.push(
        new RelationshipModel().init({
          uuid: new NameUuid().of(`${model.uuid}:packagedIn`), // ONE placement fact per component: a move changes its target, never its identity (oopPO ruling (a))
          name: '', // class-level: role-less, as the grammar expresses it (M2ThingClass.classLevel)
          kind: 'packagedIn',
          source: '',
          target: target,
          multiplicity: '1',
          redefines: '',
        }),
      );
    }
    return [await catalog.persist(model)];
  }

  initFromScenario(unit: ScenarioUnit): this {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('UcpComponent.initFromScenario');
  }
}
