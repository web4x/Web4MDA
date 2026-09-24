import { ClassModel } from './ClassModel.js';
import { Component } from './Component.js';
import { Displayable } from './Displayable.js';
import { File } from './File.js';
import { FileModel } from './FileModel.js';
import { Folder } from './Folder.js';
import { Interface } from './Interface.js';
import { ItemModel } from './ItemModel.js';
import { Mof } from './Mof.js';
import { Model } from './Model.js';
import { Tree } from './Tree.js';
import { TypedModel } from './TypedModel.js';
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

  get path() {
    return this.model instanceof FileModel ? this.model.path : '';
  }

  display(field) {
    return this.model instanceof ItemModel ? this.model[field] : '';
  }
}
