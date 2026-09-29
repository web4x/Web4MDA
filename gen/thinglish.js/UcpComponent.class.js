import { ClassModel } from './ClassModel.class.js';
import { Component } from './Component.interface.js';
import { Displayable } from './Displayable.interface.js';
import { File } from './File.interface.js';
import { Folder } from './Folder.interface.js';
import { Interface } from './Interface.class.js';
import { ItemModel } from './ItemModel.class.js';
import { Mof } from './Mof.class.js';
import { Model } from './Model.class.js';
import { Tree } from './Tree.interface.js';
import { TypedModel } from './TypedModel.class.js';
import { UcpUnit } from './UcpUnit.class.js';

export class UcpComponent extends UcpUnit {
  parent = undefined;
  children = [];
  constructor() {
    super();
  }

  static get implements() {
    return [Displayable, Component, Folder];
  }

  static get typeParameters() {
    return ['M'];
  }

  static get typeArguments() {
    return { Container: [File] };
  }

  get type() {
    return Mof.of(this.constructor).classModel;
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

  get breadcrumb() {
    const above = this.parent instanceof UcpComponent ? this.parent.breadcrumb : [];
    return [...above, this];
  }

  get path() {
    return this.breadcrumb.map((f) => f.name).join('/');
  }

  add(child) {
    if (child instanceof UcpComponent) child.parent = this;
    this.children.push(child);
    return this;
  }

  display(field) {
    return this.model instanceof ItemModel ? this.model[field] : '';
  }
}
