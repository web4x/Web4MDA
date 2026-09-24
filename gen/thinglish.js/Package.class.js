import { Container } from './Container.interface.js';
import { Interface } from './Interface.class.js';
import { PackageModel } from './PackageModel.class.js';
import { UcpComponent } from './UcpComponent.class.js';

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
