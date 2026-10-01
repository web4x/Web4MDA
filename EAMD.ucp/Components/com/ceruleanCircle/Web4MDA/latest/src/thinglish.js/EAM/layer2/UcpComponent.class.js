import { SpecIteration } from './SpecIteration.class.js';
import { ClassModel } from '../layer3/ClassModel.class.js';
import { Component } from '../layer3/Component.interface.js';
import { Displayable } from '../layer3/Displayable.interface.js';
import { Folder } from '../layer3/Folder.interface.js';
import { Interface } from './Interface.class.js';
import { ItemModel } from '../layer3/ItemModel.class.js';
import { Mof } from './Mof.class.js';
import { Model } from '../layer3/Model.class.js';
import { UcpUnit } from './UcpUnit.class.js';

export class UcpComponent extends UcpUnit {
  heldUnits = [];
  constructor() {
    super();
  }

  static get implements() {
    return [Displayable, Component, Folder];
  }

  static get typeParameters() {
    return ['M'];
  }

  get type() {
    return Mof.of(this.constructor).classModel;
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
    const modelClass = Mof.of(this.constructor).modelClass;
    if (modelClass === undefined) throw new Error(`${this.constructor.name}: no model class declared (typeArguments { UcpComponent: [XModel] })`);
    return new modelClass();
  }

  get children() {
    return Object.freeze([...this.heldUnits]);
  }

  add(child) {
    if (!(child instanceof UcpUnit)) throw new Error(`${this.name}: a UcpComponent holds UcpUnits only — ${String(child)} is not one`);
    child.parent = this;
    this.heldUnits.push(child);
    return this;
  }

  display(field) {
    return this.model instanceof ItemModel ? this.model[field] : '';
  }

  get scenario() {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('UcpComponent.scenario');
  }

  initFromScenario(unit) {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('UcpComponent.initFromScenario');
  }
}
