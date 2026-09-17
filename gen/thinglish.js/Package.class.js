import { Container } from './Container.interface.js';
import { Interface } from './Interface.class.js';
import { Model } from './Model.class.js';
import { PackageModel } from './PackageModel.class.js';
import { UcpComponent } from './UcpComponent.class.js';

export class Package extends UcpComponent {
  children = [];
  constructor() {
    super();
  }

  static get implements() {
    return [...super.implements, Container];
  }

  static get typeArguments() {
    return { Container: [UcpComponent] };
  }

  defaultModel() {
    return new PackageModel();
  }
}
