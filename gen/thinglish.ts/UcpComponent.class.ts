import { Component } from './Component.interface.js';
import { Displayable } from './Displayable.interface.js';
import { Interface } from './Interface.class.js';
import { ItemModel } from './ItemModel.class.js';
import { Model } from './Model.class.js';
import { TypedModel } from './TypedModel.class.js';

export abstract class UcpComponent implements Displayable, Component {
  protected model: Model = {};
  private initialized = false;
  constructor() {}

  static get implements(): Array<typeof Interface> {
    return [Displayable, Component];
  }

  init(model: Model = this.defaultModel()): this {
    this.model = model;
    this.initialized = true;
    return this;
  }

  get isInitialized(): boolean {
    return this.initialized;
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

  protected defaultModel(): Model {
    return {};
  }

  private display(field: 'displayName' | 'icon' | 'badge' | 'description'): string {
    return this.model instanceof ItemModel ? this.model[field] : '';
  }
}
