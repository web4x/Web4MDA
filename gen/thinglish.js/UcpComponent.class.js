import { Component } from './Component.interface.js';
import { Displayable } from './Displayable.interface.js';
import { Interface } from './Interface.class.js';
import { ItemModel } from './ItemModel.class.js';
import { Tree } from './Tree.interface.js';
import { TypedModel } from './TypedModel.class.js';
import { UcpUnit } from './UcpUnit.class.js';
import { Unit } from './Unit.interface.js';

export class UcpComponent extends UcpUnit {
  parent = undefined;
  children = [];
  constructor() {
    super();
  }

  static get implements() {
    return [...super.implements, Displayable, Component];
  }

  get name() {
    const name = this.model instanceof TypedModel ? this.model.name : '';
    return name === '' ? this.constructor.name : name;
  }

  get displayName() {
    const displayName = this.display('displayName');
    return displayName === '' ? this.name : displayName;
  }

  get icon() {
    return this.display('icon');
  }

  get badge() {
    return this.display('badge');
  }

  get description() {
    return this.display('description');
  }

  display(field) {
    return this.model instanceof ItemModel ? this.model[field] : '';
  }
}
