import { Component } from './Component.interface.js';
import { Displayable } from './Displayable.interface.js';
import { Interface } from './Interface.class.js';
import { ItemModel } from './ItemModel.class.js';
import { Model } from './Model.class.js';
import { Tree } from './Tree.interface.js';
import { TypedModel } from './TypedModel.class.js';
import { Unit } from './Unit.interface.js';

export class UcpComponent {
  model = {};
  initialized = false;
  parent = undefined;
  children = [];
  constructor() {}

  static get implements() {
    return [Displayable, Component, Unit];
  }

  init(model = this.defaultModel()) {
    this.model = model;
    this.initialized = true;
    return this;
  }

  get isInitialized() {
    return this.initialized;
  }

  get uuid() {
    return this.model.uuid ?? '';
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

  defaultModel() {
    return {};
  }

  display(field) {
    return this.model instanceof ItemModel ? this.model[field] : '';
  }
}
