import { Component } from './Component.js';
import { Displayable } from './Displayable.js';
import { Interface } from './Interface.js';
import { ItemModel } from './ItemModel.js';
import { Model } from './Model.js';
import { Tree } from './Tree.js';
import { TypedModel } from './TypedModel.js';

/**
 * UcpComponent — the C of UCP (spec/ucp.md): the base class of every class that has a model (DRY, Tron).
 * A component is composed of units (its model is one) and is a node of the component TREE (parent 0..1,
 * children 0..n). Owns the radical-oop §3 machinery ONCE: `model` is `{}` until `init()` (typed
 * `Partial<Model>` — a model with nothing yet), `init()` returns this, `isInitialized` — that is the
 * Component interface. Implements Displayable from the model: `name` defaults to the class name (later fully qualified with its package,
 * e.g. `com.google.EAM.layer2.GoogleMapModel`); `displayName` defaults to `name`.
 */
export abstract class UcpComponent implements Displayable, Component, Tree {
  protected model: Partial<Model> = {};
  private initialized = false;
  parent: Tree | undefined = undefined;
  children: Tree[] = [];

  constructor() {}

  static get implements(): Array<typeof Interface> {
    return [Displayable, Component, Tree];
  }

  init(model: Partial<Model> = this.defaultModel()): this {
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

  protected defaultModel(): Partial<Model> {
    return {};
  }

  private display(field: 'displayName' | 'icon' | 'badge' | 'description'): string {
    return this.model instanceof ItemModel ? this.model[field] : '';
  }
}
