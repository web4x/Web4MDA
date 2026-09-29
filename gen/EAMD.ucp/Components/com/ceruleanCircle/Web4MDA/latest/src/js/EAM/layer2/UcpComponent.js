import { ClassModel } from '../layer3/ClassModel.js';
import { Component } from '../layer3/Component.js';
import { Displayable } from '../layer3/Displayable.js';
import { File } from '../../../../DefaultFile/latest/src/js/EAM/layer3/File.js';
import { Folder } from '../layer3/Folder.js';
import { Interface } from './Interface.js';
import { ItemModel } from '../layer3/ItemModel.js';
import { Mof } from './Mof.js';
import { Model } from '../layer3/Model.js';
import { Tree } from '../layer3/Tree.js';
import { TypedModel } from '../layer3/TypedModel.js';
import { UcpUnit } from './UcpUnit.js';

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
