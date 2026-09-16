import { Component } from './Component.js';
import { Displayable } from './Displayable.js';
import { Interface } from './Interface.js';
import { ItemModel } from './ItemModel.js';
import { Model } from './Model.js';
import { Tree } from './Tree.js';
import { TypedModel } from './TypedModel.js';
import { Unit } from './Unit.js';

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
