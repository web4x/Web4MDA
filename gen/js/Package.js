import { Container } from './Container.js';
import { Interface } from './Interface.js';
import { PackageModel } from './PackageModel.js';
import { UcpComponent } from './UcpComponent.js';

export class Package extends UcpComponent {
  children = [];
  constructor() {
    super();
  }

  static get implements() {
    return [Container];
  }

  static get typeArguments() {
    return { UcpComponent: [PackageModel], Container: [UcpComponent] };
  }
}

Package.start();
