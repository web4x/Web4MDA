import { ClassModel } from './ClassModel.js';
import { Component } from './Component.js';
import { Displayable } from './Displayable.js';
import { File } from './File.js';
import { Folder } from './Folder.js';
import { Interface } from './Interface.js';
import { ItemModel } from './ItemModel.js';
import { Mof } from './Mof.js';
import { Model } from './Model.js';
import { Tree } from './Tree.js';
import { TypedModel } from './TypedModel.js';
import { UcpUnit } from './UcpUnit.js';

/**
 * UcpComponent — the C of UCP (spec/ucp.md): the base class of every class that has a model (DRY, Tron).
 * A component is a TREE NODE (Component extends Tree) with a `parent` (0..1 — the Package or Folder holding it)
 * AND a FOLDER (Tron, 2026-09-17: "all ucpComponents are folders holding their unit class and model files"): its
 * `children` are the Files of its folder — its unit class file and model file(s) — and it has a `path`. A
 * component is composed of units through its model, and is a unit itself (its uuid is its model's). The radical-oop §3 machinery (`model`, `init()`, `isInitialized`, `uuid`)
 * is its UcpUnit base — that plus `parent`/`children` is the Component interface. Implements Displayable from the model: `name` defaults to the class name (later fully qualified with its package,
 * e.g. `com.google.EAM.layer2.GoogleMapModel`); `displayName` defaults to `name`.
 */
export abstract class UcpComponent<M extends Model = Model> extends UcpUnit<M> implements Displayable, Component, Folder {
  parent: Tree | undefined = undefined;
  children: File[] = [];

  constructor() {
    super();
  }

  static override get implements(): Array<typeof Interface> {
    return [Displayable, Component, Folder];
  }

  static override get typeParameters(): string[] {
    return ['M'];
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { Container: [File] };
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

  /** Root → self: every component above this one and this one, found by walking `parent` — never stored (spec/eamd-ucp.md rule 1). */
  get breadcrumb(): UcpComponent[] {
    const above = this.parent instanceof UcpComponent ? this.parent.breadcrumb : [];
    return [...above, this];
  }

  /** Where this component is: its breadcrumb's names joined by `/` — derived, so re-parenting moves every descendant. */
  get path(): string {
    return this.breadcrumb.map((f) => f.name).join('/');
  }

  /** Holds `child` in this folder: it becomes a child AND this becomes its parent, so its path is derived from here. */
  add(child: File): this {
    if (child instanceof UcpComponent) child.parent = this;
    this.children.push(child);
    return this;
  }

  private display(field: 'displayName' | 'icon' | 'badge' | 'description'): string {
    return this.model instanceof ItemModel ? this.model[field] : '';
  }
}
