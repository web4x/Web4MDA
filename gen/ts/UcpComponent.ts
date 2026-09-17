import { Component } from './Component.js';
import { Displayable } from './Displayable.js';
import { Interface } from './Interface.js';
import { ItemModel } from './ItemModel.js';
import { Tree } from './Tree.js';
import { TypedModel } from './TypedModel.js';
import { UcpUnit } from './UcpUnit.js';
import { Unit } from './Unit.js';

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
