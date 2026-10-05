import type { ScenarioUnit } from '../../../../../ScenarioUnit/latest/src/ts/EAM/layer2/ScenarioUnit.js';
import type { M1Catalog } from '../../../../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { RelationshipModel } from '../layer3/RelationshipModel.js';
import { SpecIteration } from './SpecIteration.js';
import { ClassModel } from '../layer3/ClassModel.js';
import { Component } from '../layer3/Component.js';
import { Displayable } from '../layer3/Displayable.js';
import { Folder } from '../layer3/Folder.js';
import { Interface } from './Interface.js';
import { ItemModel } from '../layer3/ItemModel.js';
import { Mof } from './Mof.js';
import { Model } from '../layer3/Model.js';
import { UcpUnit } from './UcpUnit.js';
import { NameUuid } from './NameUuid.js';

/**
 * UcpComponent — the C of UCP (spec/ucp.md): the base class of every class that has a model (DRY, Tron).
 * A component is a TREE NODE (Component extends Tree) with a `parent` (0..1 — the Package or Folder holding it)
 * AND a FOLDER (Tron, 2026-09-17: "all ucpComponents are folders holding their unit class and model files"; 2026-09-30:
 * "their children are UcpUnits"): its `children` are UcpUnits — a raw File is refused — and its `path` is derived. A
 * component is composed of units through its model, and is a unit itself (its uuid is its model's). The radical-oop §3 machinery (`model`, `init()`, `isInitialized`, `uuid`)
 * is its UcpUnit base — that plus `parent`/`children` is the Component interface. Implements Displayable from the model: `name` defaults to the class name (later fully qualified with its package,
 * e.g. `com.google.EAM.layer2.GoogleMapModel`); `displayName` defaults to `name`.
 */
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

  /**
   * The class's OWN `ClassModel` — its static reflection and self-description (bootstrap.md rule 7; Tron: "every
   * class holds a reference to its classModel … the accessors are available through the UcpComponent.type() getter").
   * Answers without consulting a catalog, a store or a file: the model was ATTACHED to this class when its code and
   * its catalog were loaded. `undefined` only where no model has been attached at all.
   */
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

  /** A component's model is the class its binding names (`typeArguments { UcpComponent: [XModel] }`), read from its MOF. */
  protected defaultModel(): M {
    const modelClass = Mof.of(this.constructor).modelClass;
    if (modelClass === undefined) throw new Error(`${this.constructor.name}: no model class declared (typeArguments { UcpComponent: [XModel] })`);
    return new modelClass() as M;
  }

  /**
   * A container: the UcpUnits it holds (Tron, 2026-09-30: "their children are UcpUnits") — a FROZEN read-only view,
   * never the held array itself: a push THROWS (tsc: readonly) — attach ONLY through add(), the ONE path (ucp.md T6).
   */
  override get children(): readonly UcpUnit[] {
    return Object.freeze([...this.heldUnits]);
  }

  /** Holds `child`: it becomes a child AND this becomes its parent, so its path is derived from here. A raw File is refused. */
  add(child: UcpUnit): this {
    if (!(child instanceof UcpUnit)) throw new Error(`${this.name}: a UcpComponent holds UcpUnits only — ${String(child)} is not one`);
    child.parent = this;
    this.heldUnits.push(child);
    return this;
  }

  private display(field: 'displayName' | 'icon' | 'badge' | 'description'): string {
    return this.model instanceof ItemModel ? this.model[field] : '';
  }

  /** This component AS a ScenarioUnit (spec/scenario.md §4). */
  get scenario(): ScenarioUnit {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('UcpComponent.scenario');
  }

  /** Rebuild this component FROM a ScenarioUnit (spec/scenario.md §4). */
  /**
   * Moves this component INTO `target` — its ONE placement fact, `packagedIn` (Tron, plan d729ecd I4); '' moves it back to
   * its namespace. A PURE STATE CHANGE of the model JSON: only this component's model source changes; every dependant's facts
   * are location-free (rule 8) and ASSERTED so; the next generate realises the move (I3, atomic). Returns the written path(s).
   */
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
