import { Component } from './Component.js';
import { Displayable } from './Displayable.js';
import { Interface } from './Interface.js';
import { ItemModel } from './ItemModel.js';
import { Tree } from './Tree.js';
import { TypedModel } from './TypedModel.js';
import { UcpUnit } from './UcpUnit.js';
import { Unit } from './Unit.js';

/**
 * UcpComponent — the C of UCP (spec/ucp.md): the base class of every class that has a model (DRY, Tron).
 * A component is a UNIT CONTAINER (Component extends Container<Unit> extends Tree): a TREE NODE with a
 * `parent` (0..1, the package that holds it) whose `children` are units — never components (a container of
 * components is a Package). A component is a unit itself (its uuid is its model's), which is what lets a
 * Package hold components as units. The radical-oop §3 machinery (`model`, `init()`, `isInitialized`, `uuid`)
 * is its UcpUnit base — that plus `parent`/`children` is the Component interface. Implements Displayable from the model: `name` defaults to the class name (later fully qualified with its package,
 * e.g. `com.google.EAM.layer2.GoogleMapModel`); `displayName` defaults to `name`.
 */
export abstract class UcpComponent extends UcpUnit implements Displayable, Component {
  parent: Tree | undefined = undefined;
  children: Unit[] = [];

  constructor() {
    super();
  }

  static override get implements(): Array<typeof Interface> {
    return [...super.implements, Displayable, Component];
  }

  get name(): string {
    const name = this.model instanceof TypedModel ? this.model.name : '';
    return name === '' ? this.constructor.name : name;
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

  private display(field: 'displayName' | 'icon' | 'badge' | 'description'): string {
    return this.model instanceof ItemModel ? this.model[field] : '';
  }
}
