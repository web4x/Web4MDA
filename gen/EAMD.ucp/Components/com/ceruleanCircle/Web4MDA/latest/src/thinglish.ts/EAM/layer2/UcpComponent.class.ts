import { ClassModel } from '../layer3/ClassModel.class.js';
import { Component } from '../layer3/Component.interface.js';
import { Displayable } from '../layer3/Displayable.interface.js';
import { File } from '../../../../DefaultFile/latest/src/thinglish.ts/EAM/layer3/File.interface.js';
import { Folder } from '../layer3/Folder.interface.js';
import { Interface } from './Interface.class.js';
import { ItemModel } from '../layer3/ItemModel.class.js';
import { Mof } from './Mof.class.js';
import { Model } from '../layer3/Model.class.js';
import { Tree } from '../layer3/Tree.interface.js';
import { TypedModel } from '../layer3/TypedModel.class.js';
import { UcpUnit } from './UcpUnit.class.js';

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

  get breadcrumb(): UcpComponent[] {
    const above = this.parent instanceof UcpComponent ? this.parent.breadcrumb : [];
    return [...above, this];
  }

  get path(): string {
    return this.breadcrumb.map((f) => f.name).join('/');
  }

  add(child: File): this {
    if (child instanceof UcpComponent) child.parent = this;
    this.children.push(child);
    return this;
  }

  private display(field: 'displayName' | 'icon' | 'badge' | 'description'): string {
    return this.model instanceof ItemModel ? this.model[field] : '';
  }
}
