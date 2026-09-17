import { Container } from './Container.js';
import { Interface } from './Interface.js';
import { Model } from './Model.js';
import { PackageModel } from './PackageModel.js';
import { UcpComponent } from './UcpComponent.js';

export class Package extends UcpComponent {
  children = [];
  constructor() {
    super();
  }

  static get implements() {
    return [...new Set([...super.implements, Container])];
  }

  static get typeArguments() {
    return { ...super.typeArguments, Container: [UcpComponent] };
  }

  defaultModel() {
    return new PackageModel();
  }
}
